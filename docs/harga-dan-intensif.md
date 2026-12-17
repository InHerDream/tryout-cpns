# Harga, bundel, dan Intensif

Keputusan pemilik (17 Desember 2026): satuan Rp19.000; Bundel Paket 1–8 dan Bundel Paket 8–15 masing-masing
Rp89.000 (Paket 8 sengaja ada di keduanya); pemilik salah satu bundel membayar Rp79.000 untuk bundel lainnya;
Intensif 3 bulan Rp129.000 berisi 15 paket + 1 paket HOTS 50 soal setiap hari.

## Cara kerjanya

| Bagian | Tempat |
| --- | --- |
| Jenis paket (`reguler`, `bundel`, `intensif`, `harian`), `dijual`, `masa_bulan`, `tanggal_terbit`, `lolos_cek` | kolom tabel `paket` |
| Harga lanjutan Rp79.000 | tabel `harga_khusus` (paket, paket syarat, harga, produk toko) |
| Harga yang berlaku untuk satu pengguna | fungsi `penawaran(user)`; aplikasi membaca `harga_saya()` |
| Tagihan web (Midtrans dan transfer) | `buat_pembelian` menghitung harga di server dan menyimpannya di `pembelian.jumlah` |
| Toko aplikasi | produk terpisah untuk harga lanjutan; `iap-verifikasi` menolak produk lanjutan dari akun yang belum memiliki bundel syaratnya (`produk_toko_sah`) |
| Masa member | tabel `keanggotaan`; dibuat otomatis saat pembelian Intensif lunas (trigger `pembelian_intensif`), disambung dari tanggal berakhir lama |
| Paket harian | `terbitkan_harian()` dipanggil setiap hari 00.00 WIB; paket yang terbit dicatat ke `akses_paket` semua member aktif hari itu |
| Member baru | paket harian hari bergabung langsung diberikan (`berikan_harian`) |

Harga dari perangkat tidak pernah dipercaya. Tagihan online yang sudah dibuat tetap memakai harga saat dibuat.
Bundel 5 paket lama tetap terbit tetapi `dijual = false`, agar pemilik dan transfer yang masih menunggu tetap bisa dibuka.

## Urutan pemasangan

Situs dan aplikasi web membaca kolom baru, jadi database dipasang dulu:

1. Jalankan migrasi `supabase/migrations/20261218000100_bundel_baru_dan_intensif.sql`.
2. Jalankan `supabase/data/harga-paket.sql` (harga baru, bundel baru, Intensif, harga lanjutan).
3. Merge PR ke `claude/project-thread-5dtftp` (Cloudflare Pages memperbarui pastiasn.id).
4. Pasang ulang Edge Function `iap-verifikasi` (`npx supabase functions deploy iap-verifikasi`).
5. Toko aplikasi: buat produk `pastiasn.bundel01_08`, `pastiasn.bundel08_15`, `pastiasn.bundel01_08.lanjutan`,
   `pastiasn.bundel08_15.lanjutan` (sekali beli) dan `pastiasn.intensif3bulan` (consumable di Google Play,
   non-renewing subscription di App Store), lalu ubah harga produk satuan menjadi Rp19.000.
6. Jadwalkan `select public.terbitkan_harian()` setiap hari pukul 17.00 UTC (00.00 WIB) setelah stok paket
   harian siap minimal 2 minggu.

## Tes

`npm run test:sql` (dengan `DB_URL` database lokal yang sudah memuat migrasi dan `supabase/data/harga-paket.sql`)
menjalankan `supabase/tests/sql/harga_intensif.sql`. Semua perubahan tes dibatalkan di akhir.
