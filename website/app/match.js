/* Offline comparison and bibliography parsing. All decisions stay with the reviewer. */
(() => {
  'use strict';

  const MAX_PAIRS = 2000;
  const MAX_COMPARISONS = 100000;
  const MAX_BUCKET = 160;
  const MAX_TITLE = 550;
  const rank = {doi: 4, pmid: 3, title: 2, similar: 1};
  const pause = () => new Promise(resolve => setTimeout(resolve, 0));
  const string = value => String(value ?? '').trim();
  const thresholdOf = value => Number.isFinite(Number(value))
    ? Math.max(0, Math.min(100, Number(value))) : 90;

  function trimLink(value) {
    let text = value.replace(/[.,;:!?'"’”]+$/u, '');
    for (const [open, close] of [['(', ')'], ['[', ']'], ['{', '}']]) {
      let excess = text.split(close).length - text.split(open).length;
      while (text.endsWith(close) && excess-- > 0) text = text.slice(0, -1);
    }
    return text;
  }

  function doiOf(value) {
    let source = string(value);
    if (source.includes('%')) {
      try { source = decodeURIComponent(source); } catch { /* Keep literal % characters. */ }
    }
    const match = source.match(/\b10\.\d{4,9}\/[^\s"<>?#]+/i);
    return match ? trimLink(match[0]).toLowerCase() : '';
  }

  const pmidPattern = /(?:\b(?:pmid|pubmed(?:\s+id)?)\s*[:#=]?\s*|(?:pubmed\.ncbi\.nlm\.nih\.gov|ncbi\.nlm\.nih\.gov\/pubmed)\/)(\d{1,9})\b/i;
  function pmidOf(value) {
    const source = string(value);
    const id = /^\d{1,9}$/.test(source) ? source : source.match(pmidPattern)?.[1];
    return id && Number(id) ? String(Number(id)) : '';
  }

  function normalize(record) {
    const url = string(record.url);
    const raw = string(record.title);
    const title = raw.length > 4096 ? '' : raw.normalize('NFKD')
      .toLowerCase().replace(/\p{M}/gu, '').replace(/['’]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const useful = title.length >= 5 && !/^(?:[0-9 ]+|editorial|letter|comment|correction|erratum|retraction|abstract|review|untitled|no title|introduction|unknown)$/.test(title);
    return {
      doi: doiOf(record.doi) || (/doi\.org\//i.test(url) ? doiOf(url) : ''),
      pmid: pmidOf(record.pmid) || (/ncbi\.nlm\.nih\.gov\//i.test(url) ? pmidOf(url) : ''),
      year: Number(string(record.year).match(/\b(?:18|19|20)\d{2}\b/)?.[0]) || 0,
      title: useful ? title : '',
      numbers: (title.match(/\d+/g) || []).join(' ')
    };
  }

  function exactKeys(item) {
    const keys = [];
    if (item.doi) keys.push('d:' + item.doi);
    if (item.pmid) keys.push('p:' + item.pmid);
    if (item.title) keys.push('t:' + item.title);
    return keys;
  }

  // Keep both edge fragments and content words to find spelling and punctuation variants.
  function hints(title) {
    if (title.length < 12 || title.length > MAX_TITLE) return [];
    const keys = new Set(['^' + title.slice(0, 9), '$' + title.slice(-9)]);
    for (const word of title.split(' ')) {
      if (word.length >= 4) keys.add('w:' + word);
      if (keys.size >= 36) break;
    }
    return [...keys];
  }

  // Levenshtein distance restricted to edits that could still meet the selected threshold.
  const row1 = new Uint16Array(MAX_TITLE + 1);
  const row2 = new Uint16Array(MAX_TITLE + 1);
  function similarity(a, b, threshold) {
    const size = Math.max(a.length, b.length);
    const max = Math.floor(size * (100 - threshold) / 100);
    if (Math.abs(a.length - b.length) > max) return -1;
    let start = 0;
    while (start < a.length && a[start] === b[start]) start++;
    let n = a.length, m = b.length;
    while (n > start && m > start && a[n - 1] === b[m - 1]) { n--; m--; }
    n -= start;
    m -= start;
    if (!n || !m) return 100 * (size - n - m) / size;

    let prev = row1, cur = row2;
    for (let j = 0; j <= m; j++) prev[j] = j;
    for (let i = 1; i <= n; i++) {
      const first = Math.max(1, i - max), last = Math.min(m, i + max);
      cur[first - 1] = first === 1 ? i : max + 1;
      if (last < m) cur[last + 1] = max + 1;
      let best = max + 1;
      for (let j = first; j <= last; j++) {
        const cost = a[start + i - 1] === b[start + j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return -1;
      const temp = cur;
      cur = prev;
      prev = temp;
    }
    return 100 * (size - prev[m]) / size;
  }

  function compare(a, b, threshold, fuzzy) {
    if (a.doi && b.doi && a.doi !== b.doi) return null;
    if (a.pmid && b.pmid && a.pmid !== b.pmid) return null;
    if (a.doi && a.doi === b.doi) return {kind: 'doi', score: 100};
    if (a.pmid && a.pmid === b.pmid) return {kind: 'pmid', score: 100};
    if (!a.title || !b.title) return null;
    if (a.year && b.year && Math.abs(a.year - b.year) > 1) return null;
    if (a.title === b.title) return {kind: 'title', score: 100};
    if (!fuzzy || a.title.length < 12 || b.title.length < 12 ||
        Math.max(a.title.length, b.title.length) > MAX_TITLE ||
        (a.numbers && b.numbers && a.numbers !== b.numbers)) return null;
    const score = similarity(a.title, b.title, threshold);
    return score < threshold ? null : {kind: 'similar', score: Math.floor(score * 10) / 10};
  }

  async function scan(records, candidates, threshold) {
    const exploring = candidates !== null;
    const start = exploring ? records.length : 0;
    const total = records.length + (exploring ? candidates.length : 0);
    const matches = exploring ? Array(candidates.length).fill(null) : [];
    const items = [];
    const index = new Map();
    let truncated = false;
    let lastBreak = Date.now();

    function add(key, position, cap) {
      let bucket = index.get(key);
      if (!bucket) index.set(key, bucket = []);
      if (bucket.length <= cap) bucket.push(position);
    }

    for (let i = 0; i < total; i++) {
      const item = normalize(i < records.length ? records[i] : candidates[i - start]);
      items.push(item);
      for (const key of exactKeys(item)) add(key, i, MAX_PAIRS);
      if (threshold < 100) for (const key of hints(item.title)) add(key, i, MAX_BUCKET);
      if (i % 128 === 0 && Date.now() - lastBreak >= 15) {
        await pause();
        lastBreak = Date.now();
      }
    }

    // Run identifiers and normalized titles before spending the fuzzy comparison budget.
    function pass(fuzzy, b) {
      const record = items[b];
      if (fuzzy && exploring && matches[b - start]) return true;
      const keys = fuzzy ? hints(record.title) : exactKeys(record);
      if (!keys.length) return true;
      let buckets = keys.map(key => index.get(key));
      if (fuzzy) {
        const available = buckets.filter(bucket => bucket.length <= MAX_BUCKET);
        if (!available.length) truncated = true;
        buckets = available.filter(bucket => bucket.length > 1)
          .sort((x, y) => x.length - y.length).slice(0, 5);
      }
      const seen = new Set();
      for (const bucket of buckets) {
        if (!fuzzy && bucket.length > MAX_PAIRS && b > bucket[MAX_PAIRS]) truncated = true;
        for (const a of bucket) {
          if (a >= b) break;
          if (seen.has(a)) continue;
          seen.add(a);
          const first = items[a];
          if (fuzzy && (first.title === record.title ||
              (first.doi && first.doi === record.doi) ||
              (first.pmid && first.pmid === record.pmid))) continue;
          if (++comparisons > MAX_COMPARISONS) { truncated = true; return false; }
          const hit = compare(first, record, threshold, fuzzy);
          if (!hit) continue;
          if (!exploring) {
            if (matches.length >= MAX_PAIRS) { truncated = true; return false; }
            matches.push({a, b, ...hit});
          } else {
            const old = matches[b - start];
            if (!old || rank[hit.kind] > rank[old.kind] ||
                (hit.kind === old.kind && hit.score > old.score) ||
                (old.withinBatch && a < start && hit.kind === old.kind && hit.score === old.score)) {
              matches[b - start] = {index: a >= start ? a - start : a, withinBatch: a >= start, ...hit};
            }
            if (hit.kind === 'doi' && a < start) return true;
          }
        }
      }
      return true;
    }

    let comparisons;
    for (const fuzzy of threshold === 100 ? [false] : [false, true]) {
      comparisons = 0;
      for (let b = start; b < total; b++) {
        if (!pass(fuzzy, b)) break;
        if (Date.now() - lastBreak >= 15) {
          await pause();
          lastBreak = Date.now();
        }
      }
      if (!exploring && matches.length >= MAX_PAIRS) break;
    }
    if (exploring) {
      Object.defineProperty(matches, 'truncated', {value: truncated});
      return matches;
    }
    matches.sort((x, y) => rank[y.kind] - rank[x.kind] || y.score - x.score || x.a - y.a || x.b - y.b);
    return {pairs: matches, truncated};
  }

  function splitCitation(raw, number) {
    const link = raw.match(/https?:\/\/[^\s<>"']+/i)?.[0] || '';
    const url = trimLink(link);
    const doi = doiOf(raw);
    const pmid = raw.match(pmidPattern)?.[1] || '';
    const cleaned = raw.replace(/https?:\/\/[^\s<>"']+/gi, ' ')
      .replace(/(?:\bdoi\s*[:=]?\s*)?\b10\.\d{4,9}\/[^\s<>]+/gi, ' ')
      .replace(pmidPattern, ' ').replace(/\bdoi\s*:\s*$/i, '').replace(/\s+/g, ' ').trim();
    const date = cleaned.match(/\b(?:18|19|20)\d{2}\b/);
    const apa = cleaned.match(/^(.{1,420}?)\s*\(((?:18|19|20)\d{2})[a-z]?(?:,[^)]{1,25})?\)[.,]?\s+(.+)$/u);
    const year = apa?.[2] || date?.[0] || '';
    let authors = '', body = cleaned;
    if (apa) {
      authors = apa[1];
      body = apa[3];
    } else {
      // Vancouver styles usually put the title after author names and initials.
      const initialsFirst = cleaned.match(/^(?:\p{Lu}\.\s*){1,3}\p{Lu}[\p{L}'’-]+(?:,?\s+(?:and\s+)?(?:\p{Lu}\.\s*){1,3}\p{Lu}[\p{L}'’-]+)*\.\s+/u);
      const boundary = cleaned.search(/\.\s+(?=[\p{L}\d"'“‘(\[])/u);
      if (initialsFirst) {
        authors = initialsFirst[0].trim();
        body = cleaned.slice(initialsFirst[0].length);
      } else if (boundary > 1 && boundary < 420) {
        const prefix = cleaned.slice(0, boundary);
        if (/(?:\bet al|\b[A-Z]{1,4}|\b[A-Z]\.-?[A-Z]|\bGroup|\bTeam|\bCollaboration|\bInvestigators|\bConsortium)$/u.test(prefix)
            || /^\p{Lu}[\p{L}'’-]+,\s*\p{Lu}$/u.test(prefix)) {
          authors = prefix;
          body = cleaned.slice(boundary + 1).trim();
        }
      }
    }
    const quoted = body.match(/^[“"]([^"”]+)[”"]/u);
    const question = body.match(/^(.{4,}?[!?])\s+(?=\p{Lu})/u);
    const title = (quoted?.[1] || (question && !question[1].includes('. ') && question[1]) || body.split(/\.\s+(?=[\p{Lu}0-9\[])/u, 1)[0])
      .replace(/[\s.,;:]+$/u, '').trim() || doi || (pmid ? 'PMID ' + pmid : url) || raw;
    return {title, authors, year, doi, pmid, url, raw, number};
  }

  function parse(text) {
    const source = string(text).replace(/\r\n?/g, '\n').replace(/^\s*(?:references|bibliography|works cited)\s*:?\s*\n/i, '');
    if (!source) return [];
    const numbered = /^\s*(?:\[(\d{1,5})\]|\((\d{1,5})\)|(\d{1,5})[.)]|(\d{1,5})(?=\t))\s*(.*)$/u;
    // Some PDF copies place consecutive numbered references on one line.
    const prepared = /^\d{1,4}[.)]\s/.test(source)
      ? source.replace(/([.!?])[ \t]+(?=\d{1,3}[.)]\s+\p{Lu})/gu, '$1\n')
      : source;
    const lines = prepared.replace(/[ \t]+(?=\[\d{1,4}\]\s+\p{Lu})/gu, '\n')
      .split('\n').map(s => s.trim()).filter(Boolean);
    const out = [];
    let parts = [], label = '';
    function finish() {
      const raw = parts.join(' ').replace(/\s+/g, ' ').trim();
      if (raw) out.push(splitCitation(raw, label || String(out.length + 1)));
      parts = [];
    }
    for (const line of lines) {
      const m = line.match(numbered);
      const continuation = m && ((m[3] && /^\d+\.\d/.test(line)) ||
        ((m[2] || m[3]) && /^(?:18|19|20)\d{2}$/.test(m[2] || m[3])));
      if (m && !continuation) {
        finish();
        label = m[1] || m[2] || m[3] || m[4];
        parts.push(m[5]);
      } else if (label) {
        parts.push(line);
      } else {
        parts.push(line);
        finish();
      }
    }
    finish();
    return out;
  }

  globalThis.NSMatch = Object.freeze({
    find: (records, threshold = 90) => scan(records, null, thresholdOf(threshold)),
    explore: (records, candidates, threshold = 90) => scan(records, candidates, thresholdOf(threshold)),
    parse
  });
})();
