/* Offline single-stream review flow. All figures are derived from the current manifest. */
(() => {
  'use strict';

  const clean = value => String(value ?? '').trim();
  function summarize(data, reviewer) {
    const project = data.project || {};
    const settings = typeof project.settings === 'string'
      ? JSON.parse(project.settings) : project.settings;
    const research = settings?.research || {};
    const reports = research.reports || {};
    const decisions = { title: new Map(), fulltext: new Map() };
    function apply(row) {
      if (row.stage === 'title' || row.stage === 'fulltext') {
        decisions[row.stage].set(row.record_id, row);
      }
    }
    for (const vote of data.reviews || []) if (vote.reviewer === reviewer) apply(vote);
    // An adjudicated outcome takes precedence over the selected reviewer at each stage.
    for (const resolution of data.resolutions || []) apply(resolution);

    const c = {
      imported: 0, duplicates: 0, active: 0, pending_title: 0, screened: 0,
      title_excluded: 0, maybe_title: 0, sought: 0, missing: 0, retrieving: 0,
      awaiting: 0, assessed: 0, excluded: 0, included: 0, unlinked: 0,
      studies: 0, contradictions: 0
    };
    const studyIds = new Set(), breakdown = new Map(), imports = new Map();
    for (const record of data.records || []) {
      c.imported++;
      const id = record.id;
      imports.set(record.batch_id, (imports.get(record.batch_id) || 0) + 1);
      if (record.duplicate_of) { c.duplicates++; continue; }
      c.active++;
      const title = decisions.title.get(id)?.decision;
      if (!title) { c.pending_title++; continue; }
      c.screened++;
      if (title === 'exclude') { c.title_excluded++; continue; }
      if (title === 'maybe') { c.maybe_title++; continue; }
      c.sought++;
      const vote = decisions.fulltext.get(id);
      const report = Object.hasOwn(reports, id) ? reports[id] : null;
      if (report?.status === 'missing') {
        c.missing++;
        if (vote?.decision) c.contradictions++;
      } else if (vote?.decision === 'include') {
        c.assessed++;
        c.included++;
        const study = clean(report?.study).toLowerCase();
        if (study) studyIds.add(study);
        else c.unlinked++;
      } else if (vote?.decision === 'exclude') {
        c.assessed++;
        c.excluded++;
        const reason = clean(vote.reason) || 'Reason not recorded';
        breakdown.set(reason, (breakdown.get(reason) || 0) + 1);
      } else if (report?.status === 'retrieved' || vote?.decision === 'maybe') {
        c.awaiting++;
      } else {
        c.retrieving++;
      }
    }
    c.studies = studyIds.size;
    // Count actual rows, including duplicates, instead of trusting cached import totals.
    const sources = (data.batches || []).map(batch => {
      const count = imports.get(batch.id) || 0;
      imports.delete(batch.id);
      return { source: clean(batch.source) || clean(batch.filename) || 'Unnamed import', count };
    });
    if (imports.size) {
      let other = 0;
      for (const count of imports.values()) other += count;
      sources.push({ source: 'Other records in this project', count: other });
    }
    return {
      counts: c, sources, reviewer: String(reviewer ?? ''),
      reasons: Object.fromEntries([...breakdown].sort((a, b) => b[1] - a[1])),
      title: clean(research.prismaTitle) || clean(project.name) || 'Study selection',
      caption: clean(research.prismaCaption)
    };
  }

  // Ordered routes for both tabular and graphical outputs.
  function stages(c) {
    return [
      ['Records identified', c.imported, [['Duplicates removed', c.duplicates]]],
      ['Active records', c.active, [['Awaiting screening', c.pending_title]]],
      ['Records screened', c.screened, [
        ['Records excluded', c.title_excluded], ['Decision deferred', c.maybe_title]
      ]],
      ['Reports sought', c.sought, [
        ['Not retrieved', c.missing], ['Retrieval pending', c.retrieving],
        ['Decision pending', c.awaiting]
      ]],
      ['Reports assessed', c.assessed, [['Reports excluded', c.excluded]]],
      ['Included reports', c.included, [['Without a study ID', c.unlinked]]],
      ['Distinct linked studies', c.studies, []]
    ];
  }

  function rows(result) {
    const list = [];
    const add = (Metric, Value) => list.push({ Metric, Value });
    add('Figure title', result.title);
    add('Reviewer with resolution overrides', result.reviewer);
    if (result.caption) add('Figure note', result.caption);
    result.sources.forEach(({source, count}, i) => add('Import ' + (i + 1) + ' · ' + source, count));
    for (const [name, value, side] of stages(result.counts)) {
      add(name, value);
      for (const [label, count] of side) add(label, count);
    }
    add('Decisions on unavailable reports', result.counts.contradictions);
    for (const [reason, count] of Object.entries(result.reasons)) add('Full-text exclusion · ' + reason, count);
    return list;
  }

  const xmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
  function plain(value) {
    return String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff\ufffe\uffff]/gu, '').replace(/\s+/gu, ' ').trim();
  }
  const escape = value => plain(value).replace(/[&<>"']/g, char => xmlEntities[char]);

  function svg(result) {
    const W = 1000, X = 32, left = 454, rightX = 548, right = W - X - rightX;
    const ink = '#102e4a', muted = '#405a74', blue = '#1b54ad', green = '#076957';
    const line = '#c8d7e4', arrow = '#637e98';
    const pieces = [];
    let abbreviated = false;
    // Wrapping must also work in an offline worker with no DOM or canvas.
    function wrap(value, width, size, limit) {
      const text = String(value ?? '');
      const normalized = plain(text.slice(0, 3000));
      const lines = [];
      let current = '', length = 0;
      const budget = width / size;
      for (const word of normalized.split(' ')) {
        let remaining = word;
        while (remaining) {
          let span = '', used = 0;
          for (const ch of remaining) {
            const units = /[ilI1.,'|]/.test(ch) ? .39 : /[MWmw@%]/.test(ch) ? 1 :
              /[A-Z]/.test(ch) ? .81 : /[a-z0-9]/.test(ch) ? .64 : 1.1;
            if (used + units > budget - .5 && span) break;
            used += units;
            span += ch;
          }
          if (current && (span !== remaining || length + .4 + used > budget)) {
            lines.push(current);
            current = '';
            length = 0;
          }
          if (current) { current += ' '; length += .4; }
          current += span;
          length += used;
          remaining = remaining.slice(span.length);
          if (remaining) { lines.push(current); current = ''; length = 0; }
        }
      }
      if (current) lines.push(current);
      if (lines.length > limit || text.length > 3000) {
        abbreviated = true;
        lines.length = Math.min(lines.length, limit);
        const i = Math.max(0, lines.length - 1);
        lines[i] = Array.from(lines[i] || '').slice(0, -3).join('') + '…';
      }
      return lines;
    }
    function label(x, y, value, size, fill = ink, weight = 400, anchor = 'start') {
      pieces.push('<text x="' + x + '" y="' + y + '" text-anchor="' + anchor +
        '" font-size="' + size + '" font-weight="' + weight + '" fill="' + fill + '">' +
        escape(value) + '</text>');
    }
    function rect(x, y, width, height, fill, stroke = line, radius = 10) {
      pieces.push('<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height +
        '" rx="' + radius + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>');
    }
    function segment(x, y, x2, y2, color = line, thick = 1) {
      pieces.push('<line x1="' + x + '" y1="' + y + '" x2="' + x2 + '" y2="' + y2 +
        '" stroke="' + color + '" stroke-width="' + thick + '"/>');
    }
    function point(x, y, vertical) {
      const path = vertical ? 'l-6 -9h12z' : 'l-9 -6v12z';
      pieces.push('<path d="M' + x + ' ' + y + path + '" fill="' + arrow + '"/>');
    }
    function limitBreakdown(pairs, noun) {
      if (pairs.length <= 12) return pairs;
      abbreviated = true;
      const more = pairs.slice(11);
      return pairs.slice(0, 11).concat([['Other ' + noun + ' (' + more.length + ')',
        more.reduce((n, item) => n + item[1], 0)]]);
    }
    function detailRows(pairs, width) {
      return pairs.map(([name, count]) => {
        const lines = wrap(name, width - 140, 16, 3);
        return { lines, count, height: Math.max(1, lines.length) * 21 + 8 };
      });
    }
    const height = items => items.reduce((n, row) => n + row.height, 0);
    function drawDetails(x, y, width, items) {
      for (const row of items) {
        segment(x + 18, y, x + width - 18, y);
        row.lines.forEach((s, i) => label(x + 19, y + 20 + i * 21, s, 16, muted));
        label(x + width - 19, y + 20, row.count, 16, ink, 600, 'end');
        y += row.height;
      }
    }
    label(X, 38, 'NANOSCREEN   /   STUDY SELECTION', 15, blue, 700);
    let y = 81;
    for (const s of wrap(result.title, W - 2 * X, 31, 3)) {
      label(X, y, s, 31, ink, 700);
      y += 39;
    }
    for (const s of wrap('Reviewer ' + (result.reviewer || 'unspecified') + ' · Resolved decisions take precedence', W - 2 * X, 17, 3)) {
      label(X, y - 4, s, 17, muted);
      y += 24;
    }
    const c = result.counts;
    if (c.contradictions) {
      y += 3;
      label(X, y, 'Check decisions on reports marked as not retrieved (' + c.contradictions + '). These reports are omitted from assessments.', 15, '#944008', 600);
      y += 24;
    }
    y += 6;
    const sources = detailRows(limitBreakdown(result.sources.map(s => [s.source, s.count]), 'imports'), left);
    const reasons = detailRows(limitBreakdown(Object.entries(result.reasons), 'reasons'), right);
    const route = stages(c);
    for (let i = 0; i < route.length; i++) {
      const [name, value, side] = route[i];
      const primary = i === 0 ? sources : [];
      const secondary = i === 4 ? reasons : [];
      const h1 = 66 + height(primary);
      const h2 = side.length ? 24 + 36 * side.length + height(secondary) : 0;
      const h = Math.max(h1, h2);
      const a = y + (h - h1) / 2;
      const b = y + (h - h2) / 2;
      const middle = X + left / 2;
      const included = i >= 5;
      if (i) {
        segment(middle, y - 31, middle, a - 5, arrow, 2);
        point(middle, a - 1, true);
      }
      rect(X, a, left, h1, included ? '#ebf8f4' : '#f5f9ff', included ? '#8fc8ba' : '#afc6e2');
      label(X + 19, a + 40, name, 20, ink, 600);
      label(X + left - 19, a + 41, value, 24, included ? green : blue, 700, 'end');
      drawDetails(X, a + 57, left, primary);
      if (h2) {
        const mid = y + h / 2;
        segment(X + left + 1, mid, rightX - 6, mid, arrow, 2);
        point(rightX - 1, mid, false);
        rect(rightX, b, right, h2, '#ffffff');
        side.forEach(([step, count], j) => {
          label(rightX + 19, b + 36 + j * 36, step, 18, ink, 600);
          label(W - X - 19, b + 36 + j * 36, count, 19, muted, 600, 'end');
        });
        drawDetails(rightX, b + 52, right, secondary);
      }
      y += h;
      if (i + 1 < route.length) {
        if (h > h1) segment(middle, a + h1, middle, y + 1, arrow, 2);
        y += 32;
      }
    }
    y += 34;
    label(X, y, 'Each distinct study ID is counted once. Reports without a study ID are excluded from the study count.', 16, muted);
    y += 26;
    for (const s of wrap(result.caption, W - 2 * X, 16, 5)) {
      label(X, y, s, 16);
      y += 23;
    }
    if (abbreviated) {
      label(X, y, 'Long labels or lists are abbreviated. The CSV contains the complete breakdown.', 15, muted);
      y += 22;
    }
    segment(X, y, W - X, y);
    label(X, y + 25, 'Adapted from the PRISMA 2020 flow diagram · Page MJ et al. (2021) · doi.org/10.1136/bmj.n71', 15, muted);
    label(X, y + 47, 'CC BY 4.0 · creativecommons.org/licenses/by/4.0/ · Adaptation includes pending decisions and linked study IDs.', 14, muted);
    const H = Math.ceil(y + 70);
    return '<svg xmlns="http://www.w3.org/2000/svg" role="img" width="' + W + '" height="' + H +
      '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Arial, Helvetica, sans-serif">' +
      '<title>' + escape(String(result.title || '').slice(0, 300)) + '</title>' +
      '<desc>Study selection diagram with ' + escape(c.imported) + ' imported records, ' +
      escape(c.included) + ' included reports and ' + escape(c.studies) + ' linked studies.</desc>' +
      '<rect width="100%" height="100%" fill="#fff"/>' + pieces.join('') + '</svg>';
  }
  globalThis.NSFlow = Object.freeze({ summarize, svg, rows });
})();
