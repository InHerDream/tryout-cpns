// Menghitung ulang jawaban soal numerik dan penalaran analitis paket harian 001 dan membandingkannya dengan kunci tulis (o[0]).
// Pakai: node harian/cek/001.mjs
import tiu from '../paket/001-tiu.mjs';

const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
const ribuan = (n) => Math.round(n).toLocaleString('id-ID');
const jam = (menit) => { const m = Math.round(menit); return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
const sederhana = (xs) => { const g = (a, b) => (b ? g(b, a % b) : a); const d = xs.reduce(g); return xs.map((x) => x / d).join(' : '); };

const hitung = {
  'Sebuah kantor membeli 40 kursi': () => { const d = 40 * 450000 * 0.85; return rp(d > 15e6 ? d - 500000 : d); },
  'Tim A dapat memverifikasi': () => { const sisa = 1 - 4 * (1 / 12 + 1 / 18); return `${Math.round((4 + sisa * 18) * 1000) / 1000} hari`; },
  'Jumlah pelamar sebuah formasi': () => ribuan(1800 / (1.25 * 0.8)),
  'Anggaran Rp84 juta': () => { const s = [3, 4, 5].map((p) => p * 7); const pindah = s[2] / 7; return sederhana([s[0] + pindah, s[1], s[2] - pindah]); },
  'Bilangan berikutnya dari deret 2, 3, 7, 16, 32': () => String(32 + 5 ** 2),
  'Dua bilangan berikutnya dari deret 4, 12': () => `${72 - 3} dan ${(72 - 3) * 3}`,
  'x adalah 35% dari 260': () => { const x = 0.35 * 260, y = 2.6 * 35 - 0.005 * 200; return x > y ? 'x > y' : x < y ? 'x < y' : 'x = y'; },
  'Mobil dinas berangkat pukul 07.15': () => jam(7 * 60 + 15 + (60 / 80) * 60 + (90 / 60) * 60 + 15),
};

let gagal = 0, dicek = 0;
for (const q of tiu.filter((x) => x.a === 'Numerik')) {
  const [awal, f] = Object.entries(hitung).find(([k]) => q.t.startsWith(k)) ?? [];
  if (!f) { console.log(`TIDAK DICEK: ${q.t.slice(0, 50)}`); gagal++; continue; }
  dicek++;
  const h = f();
  if (h !== q.o[0]) { console.log(`SALAH: ${awal}: dihitung ${h}, tertulis ${q.o[0]}`); gagal++; }
  if (q.o.slice(1).includes(h)) { console.log(`GANDA: ${awal}: jawaban juga muncul sebagai pengecoh`); gagal++; }
}

// Penalaran analitis: semua susunan jadwal dicari lengkap, lalu jawaban dicek.
function* permutasi(xs) { if (xs.length <= 1) { yield xs; return; } for (let i = 0; i < xs.length; i++) for (const p of permutasi([...xs.slice(0, i), ...xs.slice(i + 1)])) yield [xs[i], ...p]; }
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const susunan = [];
for (const p of permutasi([0, 1, 2, 3, 4, 5])) {
  const [Putri, Qori, Rudi, Sinta, Tono, Umar] = p;
  if (Rudi < Sinta && Tono === Putri + 2 && [2, 3].includes(Umar) && ![0, 5].includes(Qori) && Math.abs(Sinta - Umar) !== 1) susunan.push({ Putri, Qori, Rudi, Sinta, Tono, Umar });
}
const analitis = tiu.filter((x) => x.s === 'Penalaran analitis');
{
  dicek++;
  const kamis = susunan.filter((d) => d.Putri === 1).map((d) => Object.keys(d).find((k) => d[k] === 3));
  if (new Set(kamis).size !== 1 || kamis[0] !== analitis[0].o[0]) { console.log(`SALAH analitis 1: ${kamis}`); gagal++; }
  dicek++;
  const pernyataan = {
    'Sinta tampil pada hari Jumat atau Sabtu.': (d) => [4, 5].includes(d.Sinta),
    'Sinta tampil pada hari Sabtu.': (d) => d.Sinta === 5,
    'Putri tampil pada hari Senin.': (d) => d.Putri === 0,
    'Qori tampil lebih awal daripada Tono.': (d) => d.Qori < d.Tono,
    'Umar tampil pada hari Kamis.': (d) => d.Umar === 3,
  };
  const pasti = analitis[1].o.filter((o) => susunan.every(pernyataan[o]));
  if (pasti.length !== 1 || pasti[0] !== analitis[1].o[0]) { console.log(`SALAH analitis 2: pasti benar = ${pasti}`); gagal++; }
}
console.log(gagal ? `${gagal} masalah` : `${dicek} soal numerik dan analitis cocok dengan hitungan ulang`);
process.exit(gagal ? 1 : 0);
