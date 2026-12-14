// Membuat supabase/seed.sql dari bank soal prototipe (paket 01, gratis).
// Jalankan: node supabase/skrip/buat-seed.mjs
import { writeFileSync } from 'node:fs';
import { PAKET } from '../../prototipe/data/paket-01.js';

const lit = (v) => `'${JSON.stringify(v).replaceAll("'", "''")}'::jsonb`;
const soal = PAKET.soal.map((q, i) => ({
  kode: q.id, urutan: i + 1, subtes: q.subtes, aspek: q.aspek ?? '', subaspek: q.subaspek ?? null, dilema: q.dilema ?? null,
  teks: q.teks, deskripsi: q.deskripsi ?? null, gambar: q.gambar ?? null, target_detik: q.targetDetik ?? null,
  kunci: q.subtes === 'TKP' ? null : q.kunci, pembahasan: q.pembahasan ?? {},
  opsi: q.opsi.map((o) => ({ huruf: o.huruf, teks: o.teks, gambar: o.gambar ?? null, skor: o.skor ?? null, jebakan: o.jebakan ?? null, alasan: o.alasan ?? null })),
}));

const sql = `-- Dibuat otomatis oleh supabase/skrip/buat-seed.mjs. Jangan diubah manual.
insert into public.paket (id, judul, deskripsi, catatan, durasi_detik, harga, terbit, urutan)
values ('paket-01', ${JSON.stringify(PAKET.judul).replace(/^"|"$/g, "'")}, 'Paket gratis: 8 TWK, 10 TIU, 8 TKP dengan pembahasan dan diagnosis.',
        ${`'${PAKET.catatan.replaceAll("'", "''")}'`}, ${PAKET.durasiDetik}, 0, true, 1)
on conflict (id) do nothing;

with data as (select ${lit(soal)} as j),
baris as (select x.* from data, jsonb_to_recordset(data.j) as x(
  kode text, urutan int, subtes text, aspek text, subaspek text, dilema text, teks text, deskripsi text,
  gambar jsonb, target_detik int, kunci text, pembahasan jsonb, opsi jsonb)),
s as (
  insert into public.soal (paket_id, kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan)
  select 'paket-01', kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan from baris
  returning id, kode)
insert into public.opsi (soal_id, huruf, teks, gambar, skor, jebakan, alasan)
select s.id, o.huruf, o.teks, o.gambar, o.skor, o.jebakan, o.alasan
from s join baris b on b.kode = s.kode,
  jsonb_to_recordset(b.opsi) as o(huruf text, teks text, gambar jsonb, skor int, jebakan text, alasan text);
`;
writeFileSync(new URL('../seed.sql', import.meta.url), sql);
console.log(`seed.sql: ${soal.length} soal`);
