# SiapASN: tryout SKD CPNS (prototipe)

Prototipe web statis untuk satu paket tryout SKD level HOTS (8 TWK, 10 TIU, 8 TKP, 30 menit):
timer, navigasi nomor, ragu-ragu, hasil per subtes dengan bar ambang batas, pembahasan per subtes,
diagnosis kesalahan, dan rencana latihan 3 hari.

- Jalankan: `python3 -m http.server` lalu buka `http://localhost:8000`.
- Tes: `npm test` (Node 20+).
- Bank soal: `data/` (format ini akan menjadi tabel bank soal Supabase).

Soal adalah latihan buatan, bukan soal asli ujian. Rujukan pasal ditandai "(verifikasi di sumber resmi)".
Catatan: di prototipe ini kunci ikut terkirim ke browser. Di aplikasi produksi, kunci dan pembahasan
diambil dari server setelah submit.

Aset merek ada di `aset/`: logo lengkap, emblem transparan, favicon, apple-touch-icon, dan ikon aplikasi 1024×1024 untuk App Store / Play Store.
