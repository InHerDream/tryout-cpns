-- Tes SQL harga bundel, harga lanjutan, Intensif, dan paket harian.
-- Jalankan pada database lokal yang sudah memuat migrasi dan supabase/data/harga-paket.sql:
--   psql "$(npx supabase status -o json | node -pe 'JSON.parse(require("fs").readFileSync(0)).DB_URL')" -v ON_ERROR_STOP=1 -f supabase/tests/sql/harga_intensif.sql
-- Semua perubahan dibatalkan di akhir (rollback). Tes gagal = muncul ERROR dengan pesan "GAGAL: ...".
\set QUIET on
begin;

create function pg_temp.cek(kondisi boolean, pesan text) returns void language plpgsql as $$
begin if not coalesce(kondisi, false) then raise exception 'GAGAL: %', pesan; end if; end $$;
create function pg_temp.sebagai(u uuid) returns void language sql as $$
  select set_config('request.jwt.claim.sub', coalesce(u::text, ''), true), set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.harga(u uuid, p text) returns int language sql as $$ select harga from public.penawaran(u) where paket_id = p $$;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a@uji.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@uji.test'),
  ('00000000-0000-0000-0000-0000000000c3', 'c@uji.test'),
  ('00000000-0000-0000-0000-0000000000d4', 'd@uji.test');

-- 1. Harga dasar.
select pg_temp.cek(pg_temp.harga(null, 'paket-01') = 19000, 'satuan 19.000');
select pg_temp.cek(pg_temp.harga(null, 'bundel-01-08') = 89000, 'bundel 1-8 89.000');
select pg_temp.cek(pg_temp.harga(null, 'bundel-08-15') = 89000, 'bundel 8-15 89.000');
select pg_temp.cek(pg_temp.harga(null, 'intensif-3-bulan') = 129000, 'intensif 129.000');
select pg_temp.cek((select 'paket-08' = any (isi) from paket where id = 'bundel-01-08')
                   and (select 'paket-08' = any (isi) from paket where id = 'bundel-08-15'), 'paket 8 ada di kedua bundel');
select pg_temp.cek((select cardinality(isi) from paket where id = 'bundel-01-08') = 8 and (select cardinality(isi) from paket where id = 'bundel-08-15') = 8, '8 paket per bundel');

-- 2. Pengguna A membeli bundel 1-8 lewat transfer, admin konfirmasi -> bundel 8-15 jadi 79.000.
select pg_temp.sebagai('00000000-0000-0000-0000-0000000000a1');
select pg_temp.cek((public.buat_pembelian('bundel-01-08', 'transfer')).jumlah = 89000, 'tagihan bundel 1-8 = 89.000');
reset role;
select public.lunasi((select id from pembelian where user_id = '00000000-0000-0000-0000-0000000000a1' and paket_id = 'bundel-01-08'), 'transfer');
select pg_temp.cek((select count(*) from akses_paket where user_id = '00000000-0000-0000-0000-0000000000a1') = 9, 'bundel 1-8 membuka 8 paket + bundel');
select pg_temp.cek(pg_temp.harga('00000000-0000-0000-0000-0000000000a1', 'bundel-08-15') = 79000, 'pemilik 1-8: bundel 8-15 = 79.000');
select pg_temp.cek(pg_temp.harga('00000000-0000-0000-0000-0000000000a1', 'bundel-01-08') = 89000, 'harga bundel sendiri tidak berubah');
select pg_temp.sebagai('00000000-0000-0000-0000-0000000000a1');
select pg_temp.cek((public.harga_saya() -> 'bundel-08-15' ->> 'harga')::int = 79000, 'harga_saya menampilkan 79.000');
select pg_temp.cek(public.harga_saya() -> 'bundel-08-15' ->> 'produk_toko' = 'pastiasn.bundel08_15.lanjutan', 'produk toko lanjutan');
select pg_temp.cek((public.buat_pembelian('bundel-08-15', 'midtrans')).jumlah = 79000, 'tagihan bundel 8-15 untuk pemilik 1-8 = 79.000');
select pg_temp.cek(not (public.harga_saya() ? 'bundel-01-05'), 'bundel lama tidak ditawarkan');
do $$ begin perform public.buat_pembelian('bundel-01-05', 'transfer'); raise exception 'GAGAL: bundel lama masih bisa dibeli';
exception when sqlstate '22023' then null; end $$;
do $$ begin perform public.buat_pembelian('bundel-01-08', 'transfer'); raise exception 'GAGAL: bundel yang sudah dimiliki bisa dibeli lagi';
exception when sqlstate '23505' then null; end $$;
reset role;

-- 3. Pengguna B membeli bundel 8-15 lewat toko -> bundel 1-8 jadi 79.000; produk lanjutan sah untuk B.
select pg_temp.cek(public.catat_pembelian_toko('00000000-0000-0000-0000-0000000000b2', 'bundel-08-15', 'playstore', 'play-uji-1', '{}') = 'lunas', 'toko lunas');
select pg_temp.cek(pg_temp.harga('00000000-0000-0000-0000-0000000000b2', 'bundel-01-08') = 79000, 'pemilik 8-15: bundel 1-8 = 79.000');
select pg_temp.cek('pastiasn.bundel01_08.lanjutan' = any (public.produk_toko_sah('00000000-0000-0000-0000-0000000000b2', 'bundel-01-08')), 'produk lanjutan sah untuk B');
select pg_temp.cek(not ('pastiasn.bundel01_08.lanjutan' = any (public.produk_toko_sah('00000000-0000-0000-0000-0000000000c3', 'bundel-01-08'))), 'produk lanjutan tidak sah untuk C');
select pg_temp.cek(public.catat_pembelian_toko('00000000-0000-0000-0000-0000000000b2', 'bundel-01-08', 'playstore', 'play-uji-2', '{}') = 'lunas', 'toko lanjutan lunas');
select pg_temp.cek((select jumlah from pembelian where order_id = 'play-uji-2') = 79000, 'jumlah toko lanjutan dicatat 79.000');
select pg_temp.cek((select count(*) from akses_paket a join paket p on p.id = a.paket_id where a.user_id = '00000000-0000-0000-0000-0000000000b2' and p.jenis = 'reguler') = 15, 'kedua bundel = 15 paket');

-- 4. Pembeli satuan paket 8 tetap membayar 89.000 untuk bundel (syaratnya bundel, bukan satuan).
select public.catat_pembelian_toko('00000000-0000-0000-0000-0000000000d4', 'paket-08', 'appstore', 'ios-uji-1', '{}');
select pg_temp.cek(pg_temp.harga('00000000-0000-0000-0000-0000000000d4', 'bundel-08-15') = 89000, 'satuan paket 8 tidak memicu harga lanjutan');

-- 5. Intensif: C membeli, 15 paket terbuka, masa 3 bulan, paket harian hari ini ikut, beli lagi disambung.
insert into paket (id, judul, harga, terbit, dijual, jenis, tanggal_terbit, lolos_cek, durasi_detik)
values ('harian-kemarin', 'Harian kemarin', 0, true, false, 'harian', public.tanggal_wib(now()) - 1, true, 2700),
       ('harian-hari-ini', 'Harian hari ini', 0, false, false, 'harian', public.tanggal_wib(now()), true, 2700),
       ('harian-besok', 'Harian besok', 0, false, false, 'harian', public.tanggal_wib(now()) + 1, true, 2700),
       ('harian-belum-cek', 'Harian belum cek', 0, false, false, 'harian', public.tanggal_wib(now()) - 2, false, 2700);
insert into soal (paket_id, kode, urutan, subtes, teks, kunci) select id, 'TIU-01', 1, 'TIU', 'Soal uji', 'A' from paket where jenis = 'harian';
select pg_temp.cek((public.terbitkan_harian()) ->> 'status' = 'terbit', 'paket hari ini terbit');
select pg_temp.cek((public.terbitkan_harian(public.tanggal_wib(now()) + 1)) ->> 'status' = 'belum-waktunya', 'paket besok belum terbit');
select pg_temp.cek((public.terbitkan_harian(public.tanggal_wib(now()) - 2)) ->> 'status' = 'belum-lolos-cek', 'paket belum dicek tidak terbit');
select pg_temp.cek(not public.punya_akses('harian-hari-ini', '00000000-0000-0000-0000-0000000000c3'), 'harian bukan paket gratis');

select pg_temp.sebagai('00000000-0000-0000-0000-0000000000c3');
select pg_temp.cek((public.buat_pembelian('intensif-3-bulan', 'midtrans')).jumlah = 129000, 'tagihan intensif 129.000');
reset role;
select public.tandai_pembayaran_midtrans((select order_id from pembelian where user_id = '00000000-0000-0000-0000-0000000000c3'), 'settlement', 'accept', 129000, '{}');
select pg_temp.cek((select count(*) from akses_paket a join paket p on p.id = a.paket_id where a.user_id = '00000000-0000-0000-0000-0000000000c3' and p.jenis = 'reguler') = 15, 'intensif membuka 15 paket');
select pg_temp.cek((select count(*) from keanggotaan where user_id = '00000000-0000-0000-0000-0000000000c3') = 1, 'satu masa member');
select pg_temp.cek((select berakhir - mulai between interval '89 days' and interval '92 days' from keanggotaan where user_id = '00000000-0000-0000-0000-0000000000c3'), 'masa 3 bulan');
select pg_temp.cek(public.punya_akses('harian-hari-ini', '00000000-0000-0000-0000-0000000000c3'), 'paket harian hari bergabung ikut');
select pg_temp.cek(not public.punya_akses('harian-kemarin', '00000000-0000-0000-0000-0000000000c3'), 'paket sebelum bergabung tidak ikut');
-- notifikasi ganda tidak menambah masa
select public.tandai_pembayaran_midtrans((select order_id from pembelian where user_id = '00000000-0000-0000-0000-0000000000c3'), 'settlement', 'accept', 129000, '{}');
select pg_temp.cek((select count(*) from keanggotaan where user_id = '00000000-0000-0000-0000-0000000000c3') = 1, 'notifikasi ganda tidak menambah masa');
-- intensif tidak bisa dikerjakan langsung
-- beli lagi: disambung dari tanggal berakhir lama
select pg_temp.sebagai('00000000-0000-0000-0000-0000000000c3');
select pg_temp.cek(pg_temp.harga('00000000-0000-0000-0000-0000000000c3', 'intensif-3-bulan') = 129000, 'intensif boleh dibeli lagi');
select public.buat_pembelian('intensif-3-bulan', 'transfer');
do $$ begin perform public.buat_pembelian('bundel-01-08', 'transfer'); raise exception 'GAGAL: pemilik intensif masih bisa membeli bundel';
exception when sqlstate '23505' then null; end $$;
reset role;
select public.lunasi((select id from pembelian where user_id = '00000000-0000-0000-0000-0000000000c3' and metode = 'transfer'), 'transfer');
select pg_temp.cek((select count(*) from keanggotaan where user_id = '00000000-0000-0000-0000-0000000000c3') = 2, 'beli lagi menambah masa');
select pg_temp.cek((select max(mulai) from keanggotaan where user_id = '00000000-0000-0000-0000-0000000000c3') =
                   (select min(berakhir) from keanggotaan where user_id = '00000000-0000-0000-0000-0000000000c3'), 'masa baru disambung dari berakhir lama');

-- 6. Setelah masa habis: paket lama tetap milik, paket baru tidak.
update keanggotaan set mulai = now() - interval '100 days', berakhir = now() - interval '10 days' where user_id = '00000000-0000-0000-0000-0000000000c3';
update paket set terbit = false where id = 'harian-besok';
update paket set tanggal_terbit = public.tanggal_wib(now()) - 3 where id = 'harian-belum-cek';
update paket set lolos_cek = true, tanggal_terbit = public.tanggal_wib(now()) - 3 where id = 'harian-belum-cek';
select public.terbitkan_harian(public.tanggal_wib(now()) - 3);
select pg_temp.cek(public.punya_akses('harian-hari-ini', '00000000-0000-0000-0000-0000000000c3'), 'paket harian lama tetap milik setelah masa habis');
select pg_temp.cek(not public.punya_akses('harian-belum-cek', '00000000-0000-0000-0000-0000000000c3'), 'paket yang terbit setelah masa habis tidak diberikan');

-- 7. Paket intensif dan bundel tidak bisa dikerjakan langsung.
select pg_temp.sebagai('00000000-0000-0000-0000-0000000000c3');
do $$ begin perform public.mulai_percobaan('intensif-3-bulan'); raise exception 'GAGAL: intensif bisa dikerjakan langsung';
exception when sqlstate '22023' then null; end $$;
reset role;

-- 8. Impor paket harian: harus 50 soal; paket terbit tidak bisa diganti.
do $$ begin perform public.impor_paket_harian('{"id":"harian-x","judul":"X","tanggal_terbit":"2030-01-01","soal":[]}'); raise exception 'GAGAL: impor tanpa 50 soal diterima';
exception when sqlstate '22023' then null; end $$;

select 'SEMUA TES HARGA DAN INTENSIF LULUS' as hasil;
rollback;
