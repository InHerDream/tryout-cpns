# Paket HOTS harian (member Intensif)

Setiap hari pukul 00.00 WIB terbit satu paket berisi 50 soal HOTS: 14 TWK, 16 TIU, 20 TKP, dengan durasi 45 menit.
Paket yang terbit selama masa member menjadi milik member selamanya (lihat `docs/harga-dan-intensif.md`).

## Aturan soal (dari pemilik, 17 Desember 2026)

1. Semua soal level HOTS: analisis, penalaran, evaluasi, atau penerapan, bukan hafalan. Pakai kasus nyata atau skenario.
2. Lima pilihan A–E. Pengecoh masuk akal dan mewakili kesalahan berpikir yang umum.
3. Kunci dan pembahasan baru tampil setelah semua soal dijawab (dijaga database: `soal_percobaan` tidak mengirim kunci).
4. Setelah selesai: skor, kunci per soal, pembahasan langkah demi langkah, letak jebakan pada pengecoh, dan cara tercepat.
5. Tidak mengarang pasal, tanggal, atau data resmi. Fakta yang belum pasti dicek dulu atau tidak dipakai.
6. Soal ditandai sebagai latihan buatan, bukan soal asli ujian.
7. Bahasa Indonesia baku, ringkas, dan jelas.

Ditambah standar repo: TIU minimal tiga langkah berpikir dan target ≤ 90 detik; TKP skor 1–5 dengan opsi skor 4 dan 5
mirip; jawaban terbaik tidak boleh sering menjadi opsi terpanjang atau terpendek.

## Isi folder

- `paket/NNN.mjs` (+ `NNN-twk.mjs`, `NNN-tiu.mjs`, `NNN-tkp.mjs`): soal tulis. `o[0]` selalu jawaban benar; perakit mengacak
  posisinya dan menyeimbangkan huruf kunci.
- `lib.mjs`: perakit dan pemeriksa. Pemeriksa menolak paket bila susunan atau aspek salah, opsi kembar, label jebakan tidak
  dikenal diagnosis, pembahasan atau cara tercepat kosong, skor TKP bukan 1–5, kunci tidak seimbang, ada pola panjang opsi,
  soal kembar dengan paket harian lain, atau pasal disebut tanpa rujukan.
- `cek/NNN.mjs`: hitung ulang jawaban numerik dan penalaran analitis.
- `bangun.mjs`: `node harian/bangun.mjs <nomor> <YYYY-MM-DD>` menulis `supabase/harian/harian-NNN.json` dan `.sql`.
- `masukkan.mjs`: memasukkan JSON ke Supabase lewat `impor_paket_harian` (service role). Paket masuk sebagai belum terbit.

## Cek fakta

Setiap pasal, tanggal, atau data resmi yang dikutip dicatat di `ruj` beserta sumber dan status. `lolos_cek` hanya `true`
bila semua rujukan berstatus `terverifikasi`. `terbitkan_harian()` tidak menerbitkan paket yang belum lolos cek.

## Alur harian (untuk tugas terjadwal)

1. Tulis paket baru `paket/NNN*.mjs` mengikuti aturan di atas. Cek fakta setiap rujukan ke sumber resmi.
2. `node harian/cek/NNN.mjs` dan `node harian/bangun.mjs NNN <tanggal terbit>`; perbaiki sampai lolos.
3. Buka pull request berisi paket itu. Setelah disetujui, jalankan `node harian/masukkan.mjs supabase/harian/harian-NNN.json`
   (atau tempel `.sql` di SQL Editor).
4. `select public.terbitkan_harian()` dijalankan setiap hari pukul 17.00 UTC (00.00 WIB) oleh pg_cron:
   `select cron.schedule('terbitkan-harian', '0 17 * * *', $$select public.terbitkan_harian()$$);`
   Jadwal ini belum dibuat; buat setelah pemilik setuju dan stok paket siap.
5. Panel admin menampilkan sisa stok paket yang siap terbit. Jaga stok minimal 14 hari.
