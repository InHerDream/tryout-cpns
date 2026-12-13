# Aplikasi SiapASN: desain

Disetujui arah umumnya oleh pengguna (Arief Gusman, 13 Des 2026: "mari selesaikan project ini"), setelah memilih
Supabase + Expo + Midtrans/Xendit + panel admin + aplikasi yang bisa diperbarui.

## Tujuan
Mengubah prototipe tryout menjadi aplikasi SiapASN untuk web, Android, dan iOS: peserta login, memilih paket bank soal,
membeli paket berbayar, mengerjakan tryout, melihat hasil, pembahasan, diagnosis, dan riwayat. Admin login untuk
mengelola paket dan soal serta mengonfirmasi pembayaran. Aplikasi bisa diperbarui tanpa rilis ulang (EAS Update).

## Bukan tujuan (rilis ini)
- Apple In-App Purchase dan Google Play Billing (menunggu keputusan pengguna; desain menyisakan tempat di tabel `pembelian.metode`).
- Login Google/Apple (butuh kredensial pengguna; email OTP dulu).
- Notifikasi push, forum, leaderboard.

## Anti-tujuan
- Kunci jawaban, skor TKP, atau pembahasan terkirim ke perangkat sebelum percobaan selesai.
- Paket berbayar bisa dibuka tanpa pembayaran lunas.
- Data soal hanya ada di kode aplikasi (harus bisa diubah admin tanpa rilis).

## Pendekatan yang dipertimbangkan
1. **Dipilih: satu aplikasi Expo (expo-router) untuk peserta dan admin, Supabase sebagai backend, logika penilaian di Postgres.**
   Satu basis kode untuk web/Android/iOS, admin cukup memakai rute `/admin` yang dijaga peran. Penilaian lewat fungsi
   `security definer` sehingga kunci tetap di server.
2. Panel admin sebagai aplikasi web terpisah (Next.js). Lebih fleksibel untuk tabel besar, tetapi dua basis kode dan dua deploy.
   Bisa dipisah nanti tanpa mengubah database.
3. Penilaian di Edge Function. Setara aman, tetapi menambah satu lapis deploy dan latensi; fungsi SQL lebih sederhana diuji.

## Struktur repo
- `prototipe/` prototipe web statis (arsip, tetap bisa dibuka).
- `packages/inti/` logika bersama tanpa UI: skor, diagnosis, rencana latihan, gambar figural (SVG string berbasis atribut).
- `app/` aplikasi Expo (expo-router, TypeScript).
- `supabase/` migrasi SQL, seed paket 01, Edge Functions Midtrans, tes SQL.

## Data (Postgres)
`profil` (peran peserta/admin), `paket` (harga, gratis, terbit), `soal` + `opsi` (kunci, skor TKP, jebakan, pembahasan),
`akses_paket`, `pembelian` (metode midtrans/transfer, status menunggu/menunggu_konfirmasi/lunas/ditolak/kedaluwarsa, bukti),
`percobaan` (batas waktu dari server, jawaban, ragu, waktu per soal, skor).
RLS: peserta tidak punya SELECT pada `soal`/`opsi`. Akses lewat fungsi: `mulai_percobaan`, `soal_percobaan` (tanpa kunci),
`simpan_jawaban`, `selesaikan_percobaan` (menilai), `pembahasan_percobaan` (hanya setelah selesai), `konfirmasi_pembelian` (admin).

## Pembayaran (rekomendasi, menunggu pilihan pengguna)
Beli di web: Midtrans Snap lewat Edge Function, notifikasi Midtrans diverifikasi tanda tangan SHA-512 lalu membuka akses.
Transfer manual: peserta unggah bukti, admin menyetujui. Di iOS tombol beli disembunyikan.

## Yang diserahkan ke pembangun
Detail tata letak layar mengikuti DESIGN.md dan prototipe.
