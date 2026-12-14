// Classic ZIP for offline project exchange and spreadsheet import.
// Files are read into memory only. Stored exports work with Python's zipfile.
(() => {
  'use strict';
  const MB = 1024 * 1024;
  const LIMITS = { maxBytes: 512 * MB, maxFileBytes: 256 * MB, maxEntries: 20000 };
  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8', {fatal: true, ignoreBOM: true});
  const LOCAL = 0x04034b50, CENTRAL = 0x02014b50, END = 0x06054b50;

  function check(ok, message = 'Incomplete or damaged ZIP archive.') {
    if (!ok) throw new Error(message);
  }
  function asBytes(data) {
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    check(data instanceof Uint8Array, 'Expected binary ZIP data.');
    return data;
  }
  function path(name) {
    check(typeof name === 'string' && name.length > 0 && name.length <= 4096,
      'Invalid ZIP filename.');
    const normalized = name.replace(/\\/g, '/').replace(/^(?:\.\/)+/, '');
    if (!normalized) return './'; // A plain ./ directory marker, ignored by the caller.
    check(normalized && !/^[\/]|[:\x00-\x1f\x7f]/.test(normalized) &&
      !normalized.split('/').some(part => /^\.\.?\s*$/.test(part)),
      'The archive has an unsafe file path.');
    return normalized.replace(/\/+/g, '/');
  }

  const crcTable = Uint32Array.from({length: 256}, (_, i) => {
    for (let b = 0; b < 8; b++) i = i & 1 ? (i >>> 1) ^ 0xedb88320 : i >>> 1;
    return i >>> 0;
  });
  function crc32(bytes) {
    let sum = 0xffffffff;
    for (let i = 0; i < bytes.length; i++)
      sum = crcTable[(sum ^ bytes[i]) & 255] ^ (sum >>> 8);
    return (~sum) >>> 0;
  }

  // Decode RFC 1951 on browsers without native raw DEFLATE support.
  const lengthBase = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const codeOrder = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  function huffman(lengths) {
    const levels = Array.from({length: 16}, () => []);
    for (let i = 0; i < lengths.length; i++) {
      if (lengths[i]) levels[lengths[i]].push(i);
    }
    const first = new Int32Array(16);
    for (let i = 1; i < 16; i++) {
      first[i] = (first[i - 1] + levels[i - 1].length) * 2;
      check(first[i] + levels[i].length <= 1 << i);
    }
    return { levels, first };
  }
  const fixed = huffman(Array.from({length: 288}, (_, i) =>
    i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8));
  const fixedDistance = huffman(new Array(32).fill(5));

  function inflate(input, size) {
    const out = new Uint8Array(size);
    let ptr = 0, bits = 0, left = 0, pos = 0;
    function take(n) {
      while (left < n) {
        check(ptr < input.length);
        bits |= input[ptr++] << left;
        left += 8;
      }
      const value = bits & ((1 << n) - 1);
      bits >>>= n;
      left -= n;
      return value;
    }
    function symbol(tree) {
      let code = 0;
      for (let i = 1; i <= 15; i++) {
        code = code * 2 + take(1);
        const at = code - tree.first[i];
        if (at >= 0 && at < tree.levels[i].length) return tree.levels[i][at];
      }
      throw new Error('Invalid ZIP compression code.');
    }
    let final;
    do {
      final = take(1);
      const type = take(2);
      check(type !== 3);
      if (type === 0) {
        take(left % 8);
        const count = take(16);
        check((take(16) ^ count) === 65535 && ptr + count <= input.length && pos + count <= size);
        out.set(input.subarray(ptr, ptr + count), pos);
        pos += count;
        ptr += count;
        continue;
      }
      let literals = fixed, distances = fixedDistance;
      if (type === 2) {
        const n = take(5) + 257, m = take(5) + 1, h = take(4) + 4;
        check(n <= 286);
        const codes = new Uint8Array(19);
        for (let i = 0; i < h; i++) codes[codeOrder[i]] = take(3);
        const tree = huffman(codes);
        const lengths = [];
        while (lengths.length < n + m) {
          const k = symbol(tree);
          if (k < 16) lengths.push(k);
          else {
            check(k !== 16 || lengths.length > 0);
            const repeat = k === 16 ? take(2) + 3 : k === 17 ? take(3) + 3 : take(7) + 11;
            const value = k === 16 ? lengths[lengths.length - 1] : 0;
            for (let j = 0; j < repeat; j++) lengths.push(value);
          }
        }
        check(lengths.length === n + m && lengths[256]);
        literals = huffman(lengths.slice(0, n));
        distances = huffman(lengths.slice(n));
      }
      while (true) {
        const k = symbol(literals);
        if (k === 256) break;
        if (k < 256) {
          check(pos < size);
          out[pos++] = k;
          continue;
        }
        const i = k - 257;
        check(i < lengthBase.length);
        const count = lengthBase[i] + take(i === 28 ? 0 : Math.max(0, (i >> 2) - 1));
        const d = symbol(distances);
        check(d < 30);
        const extra = (d >> 1) - 1;
        const back = d < 4 ? d + 1 : 1 + ((2 + (d & 1)) << extra) + take(extra);
        check(back <= pos && pos + count <= size);
        for (let j = 0; j < count; j++, pos++) out[pos] = out[pos - back];
      }
    } while (!final);
    check(ptr === input.length && pos === size);
    return out;
  }

  async function expand(input, size) {
    let stream;
    try {
      stream = new DecompressionStream('deflate-raw');
    } catch {
      return inflate(input, size);
    }
    const reader = new Blob([input]).stream().pipeThrough(stream).getReader();
    const result = new Uint8Array(size);
    let pos = 0;
    try {
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        check(pos + value.length <= size);
        result.set(value, pos);
        pos += value.length;
      }
      check(pos === size);
      return result;
    } catch (e) {
      await reader.cancel().catch(() => {});
      throw e;
    }
  }

  async function read(data, options = {}) {
    const bytes = asBytes(data);
    const max = {};
    for (const [k, value] of Object.entries(LIMITS))
      max[k] = Math.min(value, options[k] ?? value);
    check(bytes.length <= max.maxBytes, 'This ZIP is too large for an in-memory import.');
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const u16 = i => view.getUint16(i, true);
    const u32 = i => view.getUint32(i, true);
    const filename = (offset, count) => {
      check(count <= 4096);
      let name;
      try {
        name = decoder.decode(bytes.subarray(offset, offset + count));
      } catch {
        throw new Error('ZIP filenames must use UTF-8. Re-export the archive in UTF-8.');
      }
      return path(name);
    };
    let end = bytes.length - 22;
    const min = Math.max(0, end - 65535);
    while (end >= min && !(u32(end) === END && end + 22 + u16(end + 20) === bytes.length)) end--;
    check(end >= min, 'Expected a complete ZIP file. Check the download and try again.');
    const count = u16(end + 10);
    const central = u32(end + 16);
    check(u16(end + 4) === 0 && u16(end + 6) === 0 && u16(end + 8) === count &&
      count !== 65535 && central !== 0xffffffff, 'Split and ZIP64 archives are unsupported.');
    check(count <= max.maxEntries, 'This ZIP contains too many entries.');
    check(central + u32(end + 12) === end);
    const entries = new Map();
    let p = central, total = 0;
    for (let i = 0; i < count; i++) {
      check(p + 46 <= end && u32(p) === CENTRAL);
      const flags = u16(p + 8), method = u16(p + 10);
      const crc = u32(p + 16), compressed = u32(p + 20), size = u32(p + 24);
      const length = u16(p + 28), header = u32(p + 42);
      const next = p + 46 + length + u16(p + 30) + u16(p + 32);
      check(next <= end && u16(p + 34) === 0);
      check(!(flags & 0x2041), 'Encrypted ZIP files are unsupported.');
      check(method === 0 || method === 8, 'Only stored or deflated ZIP entries are supported.');
      check(method !== 0 || size === compressed);
      check((u32(p + 38) >>> 28) !== 10, 'Symbolic links are not supported.');
      check(size <= max.maxFileBytes && (total += size) <= max.maxBytes,
        'The expanded ZIP exceeds the size limit. Try a smaller project export.');
      const name = filename(p + 46, length);
      check(header + 30 <= central && u32(header) === LOCAL);
      const nameSize = u16(header + 26);
      const offset = header + 30 + nameSize + u16(header + 28);
      check(offset + compressed <= central && filename(header + 30, nameSize) === name);
      check(u16(header + 8) === method && ((u16(header + 6) ^ flags) & 0x2049) === 0);
      if (!(flags & 8)) {
        check(u32(header + 14) === crc);
        check([compressed, 0xffffffff].includes(u32(header + 18)));
        check([size, 0xffffffff].includes(u32(header + 22)));
      }
      if (!name.endsWith('/')) {
        check(!entries.has(name), 'The ZIP contains duplicate filenames.');
        entries.set(name, {offset, compressed, size, crc, method});
      }
      p = next;
    }
    check(p === end);
    const files = new Map();
    let batch = 0;
    for (const [name, entry] of entries) {
      const {offset, compressed, size, crc, method} = entry;
      const raw = bytes.subarray(offset, offset + compressed);
      const file = method === 8 ? await expand(raw, size) : raw.slice();
      check(crc32(file) === crc, 'ZIP checksum failed. Download or export a fresh copy.');
      files.set(name, file);
      batch += size;
      if (batch >= 4 * MB) {
        await new Promise(resolve => setTimeout(resolve, 0));
        batch = 0;
      }
    }
    return files;
  }

  function write(entries) {
    const names = new Set(), rows = [];
    let size = 22;
    for (const [key, input] of entries) {
      const name = path(key);
      if (name.endsWith('/')) continue;
      check(!names.has(name), 'Duplicate ZIP filename.');
      names.add(name);
      const label = encoder.encode(name), file = asBytes(input);
      check(label.length <= 4096 && decoder.decode(label) === name, 'Invalid ZIP filename.');
      check(file.length <= LIMITS.maxFileBytes, 'A file is too large for ZIP export.');
      size += 76 + label.length * 2 + file.length;
      check(size <= LIMITS.maxBytes && rows.length < LIMITS.maxEntries,
        'Project is too large for an in-memory ZIP. Export a smaller project.');
      rows.push({label, file, crc: crc32(file)});
    }
    const bytes = new Uint8Array(size), view = new DataView(bytes.buffer);
    const now = new Date();
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    let p = 0;
    const u16 = n => { view.setUint16(p, n, true); p += 2; };
    const u32 = n => { view.setUint32(p, n, true); p += 4; };
    const append = a => { bytes.set(a, p); p += a.length; };
    function header(row, directory) {
      u32(directory ? CENTRAL : LOCAL);
      if (directory) u16(20);
      u16(20);
      u16(0x800); // UTF-8
      u16(0); // Stored
      u16(time);
      u16(date);
      u32(row.crc);
      u32(row.file.length);
      u32(row.file.length);
      u16(row.label.length);
      u16(0);
      if (directory) {
        u16(0);
        u16(0);
        u16(0);
        u32(0);
        u32(row.offset);
      }
      append(row.label);
    }
    for (const row of rows) {
      row.offset = p;
      header(row, false);
      append(row.file);
    }
    const central = p;
    for (const row of rows) header(row, true);
    const centralSize = p - central;
    u32(END);
    u16(0);
    u16(0);
    u16(rows.length);
    u16(rows.length);
    u32(centralSize);
    u32(central);
    u16(0);
    check(p === size);
    return bytes;
  }

  globalThis.NSZip = Object.freeze({read, write});
})();
