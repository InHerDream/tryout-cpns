// Penggambar SVG untuk soal TIU figural. Semua garis memakai currentColor,
// "putih" diisi warna latar, sehingga gambar terbaca di tema terang maupun gelap.

const HITAM = 'fill:currentColor';
const PUTIH = 'fill:var(--bg,#fff)';
const isi = (warna) => (warna === 'hitam' ? HITAM : PUTIH);
const kontras = (warna) => (warna === 'hitam' ? PUTIH : HITAM);
const r1 = (n) => Math.round(n * 10) / 10;

function poligon(cx, cy, r, sisi, sudutAwal) {
  const a0 = sudutAwal ?? (sisi === 4 ? -135 : -90);
  return Array.from({ length: sisi }, (_, k) => {
    const a = ((a0 + (k * 360) / sisi) * Math.PI) / 180;
    return `${r1(cx + r * Math.cos(a))},${r1(cy + r * Math.sin(a))}`;
  }).join(' ');
}

function bentukKecil(bentuk, x, y, s, warna) {
  const gaya = `${isi(warna)};stroke:currentColor;stroke-width:2`;
  if (bentuk === 'lingkaran') return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${s}" style="${gaya}"/>`;
  if (bentuk === 'persegi') return `<rect x="${r1(x - s)}" y="${r1(y - s)}" width="${2 * s}" height="${2 * s}" style="${gaya}"/>`;
  return `<polygon points="${poligon(x, y + s * 0.25, s * 1.25, 3)}" style="${gaya}"/>`;
}

const bingkai = (isiSvg, label) =>
  `<svg viewBox="0 0 100 100" class="fig" role="img" aria-label="${label ?? ''}">${isiSvg}</svg>`;

// ---- Serial: persegi 4 kuadran, lingkaran, segitiga, panah di tengah ----
const KUADRAN = { KiA: [27, 27], KaA: [73, 27], KaB: [73, 73], KiB: [27, 73] };

export function selSerial(c) {
  const [lx, ly] = KUADRAN[c.lingkaran];
  const [sx, sy] = KUADRAN[c.segitiga];
  const panah = `<g transform="rotate(${c.panah} 50 50)" style="stroke:currentColor;stroke-width:3;stroke-linecap:round;fill:none">
    <line x1="50" y1="61" x2="50" y2="39"/><polyline points="44,45 50,39 56,45"/></g>`;
  return `<rect x="4" y="4" width="92" height="92" rx="2" style="fill:none;stroke:currentColor;stroke-width:2.5"/>
    <path d="M50 4V38M50 62V96M4 50H38M62 50H96" style="stroke:currentColor;stroke-width:1;stroke-dasharray:3 3;opacity:.55"/>
    <circle cx="${lx}" cy="${ly}" r="11" style="fill:none;stroke:currentColor;stroke-width:3"/>
    <polygon points="${poligon(sx, sy + 3, 14, 3)}" style="${isi(c.warna)};stroke:currentColor;stroke-width:2.5;stroke-linejoin:round"/>
    ${panah}`;
}

// ---- Analogi: bangun luar bersisi n, isi kecil, garis ----
const GARIS = {
  'diag-turun': 'M22 22L78 78', 'diag-naik': 'M78 22L22 78', horizontal: 'M14 50H86', vertikal: 'M50 14V86',
};

export function selAnalogi(c) {
  const luar = `<polygon points="${poligon(50, c.sisi === 3 ? 56 : 52, c.sisi === 4 ? 56 : 46, c.sisi)}" style="fill:none;stroke:currentColor;stroke-width:3;stroke-linejoin:round"/>`;
  const garis = `<path d="${GARIS[c.garis]}" style="stroke:currentColor;stroke-width:2.5"/>`;
  const n = c.jumlah;
  const isiKecil = Array.from({ length: n }, (_, k) => {
    if (n === 1) return bentukKecil(c.bentuk, 50, 54, 7, c.warna);
    const a = ((-90 + (k * 360) / n + (n === 2 ? 0 : 0)) * Math.PI) / 180;
    const rr = n === 2 ? 13 : 16;
    return bentukKecil(c.bentuk, 50 + rr * Math.cos(n === 2 ? (k ? 0 : Math.PI) : a), 54 + rr * Math.sin(n === 2 ? 0 : a), 6.5, c.warna);
  }).join('');
  return luar + garis + isiKecil;
}

// ---- Matriks: bangun dengan titik di dalamnya ----
function titik(n, cx, cy, warna) {
  const per = n <= 3 ? n : Math.ceil(n / 2);
  const baris = n <= 3 ? [n] : [per, n - per];
  const jarak = 11;
  return baris.map((m, b) => Array.from({ length: m }, (_, k) =>
    `<circle cx="${r1(cx + (k - (m - 1) / 2) * jarak)}" cy="${r1(cy + (b - (baris.length - 1) / 2) * jarak)}" r="3.8" style="${kontras(warna)}"/>`).join('')).join('');
}

export function selMatriks(c) {
  const gaya = `${isi(c.warna)};stroke:currentColor;stroke-width:3;stroke-linejoin:round`;
  let bangun;
  let cy = 50;
  if (c.bentuk === 'lingkaran') bangun = `<circle cx="50" cy="50" r="38" style="${gaya}"/>`;
  else if (c.bentuk === 'persegi') bangun = `<rect x="14" y="14" width="72" height="72" style="${gaya}"/>`;
  else { bangun = `<polygon points="${poligon(50, 60, 44, 3)}" style="${gaya}"/>`; cy = 66; }
  return bangun + titik(c.titik, 50, cy, c.warna);
}

const SEL = { serial: selSerial, analogi: selAnalogi, matriks: selMatriks };

export function gambarSel(jenis, c, label) {
  return bingkai(SEL[jenis](c), label);
}

const kotakTanya = () => bingkai('<rect x="4" y="4" width="92" height="92" rx="2" style="fill:none;stroke:currentColor;stroke-width:2.5;stroke-dasharray:6 5"/><text x="50" y="64" text-anchor="middle" style="font:700 40px sans-serif;fill:currentColor">?</text>', 'Gambar yang dicari');

// Gambar utama soal: urutan sel dengan label, atau matriks 3x3.
export function gambarSoal(g) {
  if (g.jenis === 'matriks') {
    const sel = g.sel.map((c, i) => (c ? gambarSel('matriks', c, `Baris ${Math.floor(i / 3) + 1} kolom ${(i % 3) + 1}`) : kotakTanya()));
    return `<div class="fig-matriks">${sel.map((s) => `<div class="fig-sel">${s}</div>`).join('')}</div>`;
  }
  const potong = g.urutan.map((u) => {
    if (u.pemisah) return `<div class="fig-pemisah">${u.pemisah}</div>`;
    const svg = u.sel ? gambarSel(g.jenis, u.sel, u.label) : kotakTanya();
    return `<figure class="fig-item">${svg}<figcaption>${u.label}</figcaption></figure>`;
  });
  return `<div class="fig-baris">${potong.join('')}</div>`;
}
