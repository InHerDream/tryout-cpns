# Bank soal Pasti ASN

15 paket tryout SKD, masing-masing 110 soal sesuai kisi-kisi SKD 2026 (KepmenPANRB 674/2026):

- TWK 30 soal: nasionalisme, integritas, bela negara, empat konsensus kebangsaan, bahasa Indonesia (6 per aspek).
- TIU 35 soal: verbal 10 (silogisme 3, penalaran induktif 3, penalaran analitis 4), numerik 15 (berhitung sederhana 2,
  soal cerita dan perbandingan 6, deret 4, perbandingan kuantitatif 3), figural 10 bergambar (serial 4, analogi gambar 3, penalaran matriks 3).
- TKP 45 soal: pelayanan publik 8, jejaring kerja 8, sosial budaya 8, adaptasi TIK 7, profesionalisme 7, antiradikalisme 7. Skor 1–5.

## Isi folder

- `tulis/pXX.mjs` soal yang ditulis langsung: TWK, TKP, silogisme, dan penalaran induktif.
- `gen/` pembuat soal TIU numerik, figural, dan analitis. Jawaban dihitung oleh program (analitis diselesaikan dengan
  pencarian lengkap), dan setiap pengecoh berasal dari satu kesalahan nyata yang diberi label diagnosis.
- `bangun.mjs` merakit paket, mengacak posisi kunci agar seimbang, memeriksa kisi-kisi, lalu menulis SQL ke
  `supabase/bank-soal/` (per paket dan `semua-paket.sql`) serta `supabase/seed.sql`.

Jalankan `npm run bank-soal`. File SQL aman dijalankan ulang: soal paket diganti, harga paket tidak diubah.
