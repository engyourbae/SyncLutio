/* QR: pembuat (SVG, satu path) dan pemindai kamera (BarcodeDetector -> fallback jsQR). */
const NS = 'http://www.w3.org/2000/svg';

export function makeQR(text, { size = 220, fg = '#101216', margin = 2 } = {}) {
  const qr = window.qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (!qr.isDark(y, x)) { x++; continue; }
      let w = 1;
      while (x + w < n && qr.isDark(y, x + w)) w++;
      d += `M${x + margin} ${y + margin}h${w}v1h-${w}z`;
      x += w;
    }
  }
  const dim = n + margin * 2;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${dim} ${dim}`);
  svg.setAttribute('width', size); svg.setAttribute('height', size);
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Kode QR untuk bergabung ke ruang');
  svg.setAttribute('shape-rendering', 'crispEdges');
  const bg = document.createElementNS(NS, 'rect');
  bg.setAttribute('width', dim); bg.setAttribute('height', dim); bg.setAttribute('fill', '#fff');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', d); p.setAttribute('fill', fg);
  svg.append(bg, p);
  return svg;
}

/** Ambil kode ruang dari hasil scan: URL ...#join=ABC123 atau kode polos. */
export function codeFromScan(text) {
  const m = /join=([A-Z0-9]{6})/i.exec(text) || /^([A-Z0-9]{6})$/i.exec(String(text).trim());
  return m ? m[1].toUpperCase() : null;
}

export class Scanner {
  constructor(video, onCode) {
    this.video = video; this.onCode = onCode; this.stream = null; this.on = false;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    this.det = 'BarcodeDetector' in window ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;
  }

  async start() {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('nocam');
    this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false });
    this.video.srcObject = this.stream;
    this.video.setAttribute('playsinline', '');
    await this.video.play();
    this.on = true;
    this._loop();
  }

  async _loop() {
    let last = 0;
    const step = async t => {
      if (!this.on) return;
      if (t - last > 140 && this.video.readyState >= 2) {
        last = t;
        try {
          let text = null;
          if (this.det) {
            const r = await this.det.detect(this.video);
            text = r[0]?.rawValue || null;
          } else {
            const w = this.video.videoWidth, h = this.video.videoHeight;
            const s = Math.min(1, 640 / Math.max(w, h));
            this.canvas.width = Math.round(w * s); this.canvas.height = Math.round(h * s);
            this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
            const img = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            text = window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })?.data || null;
          }
          const code = text && codeFromScan(text);
          if (code) { this.stop(); this.onCode(code); return; }
        } catch { /* frame gagal, lanjut */ }
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  stop() {
    this.on = false;
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = null;
    this.video.srcObject = null;
  }
}
