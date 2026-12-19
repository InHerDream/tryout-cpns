# Standar soal SKD 2026 (Pasti ASN)

Ringkasan aturan pembuatan soal untuk semua soal baru. Yang utama dan ditegakkan otomatis adalah paket HOTS harian
Intensif (`harian/`); paket tryout reguler yang sudah terbit tidak diubah, tetapi soal baru di paket mana pun mengikuti
aturan yang sama.

1. **Aturan umum (17 Des 2026):** HOTS dengan kasus nyata, lima opsi A–E dengan pengecoh yang mewakili kesalahan
   berpikir umum, kunci tampil setelah semua soal dijawab, pembahasan langkah demi langkah + letak jebakan + cara
   tercepat, tidak mengarang pasal/tanggal/data resmi, ditandai latihan buatan, bahasa Indonesia baku. Rincian:
   `harian/README.md` bagian "Aturan soal".
2. **TKP (18 Des 2026):** enam aspek kisi-kisi 2026, skor 5 mengikuti aspek, pembeda skor 5 dan 4 per aspek, nilai
   BerAKHLAK. Setiap soal TKP menyimpan aspeknya di kolom `soal.aspek`, dan aplikasi menampilkannya sebagai judul di atas
   soal. Rincian: `harian/README.md` bagian "Aturan TKP", data: `harian/aturan-tkp.mjs`.
3. **TIU (19 Des 2026):** tanpa analogi kata dan odd one out; sekitar 60% soal berupa penalaran induktif, penalaran
   matriks, perbandingan kuantitatif (termasuk 3 data) dan kecukupan data; variasi deret tabel, silogisme bertingkat,
   soal cerita paling ekonomis. Subjenis disimpan di kolom `soal.subaspek`. Rincian: `harian/README.md` bagian
   "Aturan TIU", data: `harian/aturan-tiu.mjs`.
