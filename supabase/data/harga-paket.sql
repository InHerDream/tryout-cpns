-- Harga: paket pengenalan gratis, Paket 01-15 Rp19.750 per paket, bundel 5 paket Rp87.250.
update public.paket set judul = 'Tryout Gratis: Pengenalan SKD', urutan = 0, harga = 0, terbit = true, diubah = now()
  where id = 'paket-01';

update public.paket set harga = 19750, terbit = true,
  produk_toko = 'pastiasn.paket' || substr(id, 5, 2), diubah = now()
  where id ~ '^skd-(0[1-9]|1[0-5])$';

insert into public.paket (id, judul, deskripsi, durasi_detik, harga, terbit, urutan, produk_toko, isi) values
  ('bundel-01-05', 'Bundel Paket 01-05', 'Lima paket tryout lengkap (Paket 01 sampai 05), masing-masing 110 soal dengan pembahasan dan diagnosis.', 6000, 87250, true, 101, 'pastiasn.bundel01_05', array['skd-01','skd-02','skd-03','skd-04','skd-05']),
  ('bundel-06-10', 'Bundel Paket 06-10', 'Lima paket tryout lengkap (Paket 06 sampai 10), masing-masing 110 soal dengan pembahasan dan diagnosis.', 6000, 87250, true, 102, 'pastiasn.bundel06_10', array['skd-06','skd-07','skd-08','skd-09','skd-10']),
  ('bundel-11-15', 'Bundel Paket 11-15', 'Lima paket tryout lengkap (Paket 11 sampai 15), masing-masing 110 soal dengan pembahasan dan diagnosis.', 6000, 87250, true, 103, 'pastiasn.bundel11_15', array['skd-11','skd-12','skd-13','skd-14','skd-15'])
on conflict (id) do update set judul = excluded.judul, deskripsi = excluded.deskripsi, harga = excluded.harga,
  terbit = true, urutan = excluded.urutan, produk_toko = excluded.produk_toko, isi = excluded.isi, diubah = now();
