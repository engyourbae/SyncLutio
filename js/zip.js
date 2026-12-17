/* Pembuat ZIP "store" (tanpa kompresi) yang streaming per potongan, untuk "Unduh semua". */
const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();

async function crc32(blob) {
  let c = 0xffffffff;
  const STEP = 4 * 1024 * 1024;
  for (let o = 0; o < blob.size; o += STEP) {
    const u = new Uint8Array(await blob.slice(o, o + STEP).arrayBuffer());
    for (let i = 0; i < u.length; i++) c = TABLE[(c ^ u[i]) & 255] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function dosTime(d) {
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    date: ((Math.max(d.getFullYear(), 1980) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
  };
}

function uniq(name, used) {
  if (!used.has(name)) { used.add(name); return name; }
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : '';
  for (let i = 2; ; i++) { const n = `${base} (${i})${ext}`; if (!used.has(n)) { used.add(n); return n; } }
}

/** entries: [{ name, blob }] -> Blob (application/zip). Menolak total > 4 GB (batas ZIP klasik). */
export async function buildZip(entries, onProgress) {
  const enc = new TextEncoder();
  const used = new Set();
  const parts = [], central = [];
  let offset = 0, total = 0;
  for (const e of entries) total += e.blob.size;
  if (total > 0xf0000000 || entries.length > 65000) throw new Error('Terlalu besar untuk satu ZIP (maks ±3,9 GB).');
  const now = dosTime(new Date());
  let i = 0;
  for (const e of entries) {
    const name = enc.encode(uniq(e.name, used));
    const crc = await crc32(e.blob);
    const size = e.blob.size;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, now.time, true); lh.setUint16(12, now.date, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, size, true); lh.setUint32(22, size, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    parts.push(lh.buffer, name, e.blob);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(10, 0, true); ch.setUint16(12, now.time, true); ch.setUint16(14, now.date, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, size, true); ch.setUint32(24, size, true); ch.setUint16(28, name.length, true);
    ch.setUint32(42, offset, true);
    central.push(ch.buffer, name);
    offset += 30 + name.length + size;
    onProgress?.(++i / entries.length);
  }
  let csize = 0;
  for (const c of central) csize += c.byteLength;
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
  end.setUint32(12, csize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}
