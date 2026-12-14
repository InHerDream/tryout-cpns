# Merek aplikasi

Semua nama dan logo aplikasi diatur dari folder ini. Untuk mengganti merek:

1. Ubah `merek.json` (nama, judul toko, slug, skema tautan, bundle id, warna).
2. Ganti file gambar dengan nama yang sama:
   - `logo.png`: lambang di kepala aplikasi (persegi, latar transparan, minimal 512 px).
   - `logo-lengkap.png`: lambang dengan tulisan, untuk materi promosi dan halaman toko.
   - `ikon.png`: ikon aplikasi 1024 x 1024, tanpa transparansi.
   - `ikon-adaptif.png`: lapisan depan ikon adaptif Android 1024 x 1024, lambang di 60% tengah, latar transparan.
   - `splash.png`: gambar layar pembuka, latar transparan.
   - `favicon.png`: ikon tab browser 64 x 64.
3. Jalankan `npm test` lalu buat build baru. Bundle id sebaiknya tidak diubah setelah aplikasi terbit di toko.
