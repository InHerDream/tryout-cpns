// Memasukkan paket harian yang sudah dibangun ke Supabase lewat fungsi impor_paket_harian (service role).
// Pakai: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node harian/masukkan.mjs supabase/harian/harian-001.json
// Paket hanya masuk sebagai "belum terbit". Fungsi terbitkan_harian() yang menerbitkannya pada tanggalnya.
import { readFileSync } from 'node:fs';
import { periksa } from './lib.mjs';

const [berkas] = process.argv.slice(2);
const url = process.env.SUPABASE_URL;
const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!berkas || !url || !kunci) {
  console.error('Pakai: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node harian/masukkan.mjs <berkas.json>');
  process.exit(2);
}
const pk = JSON.parse(readFileSync(berkas, 'utf8'));
const masalah = periksa(pk);
if (masalah.length) { console.error(`Paket tidak lolos pemeriksaan:\n- ${masalah.join('\n- ')}`); process.exit(1); }
if (!pk.tanggal_terbit) { console.error('tanggal_terbit kosong. Bangun ulang dengan tanggal.'); process.exit(1); }

const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/impor_paket_harian`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', apikey: kunci, Authorization: `Bearer ${kunci}` },
  body: JSON.stringify({ p: pk }),
});
const isi = await res.json().catch(() => null);
if (!res.ok) { console.error(`Gagal (${res.status}): ${isi?.message ?? JSON.stringify(isi)}`); process.exit(1); }
console.log(`Masuk: ${JSON.stringify(isi)}`);
