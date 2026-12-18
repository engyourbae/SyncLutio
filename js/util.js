/* Util kecil tanpa dependensi. */

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(k));
  return n;
}

const NS = 'http://www.w3.org/2000/svg';
export function icon(name, cls = '') {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('class', 'i ' + cls);
  s.setAttribute('aria-hidden', 'true');
  const u = document.createElementNS(NS, 'use');
  u.setAttribute('href', '#i-' + name);
  s.append(u);
  return s;
}

export function formatBytes(n) {
  if (!Number.isFinite(n) || n < 0) return '–';
  if (n < 1024) return n + ' B';
  const u = ['KB', 'MB', 'GB', 'TB'];
  let i = -1;
  do { n /= 1024; i++; } while (n >= 1024 && i < u.length - 1);
  return (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + ' ' + u[i];
}

export function formatClock(ts) {
  return new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
}

export function rid(bytes = 8) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function cleanName(n, fallback = 'file') {
  n = String(n ?? '').replace(/[\u0000-\u001f\u007f<>:"\/\\|?*]+/g, '_').replace(/^[.\s]+/, '').trim();
  if (n.length > 180) {
    const dot = n.lastIndexOf('.');
    const ext = dot > 0 && n.length - dot <= 12 ? n.slice(dot) : '';
    n = n.slice(0, 180 - ext.length) + ext;
  }
  return n || fallback;
}

export function cleanLabel(n, fallback = 'Perangkat') {
  n = String(n ?? '').replace(/[\u0000-\u001f\u007f<>]+/g, '').trim().slice(0, 32);
  return n || fallback;
}

export function guessDeviceName() {
  const ua = navigator.userAgent;
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const tablet = ipad || (/Android/.test(ua) && !/Mobile/.test(ua)) || /Tablet|Silk/.test(ua);
  const os = ipad ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? (tablet ? 'Tablet Android' : 'Android')
    : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook' : /Mac OS/.test(ua) ? 'Mac'
    : /Linux/.test(ua) ? 'Linux' : tablet ? 'Tablet' : 'Perangkat';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox'
    : /SamsungBrowser/.test(ua) ? 'Samsung' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
  return br ? `${os} · ${br}` : os;
}

/* ---------- jenis file & MIME yang aman ---------- */
const EXT = {
  png: ['image', 'image/png'], jpg: ['image', 'image/jpeg'], jpeg: ['image', 'image/jpeg'], jfif: ['image', 'image/jpeg'],
  gif: ['image', 'image/gif'], webp: ['image', 'image/webp'], avif: ['image', 'image/avif'], bmp: ['image', 'image/bmp'],
  svg: ['image', 'image/svg+xml'], ico: ['image', 'image/x-icon'],
  mp4: ['video', 'video/mp4'], m4v: ['video', 'video/mp4'], webm: ['video', 'video/webm'], mov: ['video', 'video/quicktime'],
  ogv: ['video', 'video/ogg'], mkv: ['video', 'video/x-matroska'],
  mp3: ['audio', 'audio/mpeg'], m4a: ['audio', 'audio/mp4'], aac: ['audio', 'audio/aac'], wav: ['audio', 'audio/wav'],
  ogg: ['audio', 'audio/ogg'], oga: ['audio', 'audio/ogg'], opus: ['audio', 'audio/ogg'], flac: ['audio', 'audio/flac'],
  pdf: ['pdf', 'application/pdf'],
  txt: ['text', 'text/plain'], md: ['text', 'text/plain'], csv: ['text', 'text/plain'], json: ['text', 'text/plain'],
  log: ['text', 'text/plain'], xml: ['text', 'text/plain'], yml: ['text', 'text/plain'], yaml: ['text', 'text/plain'],
  js: ['text', 'text/plain'], ts: ['text', 'text/plain'], css: ['text', 'text/plain'], html: ['text', 'text/plain'],
  py: ['text', 'text/plain'], java: ['text', 'text/plain'], c: ['text', 'text/plain'], cpp: ['text', 'text/plain'],
  sh: ['text', 'text/plain'], sql: ['text', 'text/plain'], ini: ['text', 'text/plain'], srt: ['text', 'text/plain'],
  zip: ['archive', 'application/zip'], rar: ['archive', 'application/octet-stream'], '7z': ['archive', 'application/octet-stream'],
  gz: ['archive', 'application/gzip'], tar: ['archive', 'application/x-tar'],
  doc: ['doc', 'application/octet-stream'], docx: ['doc', 'application/octet-stream'], odt: ['doc', 'application/octet-stream'],
  xls: ['sheet', 'application/octet-stream'], xlsx: ['sheet', 'application/octet-stream'], ods: ['sheet', 'application/octet-stream'],
  ppt: ['slide', 'application/octet-stream'], pptx: ['slide', 'application/octet-stream'], odp: ['slide', 'application/octet-stream'],
  apk: ['app', 'application/vnd.android.package-archive']
};
const SAFE_MIME = {
  'image/png': 'image', 'image/jpeg': 'image', 'image/gif': 'image', 'image/webp': 'image', 'image/avif': 'image', 'image/bmp': 'image',
  'video/mp4': 'video', 'video/webm': 'video', 'video/quicktime': 'video', 'video/ogg': 'video',
  'audio/mpeg': 'audio', 'audio/mp4': 'audio', 'audio/aac': 'audio', 'audio/wav': 'audio', 'audio/ogg': 'audio', 'audio/flac': 'audio', 'audio/webm': 'audio',
  'application/pdf': 'pdf', 'text/plain': 'text'
};

/** Menentukan kind + MIME aman. Ekstensi didahulukan, MIME dari pengirim hanya dipakai bila ada di daftar aman. */
export function classify(name, claimed = '') {
  const m = /\.([a-z0-9]{1,5})$/i.exec(name);
  const hit = m && EXT[m[1].toLowerCase()];
  if (hit) return { kind: hit[0], mime: hit[1], ext: m[1].toLowerCase() };
  const c = String(claimed).toLowerCase().split(';')[0].trim();
  if (SAFE_MIME[c]) return { kind: SAFE_MIME[c], mime: c, ext: m ? m[1].toLowerCase() : '' };
  return { kind: 'other', mime: 'application/octet-stream', ext: m ? m[1].toLowerCase() : '' };
}

export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.rel = 'noopener';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fallback */ }
  const t = el('textarea', { class: 'clip-copy', 'aria-hidden': 'true' });
  t.value = text; document.body.append(t); t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* ignore */ }
  t.remove();
  return ok;
}

export function store(key, val) {
  try {
    if (val === undefined) return JSON.parse(localStorage.getItem('sl.' + key));
    if (val === null) localStorage.removeItem('sl.' + key); else localStorage.setItem('sl.' + key, JSON.stringify(val));
  } catch { /* penyimpanan diblokir */ }
  return val === undefined ? null : val;
}

/** Penyimpanan per-tab (sessionStorage): bertahan saat refresh, hilang saat tab ditutup. */
export function sess(key, val) {
  try {
    if (val === undefined) return JSON.parse(sessionStorage.getItem('sl.' + key));
    if (val === null) sessionStorage.removeItem('sl.' + key); else sessionStorage.setItem('sl.' + key, JSON.stringify(val));
  } catch { /* diblokir */ }
  return val === undefined ? null : val;
}
