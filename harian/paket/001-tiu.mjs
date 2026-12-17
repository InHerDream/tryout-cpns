// Paket HOTS harian 001, bagian TIU (16 soal). Ditulis oleh Claude, latihan buatan, bukan soal asli ujian.
// Format tulis: o[0] selalu jawaban benar; perakit (harian/bangun.mjs) mengacak posisinya.
// j: [label jebakan, alasan] untuk o[1..4]. jl: jalur lengkap. jc: jalur tercepat. pu: pengecoh utama. kl: kelemahan. w: target detik.
// Hitungan numerik dicek ulang oleh harian/cek/001.mjs.

const P = 'Putri, Qori, Rudi, Sinta, Tono, dan Umar masing-masing menyampaikan satu materi pelatihan, satu orang per hari, dari Senin sampai Sabtu. Ketentuannya:\n(1) Rudi tampil lebih awal daripada Sinta.\n(2) Tono tampil tepat dua hari setelah Putri.\n(3) Umar tampil pada hari Rabu atau Kamis.\n(4) Qori tidak tampil pada hari Senin maupun Sabtu.\n(5) Sinta dan Umar tidak tampil pada hari yang berurutan.';
export default [
  // ---------- Verbal (6) ----------
  {
    a: 'Verbal', s: 'Silogisme', w: 75,
    t: 'Semua peserta yang lolos SKD mengikuti SKB.\nSebagian peserta yang mengikuti SKB berasal dari luar provinsi.\nTidak ada peserta dari luar provinsi yang mendapat uang transport dari panitia.\nKesimpulan yang pasti benar adalah ....',
    o: [
      'Sebagian peserta yang mengikuti SKB tidak mendapat uang transport dari panitia.',
      'Sebagian peserta yang lolos SKD tidak mendapat uang transport dari panitia.',
      'Tidak ada peserta yang lolos SKD yang mendapat uang transport dari panitia.',
      'Sebagian peserta dari luar provinsi tidak lolos SKD.',
      'Semua peserta yang mengikuti SKB berasal dari luar provinsi.',
    ],
    j: [
      ['generalisasi', 'Premis 1 hanya menyatakan peserta lolos SKD termasuk peserta SKB, bukan sebaliknya. Peserta SKB dari luar provinsi belum tentu lolos SKD.'],
      ['generalisasi', 'Lebih luas lagi dari pilihan sebelumnya: tidak ada premis yang mengaitkan semua peserta lolos SKD dengan luar provinsi.'],
      ['info-pengganggu', 'Hubungan antara luar provinsi dan lolos SKD tidak dinyatakan sama sekali.'],
      ['generalisasi', 'Premis 2 berbunyi "sebagian", jadi tidak boleh disimpulkan "semua".'],
    ],
    jl: '1) Ambil premis 2 dan 3 yang punya kata penghubung sama, yaitu "luar provinsi". 2) Sebagian peserta SKB = luar provinsi, dan luar provinsi = tidak mendapat uang transport. 3) Jadi sebagian peserta SKB tidak mendapat uang transport. 4) Premis 1 tidak bisa dipakai karena arahnya dari lolos SKD ke SKB, bukan dari SKB ke lolos SKD.',
    jc: 'Cari dua premis yang berbagi satu istilah (di sini "luar provinsi"), gabungkan, dan pertahankan kata "sebagian".',
    pu: 'Pengecoh "Sebagian peserta yang lolos SKD tidak mendapat uang transport" paling menjebak karena terasa sejalan, padahal membalik arah premis 1.',
    kl: 'Jika salah: membalik arah pernyataan "semua A adalah B" menjadi "semua B adalah A". Latih dengan menggambar diagram lingkaran.',
  },
  {
    a: 'Verbal', s: 'Silogisme', w: 75,
    t: 'Jika anggaran pelatihan cair bulan Februari, pelatihan digelar bulan Maret.\nJika pelatihan digelar bulan Maret, laporan kinerja triwulan I memuat hasil pelatihan.\nLaporan kinerja triwulan I tidak memuat hasil pelatihan.\nKesimpulan yang tepat adalah ....',
    o: [
      'Anggaran pelatihan tidak cair bulan Februari.',
      'Anggaran pelatihan cair bulan Februari, tetapi pelatihan tidak digelar.',
      'Pelatihan digelar setelah bulan Maret.',
      'Laporan kinerja triwulan II memuat hasil pelatihan.',
      'Anggaran pelatihan cair bulan Februari dan laporan disusun ulang.',
    ],
    j: [
      ['konsep-keliru', 'Bertentangan dengan premis 1: bila anggaran cair Februari, pelatihan pasti digelar Maret.'],
      ['info-pengganggu', 'Premis hanya menyatakan pelatihan tidak digelar Maret; tidak ada keterangan bahwa pelatihan digelar sesudahnya.'],
      ['info-pengganggu', 'Triwulan II tidak disebut dalam premis.'],
      ['salah-tanda', 'Jika anggaran cair Februari, laporan triwulan I seharusnya memuat hasil pelatihan, padahal tidak.'],
    ],
    jl: '1) Rantai premis: cair Februari → digelar Maret → laporan memuat hasil. 2) Fakta: laporan tidak memuat hasil. 3) Dengan modus tollens, pelatihan tidak digelar Maret. 4) Sekali lagi modus tollens: anggaran tidak cair Februari.',
    jc: 'Pola "Jika p maka q; jika q maka r; tidak r" → langsung "tidak p".',
    pu: 'Pengecoh "Pelatihan digelar setelah bulan Maret" paling menjebak karena terasa logis, padahal premis tidak menyebut kapan pelatihan digelar.',
    kl: 'Jika salah: menambahkan informasi yang tidak ada di premis. Kesimpulan hanya boleh memakai yang tertulis.',
  },
  {
    a: 'Verbal', s: 'Penalaran analitis', w: 90,
    t: P + '\nJika Putri tampil pada hari Selasa, siapa yang tampil pada hari Kamis?',
    o: ['Tono', 'Qori', 'Umar', 'Sinta', 'Rudi'],
    j: [
      ['pola-sebagian', 'Qori tampil Jumat. Kamis sudah terisi Tono karena ketentuan (2).'],
      ['pola-sebagian', 'Bila Putri Selasa, Tono Kamis, sehingga Umar harus Rabu menurut ketentuan (3).'],
      ['generalisasi', 'Sinta tidak boleh Kamis karena akan berurutan dengan Umar (Rabu).'],
      ['salah-urutan', 'Rudi harus Senin: hari lain sudah terisi atau tidak memenuhi ketentuan.'],
    ],
    jl: '1) Putri Selasa → Tono Kamis (ketentuan 2). 2) Umar Rabu atau Kamis; Kamis sudah terisi, jadi Umar Rabu. 3) Tersisa Senin, Jumat, Sabtu untuk Qori, Rudi, Sinta. Qori tidak Senin dan tidak Sabtu → Qori Jumat. 4) Rudi lebih awal daripada Sinta → Rudi Senin, Sinta Sabtu. Cek ketentuan (5): Sinta Sabtu dan Umar Rabu tidak berurutan. Jadi Kamis = Tono.',
    jc: 'Langsung pakai ketentuan (2): Putri Selasa berarti Tono Kamis. Pertanyaan selesai tanpa menyusun seluruh jadwal.',
    pu: 'Pengecoh "Umar" paling menjebak karena ketentuan (3) menyebut Kamis, padahal Kamis sudah dikunci oleh Tono.',
    kl: 'Jika salah: tidak memulai dari ketentuan yang paling mengunci. Biasakan mencari ketentuan yang langsung menjawab pertanyaan.',
  },
  {
    a: 'Verbal', s: 'Penalaran analitis', w: 90,
    t: P + '\nPernyataan yang pasti benar adalah ....',
    o: [
      'Sinta tampil pada hari Jumat atau Sabtu.',
      'Sinta tampil pada hari Sabtu.',
      'Putri tampil pada hari Senin.',
      'Qori tampil lebih awal daripada Tono.',
      'Umar tampil pada hari Kamis.',
    ],
    j: [
      ['generalisasi', 'Ada susunan sah dengan Sinta di hari Jumat: Rudi, Qori, Umar, Putri, Sinta, Tono.'],
      ['generalisasi', 'Ada susunan sah dengan Putri di hari Selasa atau Rabu, misalnya Rudi, Putri, Umar, Tono, Qori, Sinta.'],
      ['pola-sebagian', 'Benar di beberapa susunan, tetapi tidak di susunan Putri, Rudi, Tono, Umar, Qori, Sinta.'],
      ['pola-sebagian', 'Umar bisa Rabu, misalnya pada susunan Rudi, Putri, Umar, Tono, Qori, Sinta.'],
    ],
    jl: '1) Tono = Putri + 2, jadi pasangan Putri–Tono hanya bisa Senin–Rabu, Selasa–Kamis, Rabu–Jumat, atau Kamis–Sabtu, dikurangi hari Umar. 2) Uji semua kemungkinan; hanya ada lima susunan sah. 3) Di kelima susunan, Sinta selalu tampil Jumat atau Sabtu (empat kali Sabtu, satu kali Jumat). 4) Pilihan lain gugur karena masing-masing punya satu susunan pembantah.',
    jc: 'Untuk soal "pasti benar", cari satu contoh pembantah bagi setiap pilihan. Pilihan yang tidak bisa dibantah adalah jawabannya.',
    pu: 'Pengecoh "Sinta tampil pada hari Sabtu" paling menjebak karena benar di hampir semua susunan.',
    kl: 'Jika salah: berhenti setelah menemukan satu susunan. "Pasti benar" artinya benar di semua susunan.',
  },
  {
    a: 'Verbal', s: 'Penalaran induktif', w: 75,
    t: 'Empat kantor kecamatan menerapkan sistem antrean daring mulai Juli. Rata-rata waktu tunggu layanan KTP di keempat kantor itu turun dari 95 menit menjadi 40 menit pada Agustus. Kepala dinas menyimpulkan bahwa sistem antrean daring menurunkan waktu tunggu.\nPernyataan yang paling memperlemah kesimpulan tersebut adalah ....',
    o: [
      'Pada bulan yang sama, keempat kantor itu juga menambah loket dan petugas pelayanan.',
      'Sebagian warga lanjut usia masih datang tanpa mendaftar antrean daring.',
      'Sistem antrean daring juga dipakai di rumah sakit daerah.',
      'Waktu tunggu di kantor kecamatan lain yang belum memakai antrean daring tetap sekitar 95 menit.',
      'Biaya pengembangan sistem antrean daring melebihi anggaran awal.',
    ],
    j: [
      ['info-pengganggu', 'Hal ini menjelaskan pelaksanaan, tetapi tidak menunjukkan penyebab lain turunnya waktu tunggu.'],
      ['info-pengganggu', 'Penggunaan di tempat lain tidak berhubungan dengan sebab turunnya waktu tunggu di kecamatan.'],
      ['salah-tanda', 'Ini justru memperkuat kesimpulan karena menjadi pembanding yang tidak berubah.'],
      ['info-pengganggu', 'Biaya tidak berkaitan dengan hubungan sebab-akibat antara sistem dan waktu tunggu.'],
    ],
    jl: '1) Kesimpulan: X (antrean daring) menyebabkan Y (waktu tunggu turun). 2) Cara memperlemah: tunjukkan sebab lain yang terjadi bersamaan. 3) Penambahan loket dan petugas di bulan yang sama bisa menjelaskan penurunan tanpa antrean daring. 4) Pilihan pembanding kantor lain justru memperkuat.',
    jc: 'Untuk "memperlemah sebab-akibat", cari pilihan yang menyebut faktor lain yang terjadi pada waktu dan tempat yang sama.',
    pu: 'Pengecoh tentang kantor kecamatan lain paling menjebak karena menyebut data, padahal arahnya memperkuat.',
    kl: 'Jika salah: belum membedakan pilihan yang memperkuat dan memperlemah. Tandai arah setiap pilihan sebelum memilih.',
  },
  {
    a: 'Verbal', s: 'Penalaran induktif', w: 80,
    t: 'Dari 120 pengadu layanan perizinan, 90 orang mengeluhkan lamanya proses dan 40 orang mengeluhkan biaya. Sebagian pengadu mungkin hanya mengeluhkan hal lain di luar kedua hal itu.\nPernyataan yang pasti benar adalah ....',
    o: [
      'Sedikitnya 10 pengadu mengeluhkan lamanya proses sekaligus biaya.',
      'Tepat 10 pengadu mengeluhkan lamanya proses sekaligus biaya.',
      'Paling banyak 30 pengadu mengeluhkan lamanya proses sekaligus biaya.',
      'Sebanyak 30 pengadu hanya mengeluhkan biaya.',
      'Sebagian besar pengadu mengeluhkan biaya.',
    ],
    j: [
      ['generalisasi', 'Angka 10 hanya batas bawah. Bila ada pengadu yang mengeluhkan hal lain saja, irisannya bisa lebih dari 10.'],
      ['salah-hitung', 'Irisan bisa mencapai 40, yaitu bila semua yang mengeluhkan biaya juga mengeluhkan proses.'],
      ['salah-hitung', 'Yang hanya mengeluhkan biaya = 40 − irisan. Nilainya bergantung pada irisan yang tidak pasti.'],
      ['salah-tanda', '40 dari 120 adalah sepertiga, bukan sebagian besar.'],
    ],
    jl: '1) Gabungan kedua kelompok paling banyak 120 orang. 2) Gabungan = 90 + 40 − irisan ≤ 120, jadi irisan ≥ 10. 3) Irisan juga tidak mungkin melebihi kelompok terkecil, jadi irisan ≤ 40. 4) Yang pasti benar hanya "sedikitnya 10".',
    jc: 'Irisan minimum = jumlah kedua kelompok − total = 130 − 120 = 10. Irisan maksimum = kelompok terkecil = 40.',
    pu: 'Pengecoh "Tepat 10" paling menjebak karena angkanya benar, tetapi hanya sebagai batas bawah.',
    kl: 'Jika salah: belum membedakan nilai pasti dan batas. Pada soal himpunan dengan anggota "di luar", hitung batas bawah dan batas atas.',
  },
  // ---------- Numerik (8) ----------
  {
    a: 'Numerik', s: 'Soal cerita', w: 80,
    t: 'Sebuah kantor membeli 40 kursi seharga Rp450.000 per unit. Toko memberi diskon 15% untuk pembelian sedikitnya 30 unit. Setelah diskon, bila total belanja masih di atas Rp15.000.000, toko memberi potongan tambahan Rp500.000 per transaksi.\nBerapa yang harus dibayar kantor?',
    o: ['Rp14.800.000', 'Rp15.300.000', 'Rp14.875.000', 'Rp15.800.000', 'Rp17.500.000'],
    j: [
      ['pola-sebagian', 'Berhenti setelah diskon 15% dan lupa memeriksa syarat potongan tambahan.'],
      ['salah-urutan', 'Potongan Rp500.000 dikurangkan sebelum diskon, padahal syaratnya dicek setelah diskon.'],
      ['salah-tanda', 'Potongan Rp500.000 ditambahkan, bukan dikurangkan.'],
      ['info-pengganggu', 'Diskon 15% terlewat; hanya potongan Rp500.000 yang dihitung.'],
    ],
    jl: '1) Harga awal: 40 × Rp450.000 = Rp18.000.000. 2) Diskon 15%: Rp18.000.000 × 0,85 = Rp15.300.000. 3) Rp15.300.000 di atas Rp15.000.000, jadi potongan berlaku: Rp15.300.000 − Rp500.000 = Rp14.800.000.',
    jc: '18 juta × 0,85 = 15,3 juta (lebih dari 15 juta) → kurangi 0,5 juta = 14,8 juta.',
    pu: 'Pengecoh Rp15.300.000 paling menjebak karena hasil diskonnya benar, tetapi syarat potongan tidak dicek.',
    kl: 'Jika salah: urutan syarat dan potongan. Tulis urutannya dulu sebelum menghitung.',
  },
  {
    a: 'Numerik', s: 'Soal cerita', w: 90,
    t: 'Tim A dapat memverifikasi seluruh berkas pelamar dalam 12 hari, sedangkan Tim B dalam 18 hari. Kedua tim bekerja bersama selama 4 hari, lalu Tim A ditarik ke tugas lain. Sisa pekerjaan diselesaikan Tim B sendiri.\nBerapa hari seluruh verifikasi selesai sejak hari pertama?',
    o: ['12 hari', '8 hari', '7,2 hari', '16 hari', '14 hari'],
    j: [
      ['info-pengganggu', 'Ini hanya lama kerja Tim B setelah Tim A ditarik, belum ditambah 4 hari pertama.'],
      ['pola-sebagian', 'Ini waktu bila kedua tim bekerja bersama sampai selesai.'],
      ['konsep-keliru', 'Bagian kerja Tim B selama 4 hari pertama tidak dihitung.'],
      ['salah-hitung', 'Bagian kerja 4 hari dihitung 4/9, padahal 5/9, sehingga sisa yang dikerjakan Tim B terlalu besar.'],
    ],
    jl: '1) Kecepatan: Tim A 1/12, Tim B 1/18 pekerjaan per hari; bersama 1/12 + 1/18 = 5/36. 2) 4 hari bersama: 4 × 5/36 = 5/9. 3) Sisa 4/9 dikerjakan Tim B: (4/9) ÷ (1/18) = 8 hari. 4) Total 4 + 8 = 12 hari.',
    jc: 'Anggap pekerjaan 36 unit: A 3 unit/hari, B 2 unit/hari. 4 hari bersama = 20 unit. Sisa 16 unit ÷ 2 = 8 hari. Total 12 hari.',
    pu: 'Pengecoh 8 hari paling menjebak karena merupakan hasil hitung yang benar, tetapi bukan yang ditanyakan.',
    kl: 'Jika salah: membaca ulang yang ditanya ("sejak hari pertama"). Pakai trik KPK untuk total pekerjaan.',
  },
  {
    a: 'Numerik', s: 'Perbandingan dan persentase', w: 75,
    t: 'Jumlah pelamar sebuah formasi naik 25% dari tahun 2024 ke 2025, lalu turun 20% dari tahun 2025 ke 2026. Pada tahun 2026 tercatat 1.800 pelamar.\nBerapa jumlah pelamar pada tahun 2024?',
    o: ['1.800', '1.710', '1.890', '2.250', '1.440'],
    j: [
      ['salah-hitung', 'Menganggap perubahan bersih +5% (25 − 20), lalu mengurangkan 5% dari 1.800.'],
      ['salah-tanda', 'Menganggap perubahan bersih +5%, lalu malah menambahkan 5% ke 1.800.'],
      ['pola-sebagian', 'Hanya membalik penurunan 20% (1.800 ÷ 0,8 = 2.250), itu jumlah tahun 2025.'],
      ['salah-tanda', 'Mengurangkan 20% dari 1.800, padahal seharusnya membalik perubahan.'],
    ],
    jl: '1) Misalkan pelamar 2024 = x. 2) Tahun 2025 = 1,25x. 3) Tahun 2026 = 0,8 × 1,25x = 1x. 4) Jadi x = 1.800.',
    jc: '1,25 × 0,8 = 1. Naik 25% lalu turun 20% kembali ke angka semula.',
    pu: 'Pengecoh 2.250 paling menjebak karena merupakan jumlah tahun 2025 yang benar.',
    kl: 'Jika salah: menjumlahkan persentase berurutan. Persentase berurutan dikalikan, bukan dijumlahkan.',
  },
  {
    a: 'Numerik', s: 'Perbandingan dan persentase', w: 85,
    t: 'Anggaran Rp84 juta dibagi untuk Kecamatan A, B, dan C sebanding dengan jumlah penduduk 3 : 4 : 5. Setelah itu, Kecamatan C menyerahkan 1/7 bagiannya kepada Kecamatan A.\nPerbandingan anggaran A : B : C setelah penyerahan adalah ....',
    o: ['13 : 14 : 15', '3 : 4 : 5', '33 : 28 : 23', '7 : 11 : 10', '21 : 28 : 30'],
    j: [
      ['pola-sebagian', 'Ini perbandingan awal, penyerahan belum dihitung.'],
      ['konsep-keliru', 'Yang diserahkan dihitung 1/7 dari seluruh anggaran (Rp12 juta), padahal 1/7 dari bagian C.'],
      ['info-pengganggu', 'Bagian yang diserahkan ditambahkan ke B, padahal penerimanya A.'],
      ['pola-sebagian', 'Bagian C sudah dikurangi, tetapi lupa ditambahkan ke A.'],
    ],
    jl: '1) Satu bagian = Rp84 juta ÷ 12 = Rp7 juta. A = 21, B = 28, C = 35 (juta). 2) 1/7 bagian C = 5 juta. 3) A = 26, B = 28, C = 30. 4) Disederhanakan ÷2: 13 : 14 : 15.',
    jc: 'Bagian awal 21 : 28 : 35. C menyerahkan 5 ke A → 26 : 28 : 30 = 13 : 14 : 15.',
    pu: 'Pengecoh 21 : 28 : 30 paling menjebak karena pengurangan untuk C sudah benar.',
    kl: 'Jika salah: tidak memeriksa bahwa jumlah total tetap 84 setelah penyerahan.',
  },
  {
    a: 'Numerik', s: 'Deret', w: 60,
    t: 'Bilangan berikutnya dari deret 2, 3, 7, 16, 32, ... adalah ....',
    o: ['57', '48', '64', '56', '41'],
    j: [
      ['pola-sebagian', 'Mengulang selisih terakhir (+16), padahal selisihnya bilangan kuadrat yang terus naik.'],
      ['pola-sebagian', 'Menganggap pola kali dua dari 16 ke 32, padahal pola itu tidak berlaku untuk suku lain.'],
      ['salah-hitung', 'Melihat beda tingkat dua 3, 5, 7 lalu menganggap berikutnya 8, sehingga selisihnya 24. Seharusnya 9 (bilangan ganjil berikutnya).'],
      ['salah-urutan', 'Memakai kuadrat yang sudah terpakai (3² = 9), padahal setelah 4² giliran 5².'],
    ],
    jl: '1) Selisih antarsuku: 1, 4, 9, 16. 2) Itu bilangan kuadrat 1², 2², 3², 4². 3) Selisih berikutnya 5² = 25. 4) 32 + 25 = 57.',
    jc: 'Bila selisihnya 1, 4, 9, 16, langsung tambahkan 25.',
    pu: 'Pengecoh 64 paling menjebak karena 16 → 32 terlihat seperti kali dua.',
    kl: 'Jika salah: menilai pola dari dua suku terakhir saja. Selalu periksa selisih seluruh suku.',
  },
  {
    a: 'Numerik', s: 'Deret', w: 60,
    t: 'Dua bilangan berikutnya dari deret 4, 12, 9, 27, 24, 72, ... adalah ....',
    o: ['69 dan 207', '69 dan 204', '216 dan 213', '75 dan 225', '69 dan 66'],
    j: [
      ['salah-urutan', 'Langkah kedua memakai "−3" lagi setelah "×3", padahal polanya bergantian.'],
      ['salah-urutan', 'Pola diawali "×3", padahal setelah 72 giliran "−3".'],
      ['salah-tanda', 'Memakai "+3", padahal 12 → 9 dan 27 → 24 berkurang 3.'],
      ['pola-sebagian', 'Hanya melihat pola "−3" dan lupa pola "×3".'],
    ],
    jl: '1) 4 ×3 = 12, 12 −3 = 9, 9 ×3 = 27, 27 −3 = 24, 24 ×3 = 72. 2) Berikutnya −3: 72 − 3 = 69. 3) Lalu ×3: 69 × 3 = 207.',
    jc: 'Pola bergantian ×3, −3. Setelah ×3 (24 → 72) giliran −3, lalu ×3.',
    pu: 'Pengecoh 69 dan 204 paling menjebak karena bilangan pertamanya benar.',
    kl: 'Jika salah: kurang teliti mengikuti giliran pola bergantian.',
  },
  {
    a: 'Numerik', s: 'Perbandingan kuantitatif', w: 60,
    t: 'x adalah 35% dari 260.\ny adalah 260% dari 35, dikurangi 0,5% dari 200.\nHubungan x dan y yang benar adalah ....',
    o: ['x > y', 'x < y', 'x = y', 'Hubungan x dan y tidak dapat ditentukan', 'x = 2y'],
    j: [
      ['salah-tanda', 'Pengurangnya bernilai 1, sehingga y lebih kecil, bukan lebih besar.'],
      ['pola-sebagian', '35% dari 260 memang sama dengan 260% dari 35, tetapi y masih dikurangi 1.'],
      ['konsep-keliru', 'Semua nilainya pasti, jadi hubungannya bisa ditentukan.'],
      ['salah-hitung', 'Nilai x dan y hampir sama, jauh dari dua kali lipat.'],
    ],
    jl: '1) x = 0,35 × 260 = 91. 2) 260% dari 35 = 2,6 × 35 = 91. 3) 0,5% dari 200 = 1. 4) y = 91 − 1 = 90. 5) Jadi x > y.',
    jc: 'a% dari b = b% dari a. Jadi x sama dengan bagian pertama y, dan y masih dikurangi bilangan positif → x > y.',
    pu: 'Pengecoh x = y paling menjebak karena sifat a% dari b = b% dari a.',
    kl: 'Jika salah: berhenti sebelum memakai seluruh keterangan.',
  },
  {
    a: 'Numerik', s: 'Soal cerita', w: 80,
    t: 'Mobil dinas berangkat pukul 07.15 menuju kantor kecamatan yang berjarak 150 km. Sejauh 60 km pertama ditempuh dengan kecepatan rata-rata 80 km/jam, sisanya 60 km/jam. Di tengah perjalanan, sopir beristirahat 15 menit.\nPukul berapa mobil tiba?',
    o: ['09.45', '09.30', '09.39', '10.00', '09.50'],
    j: [
      ['pola-sebagian', 'Waktu istirahat 15 menit tidak dihitung.'],
      ['konsep-keliru', 'Memakai rata-rata (80 + 60) ÷ 2 = 70 km/jam untuk seluruh jarak, padahal jarak tiap bagian berbeda.'],
      ['info-pengganggu', 'Seluruh jarak dihitung dengan 60 km/jam.'],
      ['salah-hitung', '60 km dengan 80 km/jam dihitung 50 menit, padahal 45 menit.'],
    ],
    jl: '1) 60 km ÷ 80 km/jam = 0,75 jam = 45 menit. 2) 90 km ÷ 60 km/jam = 1,5 jam = 90 menit. 3) Ditambah istirahat 15 menit: total 150 menit = 2 jam 30 menit. 4) 07.15 + 2.30 = 09.45.',
    jc: '45 + 90 + 15 = 150 menit. 07.15 + 2 jam 30 menit = 09.45.',
    pu: 'Pengecoh 09.39 paling menjebak karena memakai rata-rata kecepatan yang terlihat masuk akal.',
    kl: 'Jika salah: merata-ratakan kecepatan. Hitung waktu per bagian jarak, lalu jumlahkan.',
  },
  // ---------- Figural (2) ----------
  // Dibuat oleh pembuat soal terverifikasi di bank-soal/gen/figural.mjs (PR #3); jawabannya dihitung program.
  {
    "a": "Figural",
    "s": "Penalaran matriks",
    "t": "Perhatikan matriks 3 × 3 berikut. Setiap sel berisi bangun berwarna dengan sejumlah titik. Gambar manakah yang tepat untuk mengisi tanda tanya?",
    "deskripsi": "Matriks 3 × 3 (dibaca per baris, kiri ke kanan):\nBaris 1: persegi PUTIH 3 titik | lingkaran PUTIH 2 titik | segitiga HITAM 5 titik\nBaris 2: lingkaran PUTIH 3 titik | segitiga HITAM 4 titik | persegi PUTIH 3 titik\nBaris 3: segitiga HITAM 3 titik | persegi PUTIH 4 titik | ?\nBangun yang tepat untuk mengisi tanda tanya adalah ....",
    "gambar": {
      "jenis": "matriks",
      "sel": [
        {
          "bentuk": "persegi",
          "warna": "putih",
          "titik": 3
        },
        {
          "bentuk": "lingkaran",
          "warna": "putih",
          "titik": 2
        },
        {
          "bentuk": "segitiga",
          "warna": "hitam",
          "titik": 5
        },
        {
          "bentuk": "lingkaran",
          "warna": "putih",
          "titik": 3
        },
        {
          "bentuk": "segitiga",
          "warna": "hitam",
          "titik": 4
        },
        {
          "bentuk": "persegi",
          "warna": "putih",
          "titik": 3
        },
        {
          "bentuk": "segitiga",
          "warna": "hitam",
          "titik": 3
        },
        {
          "bentuk": "persegi",
          "warna": "putih",
          "titik": 4
        },
        null
      ]
    },
    "o": [
      "lingkaran PUTIH 3 titik",
      "lingkaran HITAM 3 titik",
      "persegi PUTIH 3 titik",
      "lingkaran PUTIH 4 titik",
      "segitiga PUTIH 3 titik"
    ],
    "og": [
      {
        "bentuk": "lingkaran",
        "warna": "putih",
        "titik": 3
      },
      {
        "bentuk": "lingkaran",
        "warna": "hitam",
        "titik": 3
      },
      {
        "bentuk": "persegi",
        "warna": "putih",
        "titik": 3
      },
      {
        "bentuk": "lingkaran",
        "warna": "putih",
        "titik": 4
      },
      {
        "bentuk": "segitiga",
        "warna": "putih",
        "titik": 3
      }
    ],
    "j": [
      [
        "pola-sebagian",
        "Lupa aturan warna: tepat satu bangun hitam di setiap baris dan kolom."
      ],
      [
        "pola-sebagian",
        "Tidak memakai aturan bahwa setiap bangun muncul tepat sekali di setiap baris."
      ],
      [
        "salah-tanda",
        "Salah menghitung jumlah titik per baris."
      ],
      [
        "pola-sebagian",
        "Memilih bangun yang sudah muncul di baris ini."
      ]
    ],
    "jl": "1) Bangun: setiap baris memuat lingkaran, persegi, dan segitiga tepat sekali; baris 3 belum punya lingkaran. 2) Titik: jumlah titik setiap baris selalu 10, jadi 10 − 3 − 4 = 3. 3) Warna: tepat satu bangun hitam di setiap baris dan kolom; baris 3 dan kolom 3 belum punya, jadi putih.",
    "jc": "Mulai dari atribut paling cepat (bangun yang belum muncul), lalu angka titik, terakhir warna untuk membedakan dua pilihan tersisa.",
    "w": 90,
    "sumber": "bank-soal/gen/figural.mjs (PR #3), jenis matriks, benih 20261219; jawaban dihitung program",
    "pu": "Pengecoh \"lingkaran HITAM 3 titik\" paling menjebak karena bangun dan jumlah titiknya sudah benar; aturan warna mudah terlewat.",
    "kl": "Jika salah: berhenti setelah menemukan dua aturan. Pada matriks, periksa setiap atribut yang berbeda antarsel: bangun, jumlah titik, dan warna."
  },
  {
    "a": "Figural",
    "s": "Serial",
    "t": "Perhatikan Gambar 1 sampai 4. Setiap gambar berupa persegi empat kuadran berisi lingkaran, segitiga, dan panah di tengah. Jika pola berlanjut dengan aturan yang sama, gambar manakah yang tepat sebagai Gambar 7?",
    "deskripsi": "Persegi dibagi empat kuadran: kiri-atas, kanan-atas, kanan-bawah, kiri-bawah. Di tengahnya ada panah.\nGambar 1: lingkaran di kiri-atas, segitiga PUTIH di kiri-bawah, panah menunjuk kanan (timur).\nGambar 2: lingkaran di kanan-atas, segitiga PUTIH di kiri-atas, panah menunjuk bawah (selatan).\nGambar 3: lingkaran di kanan-bawah, segitiga HITAM di kanan-atas, panah menunjuk kiri (barat).\nGambar 4: lingkaran di kiri-bawah, segitiga HITAM di kanan-bawah, panah menunjuk atas (utara).\nBagaimana Gambar 7?",
    "gambar": {
      "jenis": "serial",
      "urutan": [
        {
          "label": "1",
          "sel": {
            "lingkaran": "KiA",
            "segitiga": "KiB",
            "warna": "putih",
            "panah": 90
          }
        },
        {
          "label": "2",
          "sel": {
            "lingkaran": "KaA",
            "segitiga": "KiA",
            "warna": "putih",
            "panah": 180
          }
        },
        {
          "label": "3",
          "sel": {
            "lingkaran": "KaB",
            "segitiga": "KaA",
            "warna": "hitam",
            "panah": 270
          }
        },
        {
          "label": "4",
          "sel": {
            "lingkaran": "KiB",
            "segitiga": "KaB",
            "warna": "hitam",
            "panah": 0
          }
        },
        {
          "pemisah": "…"
        },
        {
          "label": "7",
          "sel": null
        }
      ]
    },
    "o": [
      "lingkaran di kanan-bawah, segitiga HITAM di kanan-atas, panah menunjuk kiri (barat)",
      "lingkaran di kanan-bawah, segitiga PUTIH di kanan-atas, panah menunjuk kiri (barat)",
      "lingkaran di kanan-atas, segitiga HITAM di kiri-atas, panah menunjuk kiri (barat)",
      "lingkaran di kanan-bawah, segitiga HITAM di kanan-atas, panah menunjuk bawah (selatan)",
      "lingkaran di kiri-bawah, segitiga HITAM di kanan-atas, panah menunjuk kiri (barat)"
    ],
    "og": [
      {
        "lingkaran": "KaB",
        "segitiga": "KaA",
        "warna": "hitam",
        "panah": 270
      },
      {
        "lingkaran": "KaB",
        "segitiga": "KaA",
        "warna": "putih",
        "panah": 270
      },
      {
        "lingkaran": "KaA",
        "segitiga": "KiA",
        "warna": "hitam",
        "panah": 270
      },
      {
        "lingkaran": "KaB",
        "segitiga": "KaA",
        "warna": "hitam",
        "panah": 180
      },
      {
        "lingkaran": "KiB",
        "segitiga": "KaA",
        "warna": "hitam",
        "panah": 270
      }
    ],
    "j": [
      [
        "pola-sebagian",
        "Posisi dan panah benar, tetapi pola warna segitiga tidak dilacak."
      ],
      [
        "salah-urutan",
        "Posisi bangun dihitung satu langkah terlalu sedikit."
      ],
      [
        "salah-hitung",
        "Putaran panah kurang satu langkah."
      ],
      [
        "salah-urutan",
        "Lingkaran digeser satu langkah terlalu jauh."
      ]
    ],
    "jl": "1) Lingkaran bergeser 1 kuadran searah jarum jam setiap gambar; Gambar 7 di kanan-bawah. 2) Segitiga bergeser 1 kuadran searah jarum jam; Gambar 7 di kanan-atas. 3) Warna segitiga berganti setiap dua gambar; Gambar 7 HITAM. 4) Panah berputar 90° searah jarum jam; setelah 6 langkah menunjuk kiri (barat).",
    "jc": "Lacak setiap unsur dalam satu baris tersendiri dan cari periodenya (posisi 4, warna 2/3/4, panah 360° dibagi besar putaran). Lalu lompat langsung ke gambar yang ditanya.",
    "w": 90,
    "sumber": "bank-soal/gen/figural.mjs (PR #3), jenis serial, benih 20261220; jawaban dihitung program",
    "pu": "Pengecoh dengan segitiga PUTIH paling menjebak karena posisi kedua bangun dan arah panahnya sudah benar; hanya pola warna yang terlewat.",
    "kl": "Jika salah: hanya melacak sebagian unsur. Tulis satu baris per unsur (posisi lingkaran, posisi segitiga, warna, panah) lalu cari periodenya."
  },
];
