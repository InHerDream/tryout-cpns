# Prototipe Tryout SKD HOTS — Desain Singkat

Disetujui pengguna (Arief Gusman) pada 13 Des 2026 ("ok").

## Tujuan
Satu paket tryout SKD level HOTS yang bisa diklik di browser: kerjakan, submit,
lihat hasil per subtes dengan bar ambang batas, buka pembahasan per subtes,
diagnosis kesalahan, dan rencana latihan 3 hari. Sekaligus menjadi paket soal
pertama dan contoh alur untuk aplikasi Expo + Supabase.

## Isi
- TIU 10 soal: 4 numerik (cerita multi-langkah, perbandingan/persentase, deret campuran),
  3 verbal (silogisme bertingkat, penalaran analitis berlapis, analogi/induktif),
  3 figural (deskripsi teks, >1 aturan sekaligus). Target waktu per soal ≤ 90 detik.
- TWK 8 soal: 2 nasionalisme, 2 integritas, 2 bela negara/empat konsensus, 2 bahasa Indonesia/sejarah.
- TKP 8 soal (maks 40): pelayanan publik, jejaring kerja, sosial budaya, TIK,
  profesionalisme, antiradikalisme (+2 campuran). Skor 1–5, opsi skor 4 dan 5 dibuat mirip.
- Durasi 30 menit. Skor TIU/TWK 5 per benar, TKP 1–5, kosong 0.

## Aturan
- Kunci dan skor TKP tersembunyi sampai submit.
- Setiap pengecoh TIU/TWK diberi label jenis kesalahan untuk diagnosis.
- Waktu per soal dicatat untuk diagnosis manajemen waktu.
- Rujukan pasal/sejarah diberi tanda "(verifikasi di sumber resmi)". Soal adalah latihan buatan, bukan soal asli.
- Ambang batas ditampilkan proporsional terhadap ambang resmi (65/150, 80/175, 166/225),
  diberi catatan bahwa ini paket mini.
- Durasi latihan harian diisi pengguna di layar hasil sebelum rencana 3 hari dibuat.

## Pendekatan
1. **Dipilih:** prototipe web statis (HTML/JS tanpa build), data soal dalam JSON
   berformat sama dengan tabel bank soal Supabase nanti. Cepat dicoba hari ini.
2. Langsung scaffold Expo + Supabase: lebih lambat, butuh proyek Supabase dulu.

## Diserahkan ke pembangun
Tampilan visual (orisinal, tidak meniru situs acuan), struktur file.
