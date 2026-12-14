// Alat bersama pembuat bank soal: angka acak berbenih, format angka Indonesia, pecahan.
export function rngDari(benih) {
  let a = benih >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  r.pilih = (arr) => arr[Math.floor(r() * arr.length)];
  r.acak = (arr) => {
    const b = [...arr];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  r.ambil = (arr, n) => r.acak(arr).slice(0, n);
  return r;
}

export const fmt = (n) => {
  if (!Number.isFinite(n)) return String(n);
  const bulat = Math.round(n * 100) / 100;
  const [i, d] = Math.abs(bulat).toString().split('.');
  const ribuan = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (bulat < 0 ? '−' : '') + ribuan + (d ? ',' + d : '');
};
export const rp = (n) => (n < 0 ? '−' : '') + 'Rp' + fmt(Math.abs(n));
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const pecahan = (p, q) => {
  if (q < 0) { p = -p; q = -q; }
  const g = gcd(p, q);
  p /= g; q /= g;
  return q === 1 ? fmt(p) : `${p < 0 ? '−' : ''}${Math.abs(p)}/${q}`;
};
export const C = (n, k) => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
export const bulat = (x) => Math.abs(x - Math.round(x)) < 1e-9;

export const NAMA = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hana', 'Irfan', 'Joko', 'Kartika', 'Lina', 'Made', 'Nanda', 'Oki', 'Putri', 'Rina', 'Sari', 'Tono', 'Umar', 'Vina', 'Wahyu', 'Yusuf', 'Zahra', 'Bayu', 'Dimas', 'Laras', 'Nur', 'Rudi', 'Tari'];
