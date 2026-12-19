// Memecah paket harian yang sudah dibangun menjadi beberapa perintah SQL kecil, untuk dimasukkan
// lewat alat yang membatasi panjang satu perintah (misalnya execute_sql Supabase MCP, peran postgres).
// Pakai: node harian/potong.mjs supabase/harian/harian-NNN.json
// Hasil: supabase/harian/kirim/harian-NNN/00-siapkan.sql, 01.sql ... NN.sql, 99-impor.sql.
// Jalankan berurutan. 99-impor.sql mencocokkan md5 gabungan, memanggil impor_paket_harian, lalu
// menghapus tabel sementara. Bila md5 tidak cocok, impor batal dan tidak ada yang berubah.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { periksa } from './lib.mjs';

const [berkas] = process.argv.slice(2);
if (!berkas) { console.error('Pakai: node harian/potong.mjs supabase/harian/harian-NNN.json'); process.exit(2); }
const teks = readFileSync(berkas, 'utf8').trim();
const pk = JSON.parse(teks);
const masalah = periksa(pk);
if (masalah.length) { console.error(`Paket tidak lolos pemeriksaan:\n- ${masalah.join('\n- ')}`); process.exit(1); }
if (!pk.tanggal_terbit) { console.error('tanggal_terbit kosong. Bangun ulang dengan tanggal.'); process.exit(1); }

const TAG = '$isi_harian$';
if (teks.includes(TAG)) { console.error(`Isi paket memuat ${TAG}; tidak bisa dipotong.`); process.exit(1); }
const UKURAN = 15000; // karakter per potongan
const kode = Array.from(teks); // potong per karakter, bukan per unit UTF-16
const bagian = [];
for (let i = 0; i < kode.length; i += UKURAN) bagian.push(kode.slice(i, i + UKURAN).join(''));
const md5 = (s) => createHash('md5').update(s, 'utf8').digest('hex');

const tabel = 'sementara.impor_harian';
const keluar = new URL(`../supabase/harian/kirim/${pk.id}/`, import.meta.url);
rmSync(keluar, { recursive: true, force: true });
mkdirSync(keluar, { recursive: true });
writeFileSync(new URL('00-siapkan.sql', keluar), `create schema if not exists sementara;
revoke all on schema sementara from public, anon, authenticated;
drop table if exists ${tabel};
create table ${tabel} (bagian int primary key, isi text not null);
`);
bagian.forEach((b, i) => {
  const n = String(i + 1).padStart(2, '0');
  writeFileSync(new URL(`${n}.sql`, keluar), `insert into ${tabel} values (${i + 1}, ${TAG}${b}${TAG});
select bagian, md5(isi) = '${md5(b)}' as cocok from ${tabel} where bagian = ${i + 1};
`);
});
writeFileSync(new URL('99-impor.sql', keluar), `do $impor$
declare
  v text := (select string_agg(isi, '' order by bagian) from ${tabel});
begin
  if (select count(*) from ${tabel}) <> ${bagian.length} or md5(v) <> '${md5(teks)}' then
    raise exception 'Potongan ${pk.id} tidak lengkap atau tidak cocok. Ulangi potongan yang cocok = false.';
  end if;
  perform public.impor_paket_harian(v::jsonb);
end $impor$;
drop table ${tabel};
drop schema sementara;
select id, tanggal_terbit, lolos_cek, terbit, (select count(*) from public.soal s where s.paket_id = p.id) as soal
from public.paket p where id = '${pk.id}';
`);
console.log(`${pk.id}: ${bagian.length} potongan di supabase/harian/kirim/${pk.id}/ (md5 ${md5(teks)})`);
