# SyncLutio

Kirim file antar HP, laptop, dan iceboard lewat QR atau kode ruang. Peer-to-peer (WebRTC), terenkripsi, tanpa akun, tanpa upload ke server. PWA, tanpa build step.

## Deploy ke GitHub Pages
1. Buat repo `SyncLutio`, upload **isi** folder ini (bukan folder pembungkusnya) ke branch `main`.
2. Settings > Pages > Source: `Deploy from a branch` > `main` / `/ (root)`.
3. Buka https://engyourbae.github.io/SyncLutio/

Wajib HTTPS (otomatis di GitHub Pages) agar kamera QR, PWA, dan service worker jalan.

## Cara pakai
- Perangkat pertama: **Buat ruang** -> muncul kode 6 karakter + QR.
- Perangkat lain: scan QR dengan kamera HP (atau tombol Scan QR), atau ketik kode (iceboard). Host menekan **Izinkan**.
- Tarik file / pilih file / tempel / kirim teks. Penerima bisa preview dan unduh; "Unduh semua" membuat ZIP.

## Catatan teknis
- Signaling memakai broker PeerJS publik (`0.peerjs.com`), hanya untuk jabat tangan koneksi. Isi file tidak lewat sana.
- Ingin broker sendiri? Ubah `signal` di `js/config.js` dan `connect-src` pada meta CSP di `index.html`.
- Tanpa TURN: jika WiFi memakai AP isolation, sambungan langsung bisa gagal. Mode lokal ketat (Pengaturan) menonaktifkan STUN.
- Menu Bagikan (Android, setelah PWA dipasang) langsung menerima file ke SyncLutio.
- Saat mengubah file, naikkan `V` di `sw.js` supaya cache pengguna ikut diperbarui.
