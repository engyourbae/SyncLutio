/* Konfigurasi SyncLutio.
   Signaling (hanya untuk "perkenalan" dua perangkat) memakai broker PeerJS publik.
   Isi file TIDAK melewati broker: file mengalir langsung antar-perangkat (WebRTC).
   Mau pakai broker sendiri? Ubah blok `signal` di bawah dan sesuaikan `connect-src`
   pada meta Content-Security-Policy di index.html. */
window.SYNCLUTIO = {
  signal: { host: '0.peerjs.com', port: 443, path: '/', secure: true },
  stun: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'],
  chunk: 64 * 1024,
  maxText: 20000,
  version: '1.0.0'
};
