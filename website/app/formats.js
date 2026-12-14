// Bibliographic records only. Project backups use the separate transfer module.
globalThis.NSFormats = (() => {
  'use strict';
  const MAX = 50000;
  const fields = {
    title: 'title|article title|document title|primary title|paper title|item title|ti|t1',
    abstract: 'abstract|abstract note|abstract text|summary|description|ab|n2',
    authors: 'authors|author|author full names|full author name|author names|first author|au|af|a1',
    year: 'year|publication year|year published|pub year|date|date published|publication date|pubdate|issued|py|dp',
    journal: 'journal|journal title|publication title|publication name|source title|journal book|journal issue|container title|periodical|publisher|jo|jf|so|t2',
    doi: 'doi|digital object identifier|article doi|di|do',
    pmid: 'pmid|pubmed id|pubmed identifier|pubmed|pm',
    url: 'url|link|article url|full text url|web of science link|ur',
    keywords: 'keywords|author keywords|key words|keyword|index keywords|tags|manual tags|mesh terms|kw|de',
    source: 'source|database|source database|database name|import source|db',
    volume: 'volume|vol|vl', issue: 'issue|number|is',
    pages: 'pages|page|page range|pg', issn: 'issn|sn',
    language: 'language|lang|la', type: 'type|document type|publication type|item type|reference type|ty|pt'
  };
  const keys = Object.keys(fields);
  const text = value => String(value ?? '').replace(/\0/g, '').trim();
  const line = value => text(value).replace(/\s+/g, ' ');
  const join = list => list.map(line).filter(Boolean).join('; ');
  const range = (a, b) => [a, b].filter(Boolean).join('-');
  const group = s => line(s).split(/\s*(?:[;|\n]|\s+and\s+)\s*/i).filter(Boolean);
  const key = raw => line(raw).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, '');
  const aliases = Object.fromEntries(keys.map(k => [k, fields[k].split('|').map(key)]));
  const accepted = new Set(Object.values(aliases).flat());
  const doi = s => (line(s).match(/10\.\d{4,9}\/[^\s<>"\\]+/i)?.[0] || '').replace(/[.,;]+$/, '');
  const pmid = s => line(s).match(/^(?:(?:pmid\s*[:=]?\s*)|(?:https?:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/))?(\d{1,10})(?:\/|\s.*)?$/i)?.[1] || '';
  const year = s => line(s).match(/\b(?:1[5-9]|20|21)\d{2}\b/)?.[0] || '';
  function decode(bytes) {
    if (typeof bytes === 'string') return bytes.replace(/^\uFEFF/, '');
    if (bytes[0] === 255 && bytes[1] === 254) return new TextDecoder('utf-16le').decode(bytes);
    if (bytes[0] === 254 && bytes[1] === 255) return new TextDecoder('utf-16be').decode(bytes);
    try { return new TextDecoder('utf-8', { fatal:true }).decode(bytes); }
    catch { return new TextDecoder('windows-1252').decode(bytes); }
  }
  function normal(obj) {
    const row = Object.fromEntries(keys.map(k => [k, Array.isArray(obj[k]) ? join(obj[k]) : line(obj[k])]));
    row.year = year(row.year);
    if (!/^https?:\/\/[^/\s]+/i.test(row.url)) row.url = '';
    row.doi = doi(row.doi) || doi(row.url);
    row.pmid = pmid(row.pmid) || pmid(row.url);
    return row;
  }
  const meaningful = r => r.title || r.abstract || r.doi || r.pmid;
  function fromColumns(obj) {
    const normalized = Object.create(null);
    for (const [name, value] of Object.entries(obj)) {
      if (typeof value === 'object' || !line(value)) continue;
      normalized[key(name)] ||= line(value);
    }
    const row = {};
    for (const k of keys) row[k] = aliases[k].map(a => normalized[a]).find(Boolean) || '';
    if (!row.pages) row.pages = range(normalized.pagestart || normalized.startpage, normalized.pageend || normalized.endpage);
    return row;
  }

  // Quoted newlines and doubled quotes work for both spreadsheet delimiters.
  function splitTable(s, sep, limit = MAX + 20) {
    const rows = [];
    let cell = '', row = [], quoted = false;
    for (let i = 0; i <= s.length; i++) {
      const c = s[i];
      if (quoted) {
        if (c === '"') {
          if (s[i+1] === '"') { cell += '"'; i++; } else quoted = false;
        } else if (c === undefined) throw Error('The last quoted field is incomplete.');
        else cell += c;
      } else if (c === '"' && cell.length === 0) quoted = true;
      else if (c === sep || c === '\n' || c === undefined) {
        row.push(cell);
        if (row.length > 16384) throw Error('There are too many spreadsheet columns.');
        cell = '';
        if (c !== sep) {
          if (row.some(v => line(v))) rows.push(row);
          if (rows.length === limit) break;
          row = [];
        }
      } else cell += c;
    }
    return rows;
  }
  const score = row => row.reduce((n, v) => n + Number(accepted.has(key(v))), 0);
  function tableRecords(rows) {
    let index = -1, best = 0;
    for (let i = 0; i < Math.min(rows.length, 15); i++) {
      const n = score(rows[i]);
      if (n > best) { best = n; index = i; }
    }
    if (index < 0) throw Error('Missing column names. Include a Title, Abstract, DOI or PMID column.');
    const names = rows[index];
    if (!names.some(n => ['title','abstract','doi','pmid'].some(k => aliases[k].includes(key(n))))) {
      throw Error('Use a Title, Abstract, DOI or PMID column to identify the references.');
    }
    return rows.slice(index+1).map(row => {
      const obj = Object.create(null);
      names.forEach((name, j) => { if (name && row[j]) obj[name] = row[j]; });
      return fromColumns(obj);
    });
  }
  function spreadsheet(s, ext) {
    const directive = s.match(/^sep=(.)\n/i);
    if (directive) s = s.slice(directive[0].length);
    let sep = directive?.[1] || (ext === 'tsv' || ext === 'tab' ? '\t' : '');
    if (!sep) {
      let best = -1;
      for (const candidate of [',', '\t', ';', '|']) {
        try {
          const n = Math.max(0, ...splitTable(s, candidate, 15).map(score));
          if (n > best) { best = n; sep = candidate; }
        } catch { /* Another delimiter may enclose the quote. */ }
      }
    }
    return tableRecords(splitTable(s, sep || ','));
  }

  // Bibliographic tags are repeatable. Wrapped lines extend only the preceding value.
  function tagged(s, kind) {
    const schema = {
      ris: [/^([A-Z0-9]{2})\s*-\s?(.*)$/, 'TY', 'ER'],
      med: [/^([A-Z][A-Z0-9]{1,4})\s*-\s?(.*)$/, 'PMID', ''],
      enw: [/^%(\S)\s*(.*)$/, '0', ''],
      wos: [/^([A-Z][A-Z0-9])(?: (.*)|$)/, 'PT', 'ER']
    };
    const [pattern, first, last] = schema[kind];
    const records = [];
    let r = Object.create(null), prev = '';
    const one = (...tags) => tags.map(t => r[t]?.[0]).find(Boolean) || '';
    const many = (...tags) => join(tags.map(t => r[t]).find(Boolean) || []);
    const flush = () => {
      if (kind === 'enw') {
        records.push({title:one('T'), abstract:many('X'), authors:many('A'), year:one('D'),
          journal:one('J','B'), doi:one('R'), pmid:one('M'), keywords:many('K'), url:one('U'),
          volume:one('V'), issue:one('N'), pages:one('P'), type:one('0'), language:one('G'),
          source:one('W'), issn:one('@')});
      } else if (kind === 'med') {
        records.push({title:one('TI','BTI'), abstract:many('AB','OAB'), authors:many('FAU','AU','CN'),
          year:one('DP','DEP','EDAT'), journal:one('JT','TA'), doi:doi([...(r.AID || []), ...(r.LID || [])].join(' ')),
          pmid:one('PMID'), url:one('URL'), keywords:join([...(r.OT || []), ...(r.MH || [])]),
          volume:one('VI'), issue:one('IP'), pages:one('PG'), type:many('PT'), language:one('LA'), issn:one('IS')});
      } else {
        records.push({title:one('TI','T1','CT','BT'), abstract:many('AB','N2'), authors:many('AF','AU','A1'),
          year:one('PY','Y1','DA','Y2'), journal:one('JF','JO','T2','SO','JA','J2'),
          doi:one('DO','DI','M3'), pmid:one('PM') || (/pubmed|medline/i.test(one('DB')) ? one('AN') : '') ||
            many('N1').match(/\bPMID[: ]+\d+/i)?.[0],
          keywords:many('KW','DE','ID'), url:one('UR'), source:one('DB'),
          volume:one('VL'), issue:one('IS'), pages:range(one('SP','BP'), one('EP')),
          type:one('TY','DT','PT'), language:one('LA'), issn:one('SN')});
      }
      if (records.length > MAX) throw Error('Import at most 50,000 records at once.');
      r = Object.create(null);
      prev = '';
    };
    for (const ln of s.split('\n')) {
      if (!ln.trim()) {
        if (kind === 'med' && (r.TI || r.AB || r.BTI)) flush();
        continue;
      }
      const match = ln.match(pattern);
      if (!match) {
        if (prev) {
          if (kind === 'wos' && ['AU','AF'].includes(prev)) r[prev].push(line(ln));
          else r[prev][r[prev].length-1] += ' ' + line(ln);
        }
        continue;
      }
      const [, tag, value] = match;
      if (tag === last) { if (prev) flush(); continue; }
      if (tag === first && (r[first] || r.TI || r.T || r.AB)) flush();
      if (kind === 'wos' && ['FN','VR','EF'].includes(tag)) continue;
      prev = tag;
      (r[tag] ||= []).push(line(value));
    }
    if (prev) flush();
    return records;
  }

  // Scan balanced groups so commas, quotes and braced capital letters survive import.
  function bibRecords(s) {
    const list = [];
    const entry = /@([a-z]+)\s*([({])/ig;
    let m, i;
    function part() {
      const quote = s[i];
      if (quote !== '{' && quote !== '"') {
        const start = i;
        while (i < s.length && !/[,#})\s]/.test(s[i])) i++;
        if (start === i) throw Error('Invalid BibTeX value.');
        return s.slice(start, i);
      }
      i++;
      let nesting = quote === '{' ? 1 : 0, value = '';
      while (i < s.length) {
        const c = s[i++];
        if (c === '\\') { value += c + (s[i++] || ''); continue; }
        if (c === '{') nesting++;
        if (c === '}') nesting--;
        if (quote === '{' ? c === '}' && nesting === 0 : c === '"' && nesting === 0) return value;
        value += c;
      }
      throw Error('Unclosed BibTeX field.');
    }
    const spaces = () => { while (i < s.length && /\s/.test(s[i])) i++; };
    while ((m = entry.exec(s))) {
      if (/^(?:comment|string|preamble)$/i.test(m[1])) continue;
      i = entry.lastIndex;
      const close = m[2] === '{' ? '}' : ')';
      while (i < s.length && s[i] !== ',' && s[i] !== close) i++;
      const r = Object.create(null);
      while (i < s.length && s[i] !== close) {
        if (s[i] === ',') i++;
        spaces();
        if (s[i] === close) break;
        if (s[i] === '%') { while (i < s.length && s[i] !== '\n') i++; continue; }
        const start = i;
        while (i < s.length && /[\w:-]/.test(s[i])) i++;
        const name = s.slice(start, i).toLowerCase();
        spaces();
        if (!name || s[i++] !== '=') throw Error('Malformed BibTeX field near ' + start + '.');
        let value = '';
        for (;;) {
          spaces();
          value += part();
          spaces();
          if (s[i] !== '#') break;
          i++;
        }
        r[name] = value.replace(/\\(?:textbackslash)\{\}/g, '\\\\')
          .replace(/\\(?:emph|textit|textbf|url)(?=\{)/g, '')
          .replace(/\\([&%$#_{}\\])|[{}]/g, (_, c) => c || '');
      }
      if (s[i] !== close) throw Error('Incomplete BibTeX entry.');
      entry.lastIndex = i + 1;
      list.push({...fromColumns(r), authors:join((r.author || r.editor || '').split(/\s+and\s+/i)),
        journal:r.journal || r.journaltitle || r.booktitle || r.publisher, type:m[1]});
      if (list.length > MAX) throw Error('Import at most 50,000 records at once.');
    }
    return list;
  }

  function cslRecords(s) {
    const doc = JSON.parse(s);
    const rows = Array.isArray(doc) ? doc : doc?.items || doc?.message?.items || doc?.references || [doc];
    if (!Array.isArray(rows) || rows.length > MAX) throw Error('Choose a bibliography of up to 50,000 items.');
    const plain = val => typeof val === 'string' || typeof val === 'number' ? line(val) : '';
    const strings = v => Array.isArray(v) ? join(v.map(plain)) : plain(v);
    const authors = names => Array.isArray(names) ? join(names.map(a => plain(a) ||
      plain(a?.literal || a?.name) || [plain(a?.family),plain(a?.given)].filter(Boolean).join(', '))) : plain(names);
    return rows.filter(r => r && typeof r === 'object').map(r => {
      const data = fromColumns(r);
      const date = r.issued || r.published || r['published-print'];
      return {
        ...data, title:strings(r.title) || data.title, authors:authors(r.author || r.authors || r.creators) || data.authors,
        year:plain(date?.['date-parts']?.[0]?.[0] ?? date?.raw) || data.year,
        keywords:strings(r.keyword || r.keywords || r.subject) || data.keywords,
        journal:strings(r['container-title']) || data.journal, issn:strings(r.ISSN) || data.issn
      };
    });
  }

  function xmlDoc(s) {
    if (/<!ENTITY\b|<!DOCTYPE[^>]*\[/i.test(s)) throw Error('XML entity declarations are unsupported.');
    const doc = new DOMParser().parseFromString(s.replace(/<!DOCTYPE[^>]*>/ig,''), 'application/xml');
    if (doc.getElementsByTagNameNS('*','parsererror').length) throw Error('Unable to read the XML document.');
    return doc;
  }
  const all = (parent, tag) => Array.from(parent?.getElementsByTagNameNS('*', tag) || []);
  const first = (parent, tag) => parent?.getElementsByTagNameNS('*',tag)[0];
  const value = (parent, tag) => line(first(parent,tag)?.textContent);
  const collect = (node, tag) => join(all(node,tag).map(a => a.textContent));
  function xmlRecords(s) {
    const d = xmlDoc(s);
    const articles = [...all(d,'PubmedArticle'), ...all(d,'PubmedBookArticle')];
    if (articles.length) return articles.map(p => {
      const a = first(p,'Article') || first(p,'BookDocument') || p;
      const j = first(a,'Journal') || first(a,'Book');
      const authors = all(first(a,'AuthorList'),'Author').map(n => value(n,'CollectiveName') ||
        [value(n,'LastName'),value(n,'ForeName') || value(n,'Initials')].filter(Boolean).join(', '));
      const pub = first(j,'PubDate') || first(a,'ArticleDate') || first(p,'DateCompleted');
      const doiNode = all(first(p,'ArticleIdList'),'ArticleId').find(el => el.getAttribute('IdType') === 'doi') ||
        all(a,'ELocationID').find(el => el.getAttribute('EIdType') === 'doi');
      return {title:value(a,'ArticleTitle') || value(a,'BookTitle'), authors:join(authors),
        year:value(pub,'Year') || value(pub,'MedlineDate'), journal:value(j,'Title') || value(j,'BookTitle'),
        abstract:join(all(first(a,'Abstract'),'AbstractText').map(n => {
          const label = n.getAttribute('Label');
          return (label ? label + ': ' : '') + n.textContent;
        })),
        keywords:collect(p,'Keyword') || collect(p,'DescriptorName'), pmid:value(p,'PMID'), doi:doiNode?.textContent,
        type:collect(a,'PublicationType'), volume:value(j,'Volume'), issue:value(j,'Issue'), issn:value(j,'ISSN'),
        pages:value(a,'MedlinePgn') || range(value(a,'StartPage'),value(a,'EndPage')), language:value(a,'Language')};
    });
    return all(d,'record').map(r => ({
      title:value(r,'title'), abstract:value(r,'abstract'), authors:collect(first(r,'authors'),'author'),
      year:value(r,'year') || value(r,'date'), journal:value(r,'secondary-title') || value(r,'full-title'),
      doi:value(r,'electronic-resource-num') || value(r,'doi'), pmid:value(r,'pmid') ||
        (/pubmed/i.test(value(r,'remote-database-name')) ? value(r,'accession-num') : ''),
      keywords:collect(r,'keyword'), url:value(r,'url'), source:value(r,'remote-database-name'),
      type:first(r,'ref-type')?.getAttribute('name'), volume:value(r,'volume'), issue:value(r,'number'),
      pages:value(r,'pages'), issn:value(r,'isbn'), language:value(r,'language')
    }));
  }

  // Read the first visible sheet with citation columns. Never execute formulas or load external targets.
  async function xlsx(bytes) {
    const files = await globalThis.NSZip.read(bytes, { maxBytes:128*1024**2, maxFileBytes:64*1024**2 });
    const xml = path => files.has(path) ? xmlDoc(decode(files.get(path))) : null;
    const shared = all(xml('xl/sharedStrings.xml'),'si').map(si => line(si.textContent));
    const rels = new Map(all(xml('xl/_rels/workbook.xml.rels'),'Relationship')
      .filter(rel => rel.getAttribute('TargetMode') !== 'External')
      .map(rel => [rel.getAttribute('Id'),rel.getAttribute('Target')]));
    const sheets = all(xml('xl/workbook.xml'),'sheet');
    const paths = sheets.length ? sheets.filter(n => !/hidden/i.test(n.getAttribute('state') || ''))
      .map(n => rels.get(n.getAttribute('r:id'))).filter(Boolean)
      .map(p => p.startsWith('/') ? p.slice(1) : 'xl/' + p.replace(/^\.\//,'')) :
      [...files.keys()].filter(p => /^xl\/worksheets\/sheet\d+\.xml$/i.test(p)).sort();
    for (const path of paths) {
      const sheet = xml(path);
      if (!sheet) continue;
      const rows = [];
      for (const row of all(sheet,'row')) {
        const cells = [];
        for (const cell of all(row,'c')) {
          const label = cell.getAttribute('r')?.match(/^[A-Z]{1,3}/)?.[0];
          const index = label ? [...label].reduce((n,a) => n*26 + a.charCodeAt(0)-64,0)-1 : cells.length;
          if (index >= 16384) continue;
          const t = cell.getAttribute('t'), v = value(cell,'v');
          cells[index] = t === 's' ? shared[Number(v)] || '' : t === 'inlineStr' ? value(cell,'is') : t === 'e' ? '' : v;
        }
        if (cells.some(Boolean)) rows.push(cells);
        if (rows.length >= MAX + 20) break;
      }
      if (rows.slice(0,15).some(row => row.some(n => aliases.title.includes(key(n)) ||
          aliases.abstract.includes(key(n)) || aliases.doi.includes(key(n)) || aliases.pmid.includes(key(n))))) {
        const result = tableRecords(rows);
        if (result.length) return result;
      }
    }
    throw Error('No readable sheet with Title, Abstract, DOI or PMID columns. Try exporting the worksheet as CSV.');
  }

  function plainRecords(s) {
    const numbered = /^(?:\[\d+\]|\d+[.)])\s+/;
    const lines = s.split('\n').map(line).filter(Boolean);
    if (lines.length > MAX * 4) throw Error('Too many lines in a plain text file.');
    const grouped = [];
    if (lines.length && numbered.test(lines[0])) {
      for (const ln of lines) {
        if (numbered.test(ln)) grouped.push(ln.replace(numbered,''));
        else grouped[grouped.length - 1] += ' ' + ln;
      }
    } else {
      for (const ln of lines) grouped.push(ln);
    }
    if (grouped.length > MAX) throw Error('Import at most 50,000 records at once.');
    return grouped.map(ln => ({title:ln, doi:doi(ln), year:year(ln),
      pmid:ln.match(/\bPMID[: ]+\d+/i)?.[0] || pmid(ln), url:ln.match(/https?:\/\/[^\s<>]+/i)?.[0]}));
  }
  async function parse(filename, data) {
    const ext = text(filename).split('.').pop().toLowerCase();
    const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : data;
    if ((bytes?.byteLength ?? bytes?.length ?? 0) > 32*1024**2) throw Error('Split the file into parts smaller than 32 MB.');
    let rows;
    if (ext === 'xlsx') rows = await xlsx(bytes);
    else {
      if (ext === 'xls' || ext === 'xlsm') throw Error('Save this spreadsheet as XLSX or CSV before import.');
      const s = decode(bytes).replace(/\r\n?/g,'\n').trim();
      if (!s || s.includes('\0') || s.startsWith('PK\u0003\u0004')) throw Error('Choose a nonempty citation file. Restore project backups separately.');
      if (['csv','tsv','tab'].includes(ext)) rows = spreadsheet(s,ext);
      else if (ext === 'ris' || /^TY\s*-\s*/m.test(s)) rows = tagged(s,'ris');
      else if (['nbib','medline','med'].includes(ext) || /^PMID\s*-\s*\d+/m.test(s)) rows = tagged(s,'med');
      else if (ext === 'enw' || /^%[0T]\s/m.test(s)) rows = tagged(s,'enw');
      else if (ext === 'ciw' || /^PT [A-Z]\s*$/m.test(s)) rows = tagged(s,'wos');
      else if (['bib','bibtex'].includes(ext) || /^@\w+\s*[{(]/m.test(s)) rows = bibRecords(s);
      else if (ext === 'xml' || s.startsWith('<')) rows = xmlRecords(s);
      else if (ext === 'json' || /^(?:\{|\[\s*\{)/.test(s)) rows = cslRecords(s);
      else if (s.split('\n',1)[0].split(/\t|,|;/).filter(v => accepted.has(key(v))).length >= 2) rows = spreadsheet(s,ext);
      else if (['txt','text',''].includes(ext) || !String(filename).includes('.')) rows = plainRecords(s);
      else throw Error('Unsupported citation format. Export as RIS, NBIB, BibTeX or CSV.');
    }
    if (rows.length > MAX) throw Error('Import at most 50,000 records at once.');
    const result = rows.map(normal).filter(meaningful);
    if (!result.length) throw Error('No citations with a title, abstract, PMID or DOI were found.');
    return result;
  }

  function csv(records) {
    const columns = new Set();
    for (const r of records) for (const k of Object.keys(r)) columns.add(k);
    const names = [...columns];
    function cell(value) {
      let s = String(value ?? '').replace(/\0/g, '');
      if (typeof value === 'string' && (/^[\s\u0001-\u001f]*[=+@\-＝＋＠－]/u.test(s) || /^[\t\r\n]/.test(s))) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return '\uFEFF' + [names, ...records.map(r => names.map(n => Object.hasOwn(r,n) ? r[n] : ''))]
      .map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
  }

  function tags(records, kind) {
    const med = kind === 'med';
    return records.map(record => {
      const r = normal(record);
      const lines = [];
      function put(tag, v) {
        if (v) lines.push(tag.padEnd(med ? 4 : 2) + (med ? '- ' : '  - ') + line(v));
      }
      if (med) put('PMID',r.pmid);
      else put('TY',/^(?:JOUR|BOOK|CHAP|CONF|RPRT|THES|GEN)$/i.test(r.type) ? r.type.toUpperCase() : 'JOUR');
      put('TI',r.title); put('AB',r.abstract);
      for (const a of group(r.authors)) put(med ? 'FAU' : 'AU',a);
      put(med ? 'DP':'PY',r.year); put(med ? 'JT':'JO',r.journal);
      put(med ? 'VI':'VL',r.volume); put(med ? 'IP':'IS',r.issue);
      put(med ? 'PG':'SP',r.pages); put(med ? 'IS':'SN',r.issn);
      put('LA',r.language);
      if (med) {
        if (r.doi) put('AID',r.doi + ' [doi]');
        put('PT',r.type); put('URL',r.url);
      } else {
        put('DO',r.doi); put('UR',r.url); put('DB',r.source);
        if (r.pmid) put('N1','PMID: ' + r.pmid);
      }
      for (const k of group(r.keywords)) put(med ? 'OT' : 'KW',k);
      if (!med) lines.push('ER  -');
      return lines.join('\r\n');
    }).join('\r\n\r\n') + '\r\n';
  }
  function bib(records) {
    const escape = s => line(s).replace(/[\\{}&%$#_]/g, c => c === '\\' ? '\\textbackslash{}' : '\\' + c);
    return records.map((record,i) => {
      const r = normal(record);
      const fields = {title:r.title, author:group(r.authors).join(' and '), journal:r.journal, year:r.year,
        volume:r.volume, number:r.issue, pages:r.pages, doi:r.doi, pmid:r.pmid, url:r.url, issn:r.issn,
        language:r.language, keywords:r.keywords, abstract:r.abstract};
      const lines = Object.entries(fields).filter(([,v]) => v).map(([k,v]) => '  ' + k + ' = {' + escape(v) + '}');
      return '@article{NanoScreen' + (i+1) + ',\n' + lines.join(',\n') + '\n}';
    }).join('\n\n') + '\n';
  }
  return {parse, csv, ris: records => tags(records,'ris'), bib, nbib: records => tags(records,'med')};
})();
