// Merakit, memeriksa, dan menulis satu paket harian.
// Pakai: node harian/bangun.mjs <nomor> <tanggal-terbit YYYY-MM-DD>
// Hasil: supabase/harian/harian-NNN.json dan .sql. Gagal (kode keluar 1) bila pemeriksaan menemukan masalah.
import { mkdirSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { idPaket, periksa, rakit, sql } from './lib.mjs';

const [nomorArg, tanggal] = process.argv.slice(2);
const nomor = Number(nomorArg);
if (!Number.isInteger(nomor) || nomor < 1 || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal ?? '')) {
  console.error('Pakai: node harian/bangun.mjs <nomor> <YYYY-MM-DD>');
  process.exit(2);
}
const nama = String(nomor).padStart(3, '0');
const sumber = new URL(`./paket/${nama}.mjs`, import.meta.url);
if (!existsSync(sumber)) { console.error(`Tidak ada harian/paket/${nama}.mjs`); process.exit(2); }
const paket = (await import(sumber)).default;
const pk = rakit(paket, tanggal);

// Soal paket harian lain dipakai untuk mencegah soal kembar.
const teksLain = [];
for (const f of readdirSync(new URL('./paket/', import.meta.url))) {
  const m = f.match(/^(\d{3})\.mjs$/);
  if (!m || m[1] === nama) continue;
  const lain = rakit((await import(new URL(`./paket/${f}`, import.meta.url))).default, null);
  for (const q of lain.soal) teksLain.push(q.teks + (q.deskripsi ?? ''));
}
const masalah = periksa(pk, { teksLain });
if (masalah.length) { console.error(`${pk.id}: ${masalah.length} masalah\n- ${masalah.join('\n- ')}`); process.exit(1); }

const keluar = new URL('../supabase/harian/', import.meta.url);
mkdirSync(keluar, { recursive: true });
writeFileSync(new URL(`${idPaket(nomor)}.json`, keluar), JSON.stringify(pk, null, 1) + '\n');
writeFileSync(new URL(`${idPaket(nomor)}.sql`, keluar), sql(pk));
const kunci = pk.soal.filter((q) => q.kunci).map((q) => q.kunci).join('');
console.log(`${pk.id} lolos pemeriksaan: ${pk.soal.length} soal, terbit ${tanggal}, cek fakta ${pk.lolos_cek ? 'lolos' : 'BELUM'}, kunci ${kunci}`);
