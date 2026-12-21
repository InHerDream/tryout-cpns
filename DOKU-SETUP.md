# DOKU Checkout — web PastiASN

Integrasi dipisahkan dari Google Play Billing dan Apple IAP.
Gunakan DOKU Checkout Non-SNAP dan metode pembayaran yang aktif pada merchant.

## Sebelum rollout
- Terapkan migrasi setelah verifikasi di database staging/isolasi. Deploy dua Edge Functions beserta dependensi `_bersama`; `doku-buat` memerlukan JWT, `doku-notifikasi` memverifikasi signature sendiri.
- Simpan server-only secrets `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`, dan `DOKU_PRODUKSI=true` pada Supabase. Aplikasi ini sengaja menolak kredensial sandbox untuk environment produksi.
- Biarkan `DOKU_ENABLED` dan `DOKU_QRIS_RELEASE_APPROVED` tidak disetel atau false sehingga checkout tidak membuka invoice. Webhook tetap menerima transaksi DOKU produksi terverifikasi, termasuk setelah checkout dinonaktifkan.
- Notification URL (setelah fungsi aktif): `https://wplbnbtgvszldfiofapy.supabase.co/functions/v1/doku-notifikasi`.
- Verifikasi checkout, notifikasi asli, pesanan pending, pembatalan, jumlah tidak cocok, pengiriman ulang notifikasi, paket biasa/bundel/Intensif, riwayat dan aktivasi akses di lingkungan aman. Jangan memakai callback browser sebagai bukti pembayaran. Jika DOKU checkout tidak mengembalikan URL atau koneksi tidak pasti, jangan langsung membeli lagi.
- Setelah review dan pengujian end-to-end berhasil, aktifkan `DOKU_ENABLED=true` dan `DOKU_QRIS_RELEASE_APPROVED=true` setelah pengujian produksi terkontrol. Transfer manual tetap tersedia. Jika diperlukan rollback, nonaktifkan pembuatan invoice dengan flag; jangan matikan webhook saat masih ada transaksi tertunda.

Dokumentasi:
https://developers.doku.com/accept-payments/doku-checkout/integration-guide/backend-integration
https://developers.doku.com/get-started-with-doku-api/notification/best-practice

Tes HTTP mock dapat dijalankan dari root dengan Node.js 24:
`node --test supabase/tests/doku-checkout.test.mjs`.

## Kembali dari DOKU
- `doku-buat` mengirim `callback_url` dan `callback_url_result` ke `https://pastiasn.id/app/beli/<paket>?doku=kembali` dengan `auto_redirect: true`.
- Halaman beli menampilkan "berhasil" bila paket sudah terbuka, atau "menunggu konfirmasi" bila tagihan DOKU masih `menunggu`. Status tetap hanya berubah lewat notifikasi bertanda tangan.
- `Request-Id` dibuat acak untuk setiap permintaan ke DOKU; `invoice_number` tetap nomor pesanan.

## Fungsi uji yang tertinggal
- `doku-sandbox-buat` dan `doku-sandbox-notifikasi` pernah dipasang di Supabase untuk uji QA. Keduanya tidak ada di repo dan tidak diperlukan; hapus dari dasbor Supabase.
