// Aturan penulisan soal TIU dari pemilik (19 Desember 2026), mengikuti perubahan kisi-kisi TIU SKD 2026.
// Berlaku untuk paket harian Intensif mulai paket #2; pemeriksa di lib.mjs menegakkannya.
// Subjenis soal ditulis di `s` (file paket) dan masuk ke kolom `subaspek` di database.

export const PRINSIP_TIU = [
  'Analogi kata dan ketidaksamaan gambar (odd one out) sudah tidak tercantum di kisi-kisi. Jangan dibuat lagi.',
  'Sekitar 60% soal TIU memakai materi baru: penalaran induktif, penalaran matriks, perbandingan kuantitatif (termasuk 3 data P, Q, R) dan kecukupan data.',
  'Penalaran induktif berbeda dengan silogisme. Silogisme (deduktif) dari umum ke khusus, kesimpulannya pasti benar. Induktif dari beberapa data atau kasus ke kesimpulan yang PALING MUNGKIN benar. Jawaban benar memakai bahasa hati-hati (berpeluang, cenderung, kemungkinan besar); pengecoh khasnya klaim mutlak (pasti, selalu, semua).',
  'Penalaran matriks: kotak 3 × 3, delapan terisi, satu tanda tanya. Pola dicari per baris dan per kolom (jumlah titik, bentuk, warna). Pembahasan mengajarkan: cek baris pertama dulu, lalu pastikan dengan baris kedua.',
  'Kecukupan data: pertanyaan + pernyataan (1) dan (2); peserta menilai apakah pernyataan cukup untuk menjawab. Lima pilihan baku: (1) saja cukup; (2) saja cukup; (1) dan (2) bersama cukup; masing-masing cukup; tidak cukup.',
  'Variasi baru: deret angka bentuk tabel (pola antarbaris dan antarkolom), silogisme bertingkat (3 premis atau lebih), dan soal cerita pilihan paling ekonomis (memilih opsi paling hemat atau efisien).',
  'TIU SKD tetap 35 soal, nilai benar +5 dan salah 0, ambang 80. Cara cepat di pembahasan boleh menyarankan menebak terarah daripada mengosongkan jawaban.',
];

// Subjenis yang boleh dipakai per aspek TIU (nilai `s`).
export const SUBJENIS_TIU = {
  Verbal: ['Penalaran induktif', 'Silogisme', 'Silogisme bertingkat', 'Penalaran analitis'],
  Numerik: ['Perbandingan kuantitatif', 'Kecukupan data', 'Deret', 'Deret tabel', 'Soal cerita', 'Soal cerita paling ekonomis', 'Perbandingan dan persentase'],
  Figural: ['Penalaran matriks', 'Serial', 'Analogi gambar'],
};

// Subjenis yang dihapus dari kisi-kisi: pemeriksa menolaknya.
export const SUBJENIS_DIHAPUS = /analogi kata|^analogi$|ketidaksamaan|odd one out|beda sendiri/i;

// Materi baru wajib: jumlah minimum per paket (16 TIU), total minimal 10 (sekitar 60%).
export const MINIMUM_BARU = { 'Penalaran induktif': 3, 'Penalaran matriks': 1, 'Perbandingan kuantitatif': 2, 'Kecukupan data': 2 };
export const MINIMUM_BARU_TOTAL = 10;
// Variasi baru: masing-masing minimal satu soal per paket.
export const MINIMUM_VARIASI = { 'Deret tabel': 1, 'Silogisme bertingkat': 1, 'Soal cerita paling ekonomis': 1 };

// Kata klaim mutlak yang tidak boleh ada di jawaban benar soal penalaran induktif.
export const KATA_MUTLAK = /\b(pasti|selalu|semua|seluruh|tidak pernah|tidak mungkin|mutlak|satu-satunya|dipastikan)\b/i;

// Bentuk sel matriks yang bisa digambar aplikasi (packages/inti/src/figur.js, selMatriks).
export const SEL_MATRIKS = { bentuk: ['lingkaran', 'persegi', 'segitiga'], warna: ['hitam', 'putih'], titikMaks: 6 };
