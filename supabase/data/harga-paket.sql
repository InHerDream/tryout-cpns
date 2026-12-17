-- Harga (berlaku setelah migrasi 20261218000100_bundel_baru_dan_intensif):
-- - Paket pengenalan gratis.
-- - Paket 01–15: Rp19.000 per paket.
-- - Bundel Paket 1–8 dan Bundel Paket 8–15: Rp89.000. Paket 8 ada di keduanya, jadi pemilik
--   salah satu bundel membayar Rp79.000 untuk bundel lainnya (tabel harga_khusus).
-- - Intensif 3 bulan: Rp129.000, berisi 15 paket + paket HOTS harian selama masa member.
-- - Bundel 5 paket lama tidak dijual lagi, tetapi tetap terbit agar pemilik dan transfer yang masih
--   menunggu tetap bisa membukanya.
-- Aman dijalankan ulang.
update public.paket set harga = 19000, terbit = true, jenis = 'reguler',
  produk_toko = 'pastiasn.paket' || substr(id, 7, 2), urutan = substr(id, 7, 2)::int, diubah = now()
  where id ~ '^paket-(0[1-9]|1[0-5])$';

update public.paket set dijual = false, jenis = 'bundel', diubah = now()
  where id in ('bundel-01-05', 'bundel-06-10', 'bundel-11-15');

insert into public.paket (id, judul, deskripsi, durasi_detik, harga, terbit, dijual, urutan, produk_toko, jenis, isi, masa_bulan) values
  ('bundel-01-08', 'Bundel Paket 1–8',
   'Delapan paket tryout lengkap (Paket 1 sampai 8), masing-masing 110 soal dengan pembahasan dan diagnosis. Pemilik Bundel Paket 8–15 cukup membayar Rp79.000.',
   6000, 89000, true, true, 101, 'pastiasn.bundel01_08', 'bundel',
   array['paket-01','paket-02','paket-03','paket-04','paket-05','paket-06','paket-07','paket-08'], null),
  ('bundel-08-15', 'Bundel Paket 8–15',
   'Delapan paket tryout lengkap (Paket 8 sampai 15), masing-masing 110 soal dengan pembahasan dan diagnosis. Pemilik Bundel Paket 1–8 cukup membayar Rp79.000.',
   6000, 89000, true, true, 102, 'pastiasn.bundel08_15', 'bundel',
   array['paket-08','paket-09','paket-10','paket-11','paket-12','paket-13','paket-14','paket-15'], null),
  ('intensif-3-bulan', 'Intensif 3 Bulan',
   'Semua 15 paket tryout terbuka selamanya, ditambah 1 paket soal HOTS SKD baru (50 soal) setiap hari selama 3 bulan. Paket harian yang terbit selama masa member tetap milikmu setelah masa habis.',
   6000, 129000, true, true, 100, 'pastiasn.intensif3bulan', 'intensif',
   array['paket-01','paket-02','paket-03','paket-04','paket-05','paket-06','paket-07','paket-08',
         'paket-09','paket-10','paket-11','paket-12','paket-13','paket-14','paket-15'], 3)
on conflict (id) do update set judul = excluded.judul, deskripsi = excluded.deskripsi, harga = excluded.harga,
  terbit = true, dijual = true, urutan = excluded.urutan, produk_toko = excluded.produk_toko,
  jenis = excluded.jenis, isi = excluded.isi, masa_bulan = excluded.masa_bulan, diubah = now();

insert into public.harga_khusus (paket_id, syarat_paket_id, harga, produk_toko) values
  ('bundel-08-15', 'bundel-01-08', 79000, 'pastiasn.bundel08_15.lanjutan'),
  ('bundel-01-08', 'bundel-08-15', 79000, 'pastiasn.bundel01_08.lanjutan')
on conflict (paket_id, syarat_paket_id) do update set harga = excluded.harga, produk_toko = excluded.produk_toko;
