/* Penyimpanan sesi (IndexedDB) supaya riwayat tidak hilang saat refresh.
   Hanya hidup selama sesi: dihapus permanen saat keluar ruang, dan juga dibersihkan
   otomatis pada kunjungan berikutnya bila tab sempat ditutup tanpa keluar. */
const DB = 'synclutio-session';
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('meta', { keyPath: 'id' }); d.createObjectStore('blobs', { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error('blocked'));
  });
  dbp.catch(() => { dbp = null; });
  return dbp;
}

function tx(stores, mode, fn) {
  return open().then(db => new Promise((res, rej) => {
    const t = db.transaction(stores, mode);
    t.oncomplete = () => res();
    t.onerror = t.onabort = () => rej(t.error);
    fn(t);
  }));
}

export const save = (meta, blob) => tx(blob ? ['meta', 'blobs'] : ['meta'], 'readwrite', t => {
  t.objectStore('meta').put(meta);
  if (blob) t.objectStore('blobs').put({ id: meta.id, blob });
});

export const patch = (id, props) => open().then(db => new Promise(res => {
  const t = db.transaction('meta', 'readwrite');
  const s = t.objectStore('meta');
  const g = s.get(id);
  g.onsuccess = () => { if (g.result) s.put({ ...g.result, ...props }); };
  t.oncomplete = t.onerror = t.onabort = () => res();
})).catch(() => {});

export const del = id => tx(['meta', 'blobs'], 'readwrite', t => { t.objectStore('meta').delete(id); t.objectStore('blobs').delete(id); }).catch(() => {});

export async function loadAll() {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(['meta', 'blobs'], 'readonly');
    const m = t.objectStore('meta').getAll(), b = t.objectStore('blobs').getAll();
    t.oncomplete = () => {
      const bm = new Map(b.result.map(x => [x.id, x.blob]));
      res(m.result.map(x => ({ ...x, blob: bm.get(x.id) || null })).sort((a, c) => a.at - c.at));
    };
    t.onerror = t.onabort = () => rej(t.error);
  });
}

/** Hapus seluruh database sesi secara permanen. */
export async function wipe() {
  try { if (dbp) (await dbp).close(); } catch { /* */ }
  dbp = null;
  await new Promise(res => {
    try {
      const r = indexedDB.deleteDatabase(DB);
      r.onsuccess = r.onerror = r.onblocked = () => res();
    } catch { res(); }
  });
}
