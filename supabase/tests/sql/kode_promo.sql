-- Tes SQL kode promo sekali pakai (tukar_kode_promo).
-- Jalankan pada database lokal yang sudah memuat migrasi dan data paket:
--   psql "$DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/kode_promo.sql
-- Semua perubahan dibatalkan di akhir (rollback). Tes gagal = muncul ERROR dengan pesan "GAGAL: ...".
\set QUIET on
begin;

create function pg_temp.cek(kondisi boolean, pesan text) returns void language plpgsql as $$
begin if not coalesce(kondisi, false) then raise exception 'GAGAL: %', pesan; end if; end $$;
create function pg_temp.sebagai(u uuid) returns void language sql as $$
  select set_config('request.jwt.claim.sub', coalesce(u::text, ''), true), set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.tukar(u uuid, k text) returns text language plpgsql as $$
declare r jsonb;
begin
  perform pg_temp.sebagai(u);
  set local role authenticated;
  r := public.tukar_kode_promo(k);
  reset role;
  return r ->> 'status';
end $$;
grant execute on function pg_temp.sebagai(uuid) to authenticated;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a@uji.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@uji.test'),
  ('00000000-0000-0000-0000-0000000000c3', 'c@uji.test'),
  ('00000000-0000-0000-0000-0000000000d4', 'd@uji.test');

insert into public.kode_promo (kode, paket_id, kampanye) values
  ('PASTIAAAA2345', 'bundel-01-05', 'uji'), ('PASTIBBBB6789', 'bundel-01-05', 'uji'),
  ('PASTICCCCABCD', 'bundel-01-05', 'uji');
insert into public.kode_promo (kode, paket_id, kampanye, berlaku_sampai) values
  ('PASTIDDDDLAMA', 'bundel-01-05', 'uji', now() - interval '1 day');

-- 1. Klien tidak bisa membaca atau menulis tabel kode.
set local role authenticated;
do $$ begin perform 1 from public.kode_promo; raise exception 'GAGAL: kode_promo bisa dibaca klien';
exception when insufficient_privilege then null; end $$;
do $$ begin insert into public.kode_promo (kode, paket_id) values ('PASTIHACK123', 'bundel-01-05'); raise exception 'GAGAL: klien bisa menambah kode';
exception when insufficient_privilege then null; end $$;
reset role;
set local role anon;
do $$ begin perform public.tukar_kode_promo('PASTIAAAA2345'); raise exception 'GAGAL: tamu bisa memanggil fungsi';
exception when insufficient_privilege then null; end $$;
reset role;

-- 2. Belum masuk -> ditolak.
select pg_temp.sebagai(null);
do $$ begin perform public.tukar_kode_promo('PASTIAAAA2345'); raise exception 'GAGAL: tanpa login bisa menukar';
exception when sqlstate '28000' then null; end $$;

-- 3. A menukar (huruf kecil, spasi, tanda hubung tetap diterima) -> bundel + 5 paket terbuka.
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000a1', ' pasti-aaaa-2345 ') = 'berhasil', 'A berhasil menukar');
select pg_temp.cek((select count(*) from akses_paket where user_id = '00000000-0000-0000-0000-0000000000a1') = 6, 'bundel 1-5 membuka 5 paket + bundel');
select pg_temp.cek((select array_agg(paket_id order by paket_id) from akses_paket
                    where user_id = '00000000-0000-0000-0000-0000000000a1' and paket_id like 'paket-%')
                   = array['paket-01','paket-02','paket-03','paket-04','paket-05'], 'paket yang terbuka = 1 sampai 5');
select pg_temp.cek(public.punya_akses('paket-03', '00000000-0000-0000-0000-0000000000a1'), 'A bisa membuka paket 3');
select pg_temp.cek(not public.punya_akses('paket-06', '00000000-0000-0000-0000-0000000000a1'), 'A tidak mendapat paket 6');
select pg_temp.cek((select dipakai_oleh from kode_promo where kode = 'PASTIAAAA2345') = '00000000-0000-0000-0000-0000000000a1', 'kode tercatat dipakai A');

-- 4. Kode yang sama tidak bisa dipakai pengguna lain, dan A menukar ulang tidak menghanguskan apa pun.
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000b2', 'PASTIAAAA2345') = 'sudah_dipakai', 'B ditolak: sudah dipakai');
select pg_temp.cek((select count(*) from akses_paket where user_id = '00000000-0000-0000-0000-0000000000b2') = 0, 'B tidak mendapat akses');
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000a1', 'PASTIAAAA2345') = 'sudah_punya', 'A menukar ulang kode sendiri');

-- 5. A sudah punya bundel -> kode kedua tidak hangus.
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000a1', 'PASTIBBBB6789') = 'sudah_punya', 'A sudah punya');
select pg_temp.cek((select dipakai_pada is null from kode_promo where kode = 'PASTIBBBB6789'), 'kode kedua tetap utuh');

-- 6. Pemilik Bundel 1-8 (semua isi sudah ada) juga tidak menghanguskan kode.
select public.catat_pembelian_toko('00000000-0000-0000-0000-0000000000c3', 'bundel-01-08', 'playstore', 'play-promo-1', '{}');
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000c3', 'PASTIBBBB6789') = 'sudah_punya', 'pemilik 1-8 sudah punya isi');
select pg_temp.cek((select dipakai_pada is null from kode_promo where kode = 'PASTIBBBB6789'), 'kode tetap utuh untuk pemilik 1-8');

-- 7. Kode tidak dikenal dan kedaluwarsa.
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000b2', 'PASTIXXXXXXXX') = 'tidak_valid', 'kode tidak dikenal');
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000b2', 'PASTIDDDDLAMA') = 'kedaluwarsa', 'kode kedaluwarsa');

-- 8. Kode 7 karakter tidak ditambah awalan PASTI.
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000b2', 'CCC-ABCD') = 'tidak_valid', 'kode pendek ditolak');

-- 9. Batas percobaan gagal: 10 per jam. B sudah 4 gagal (langkah 4, 7, 8), tambah 6 lalu terkunci.
select pg_temp.cek((select count(*) from percobaan_promo where user_id = '00000000-0000-0000-0000-0000000000b2' and not berhasil) = 4, 'percobaan gagal B tercatat');
select pg_temp.tukar('00000000-0000-0000-0000-0000000000b2', 'SALAH' || g) from generate_series(1, 6) g;
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000b2', 'PASTICCCCABCD') = 'terlalu_banyak', 'B terkunci setelah 10 gagal');
select pg_temp.cek((select dipakai_pada is null from kode_promo where kode = 'PASTICCCCABCD'), 'kode tidak hangus saat terkunci');
update percobaan_promo set dibuat = now() - interval '2 hours' where user_id = '00000000-0000-0000-0000-0000000000b2';
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000b2', 'cccc abcd') = 'berhasil', 'B bisa lagi setelah 1 jam, tanpa awalan PASTI');

-- 10. Hapus akun: kode tetap hangus.
delete from auth.users where id = '00000000-0000-0000-0000-0000000000a1';
select pg_temp.cek((select dipakai_pada is not null and dipakai_oleh is null from kode_promo where kode = 'PASTIAAAA2345'), 'kode tetap hangus setelah akun dihapus');
select pg_temp.cek(pg_temp.tukar('00000000-0000-0000-0000-0000000000d4', 'PASTIAAAA2345') = 'sudah_dipakai', 'kode akun terhapus tidak bisa dipakai lagi');

\echo 'Semua tes kode promo lulus.'
rollback;
