// TIU paket 01. Soal latihan buatan, bukan soal asli ujian.
import { GAMBAR_FIGURAL } from './gambar-figural.js';

export const TIU = [
  {
    id: 'TIU-01', subtes: 'TIU', aspek: 'Numerik', subaspek: 'Soal cerita multi-langkah', targetDetik: 75,
    teks: 'Sebuah toko daring memberi diskon 20% untuk semua barang, lalu diskon tambahan 10% yang dihitung dari harga setelah diskon pertama. Ongkos kirim Rp25.000 digratiskan jika total belanja setelah semua diskon minimal Rp400.000. Dina membeli barang seharga Rp500.000. Berapa yang harus Dina bayar?',
    opsi: [
      { huruf: 'A', teks: 'Rp350.000', jebakan: 'salah-hitung', alasan: 'Menjumlahkan dua diskon menjadi 30% dan lupa ongkos kirim.' },
      { huruf: 'B', teks: 'Rp360.000', jebakan: 'info-pengganggu', alasan: 'Memeriksa syarat gratis ongkir memakai harga awal Rp500.000, padahal syaratnya memakai harga setelah diskon.' },
      { huruf: 'C', teks: 'Rp375.000', jebakan: 'salah-hitung', alasan: 'Menjumlahkan dua diskon menjadi 30% (Rp350.000), lalu menambah ongkos kirim.' },
      { huruf: 'D', teks: 'Rp385.000' },
      { huruf: 'E', teks: 'Rp400.000', jebakan: 'pola-sebagian', alasan: 'Hanya menerapkan diskon pertama, lalu menganggap ongkos kirim gratis karena tepat Rp400.000.' },
    ],
    kunci: 'D',
    pembahasan: {
      jalurLengkap: '1) Diskon pertama: 500.000 × 0,8 = 400.000. 2) Diskon kedua dari harga baru: 400.000 × 0,9 = 360.000. 3) Cek syarat ongkir: 360.000 < 400.000, jadi ongkir tetap dibayar. 4) Total: 360.000 + 25.000 = Rp385.000.',
      jalurCepat: 'Diskon bertingkat 20% lalu 10% = kalikan 0,8 × 0,9 = 0,72. 500.000 × 0,72 = 360.000, langsung bandingkan dengan 400.000, tambah 25.000.',
      pengecohUtama: 'Pilihan B paling menjebak: angka 360.000 benar, tetapi syarat gratis ongkir sering dicek dengan harga awal yang memang ≥ 400.000.',
      kelemahan: 'Jika salah: membaca syarat kurang teliti (informasi pengganggu) atau keliru konsep diskon bertingkat (diskon tidak boleh dijumlahkan).',
    },
  },
  {
    id: 'TIU-02', subtes: 'TIU', aspek: 'Numerik', subaspek: 'Perbandingan kuantitatif tiga data', targetDetik: 60,
    teks: 'Diketahui P = 35% dari 180, Q = 180% dari 35, dan R = 64% dari 98. Hubungan yang tepat antara P, Q, dan R adalah ....',
    opsi: [
      { huruf: 'A', teks: 'P > Q > R', jebakan: 'salah-hitung', alasan: 'Mengira 180% dari 35 lebih kecil daripada 35% dari 180 tanpa menghitung.' },
      { huruf: 'B', teks: 'P = Q < R', jebakan: 'generalisasi', alasan: 'Menaksir 98 sebagai 100 sehingga R ≈ 64, padahal nilai sebenarnya 62,72.' },
      { huruf: 'C', teks: 'P < Q = R', jebakan: 'pola-sebagian', alasan: 'Hanya membandingkan Q dan R secara kasar tanpa menyadari P = Q.' },
      { huruf: 'D', teks: 'Hubungan tidak dapat ditentukan', jebakan: 'konsep-keliru', alasan: 'Mengira persentase dengan basis berbeda tidak bisa dibandingkan, padahal ketiganya bilangan pasti.' },
      { huruf: 'E', teks: 'P = Q > R' },
    ],
    kunci: 'E',
    pembahasan: {
      jalurLengkap: '1) P = 0,35 × 180 = 63. 2) Q = 1,8 × 35 = 63. 3) R = 0,64 × 98 = 62,72. 4) Jadi P = Q = 63 > 62,72 = R.',
      jalurCepat: 'a% dari b selalu sama dengan b% dari a, jadi P = Q tanpa hitung. Untuk R: 64% dari 98 pasti sedikit kurang dari 64% dari 100 = 64. Bandingkan dengan 63: 64 − 0,64×2 = 62,72 < 63.',
      pengecohUtama: 'Pilihan B: pembulatan 98 ke 100 membuat R tampak 64 dan lebih besar dari 63. Selisihnya hanya 1,28, cukup untuk membalik urutan.',
      kelemahan: 'Jika salah: penaksiran terlalu kasar (ketelitian) atau belum hafal sifat simetri persentase (konsep).',
    },
  },
  {
    id: 'TIU-03', subtes: 'TIU', aspek: 'Numerik', subaspek: 'Deret campuran', targetDetik: 60,
    teks: 'Tentukan dua suku berikutnya dari deret: 3, 4, 6, 8, 12, 14, 24, 22, ..., ...',
    opsi: [
      { huruf: 'A', teks: '48, 34', jebakan: 'pola-sebagian', alasan: 'Suku ganjil benar (×2), tetapi selisih suku genap (+4, +6, +8) dilanjutkan dengan +12.' },
      { huruf: 'B', teks: '32, 48', jebakan: 'salah-urutan', alasan: 'Kedua nilai benar tetapi urutannya tertukar: suku ke-9 milik deret ganjil.' },
      { huruf: 'C', teks: '48, 32' },
      { huruf: 'D', teks: '48, 26', jebakan: 'pola-sebagian', alasan: 'Menganggap suku genap selalu bertambah 4, padahal selisihnya naik 2 setiap langkah.' },
      { huruf: 'E', teks: '48, 30', jebakan: 'salah-hitung', alasan: 'Melanjutkan selisih suku genap dengan +8 lagi, bukan +10.' },
    ],
    kunci: 'C',
    pembahasan: {
      jalurLengkap: '1) Pisahkan posisi ganjil: 3, 6, 12, 24 (×2), maka suku ke-9 = 48. 2) Posisi genap: 4, 8, 14, 22 dengan selisih +4, +6, +8, maka selisih berikutnya +10 dan suku ke-10 = 32. 3) Urutan jawaban: suku ke-9 lalu ke-10 = 48, 32.',
      jalurCepat: 'Begitu deret naik-turun tidak wajar (24 lalu 22), langsung curigai dua deret selang-seling. Cari pola masing-masing, jangan pola gabungan.',
      pengecohUtama: 'Pilihan B: nilainya benar, tetapi peserta yang terburu-buru menulis hasil deret genap lebih dulu.',
      kelemahan: 'Jika salah: belum terbiasa memecah deret selang-seling (konsep) atau tergesa dalam menentukan urutan suku (ketelitian).',
    },
  },
  {
    id: 'TIU-04', subtes: 'TIU', aspek: 'Numerik', subaspek: 'Soal cerita multi-langkah', targetDetik: 90,
    teks: 'Pipa A dapat mengisi penuh sebuah bak dalam 6 jam, pipa B dalam 9 jam, sedangkan pipa C dapat mengosongkan bak penuh dalam 18 jam. Bak kosong diisi dengan pipa A dan B bersamaan selama 2 jam. Setelah itu pipa A ditutup dan pipa C dibuka, sementara pipa B tetap mengalir. Berapa jam lagi bak tersebut penuh?',
    opsi: [
      { huruf: 'A', teks: '10 jam', jebakan: 'info-pengganggu', alasan: 'Menjawab total waktu sejak awal (2 + 8), padahal yang ditanya "berapa jam lagi".' },
      { huruf: 'B', teks: '8 jam' },
      { huruf: 'C', teks: '4 jam', jebakan: 'pola-sebagian', alasan: 'Lupa bahwa pipa C ikut membuang air pada tahap kedua.' },
      { huruf: 'D', teks: '12 jam', jebakan: 'salah-hitung', alasan: 'Hanya menghitung pipa A pada tahap pertama sehingga sisa bak dianggap 2/3.' },
      { huruf: 'E', teks: '2 2/3 jam', jebakan: 'salah-tanda', alasan: 'Menjumlahkan laju pipa C, padahal pipa pembuang harus dikurangkan.' },
    ],
    kunci: 'B',
    pembahasan: {
      jalurLengkap: '1) Laju A + B = 1/6 + 1/9 = 5/18 per jam. 2) Dalam 2 jam terisi 10/18 = 5/9, sisa 4/9. 3) Laju B − C = 1/9 − 1/18 = 1/18 per jam. 4) Waktu = (4/9) ÷ (1/18) = 8 jam.',
      jalurCepat: 'Anggap volume bak = KPK(6, 9, 18) = 18 liter. Laju: A = 3, B = 2, C = −1 liter/jam. Tahap 1: 2 × 5 = 10 liter, sisa 8. Tahap 2: 2 − 1 = 1 liter/jam, jadi 8 jam.',
      pengecohUtama: 'Pilihan A: hitungannya benar sampai akhir, lalu ditambah 2 jam karena membaca pertanyaan sebagai total waktu.',
      kelemahan: 'Jika salah: tanda laju pembuang (ketelitian), lupa tahap pipa (konsep), atau salah membaca yang ditanya (pengecoh).',
    },
  },
  {
    id: 'TIU-05', subtes: 'TIU', aspek: 'Verbal', subaspek: 'Silogisme bertingkat', targetDetik: 60,
    teks: 'Premis 1: Semua pegawai yang lulus pelatihan X berhak mengikuti seleksi jabatan.\nPremis 2: Setiap pegawai bidang keuangan wajib mengikuti pelatihan X.\nPremis 3: Sebagian pegawai bidang keuangan tidak berhak mengikuti seleksi jabatan.\nKesimpulan yang pasti benar adalah ....',
    opsi: [
      { huruf: 'A', teks: 'Sebagian pegawai bidang keuangan tidak lulus pelatihan X.' },
      { huruf: 'B', teks: 'Semua pegawai bidang keuangan tidak lulus pelatihan X.', jebakan: 'generalisasi', alasan: 'Premis 3 hanya menyebut "sebagian", sehingga kesimpulan tidak boleh menjadi "semua".' },
      { huruf: 'C', teks: 'Sebagian pegawai bidang keuangan tidak mengikuti pelatihan X.', jebakan: 'info-pengganggu', alasan: 'Terjebak premis 2. Wajib mengikuti tidak sama dengan lulus, dan tidak lulus bukan berarti tidak ikut.' },
      { huruf: 'D', teks: 'Semua pegawai yang tidak lulus pelatihan X tidak berhak mengikuti seleksi jabatan.', jebakan: 'konsep-keliru', alasan: 'Ini inversi premis 1 (jika tidak p maka tidak q) yang tidak sah secara logika.' },
      { huruf: 'E', teks: 'Sebagian pegawai yang berhak mengikuti seleksi jabatan bukan pegawai bidang keuangan.', jebakan: 'konsep-keliru', alasan: 'Tidak ada premis yang menjelaskan siapa saja yang berhak. Kesimpulan ini tidak dapat diturunkan.' },
    ],
    kunci: 'A',
    pembahasan: {
      jalurLengkap: '1) Premis 1: lulus X → berhak. Kontraposisinya: tidak berhak → tidak lulus X. 2) Premis 3: sebagian pegawai keuangan tidak berhak. 3) Terapkan kontraposisi: sebagian pegawai keuangan itu tidak lulus X. 4) Premis 2 tidak diperlukan; fungsinya sebagai pengganggu.',
      jalurCepat: 'Cari premis "semua" lalu ambil kontraposisinya. Premis "sebagian" yang negatif hampir selalu dipadukan dengan kontraposisi itu.',
      pengecohUtama: 'Pilihan C: kata "wajib mengikuti" membuat pikiran melompat ke "tidak mengikuti", padahal premis membahas kelulusan.',
      kelemahan: 'Jika salah: belum otomatis memakai kontraposisi (konsep) atau terpancing premis yang tidak relevan (pengecoh).',
    },
  },
  {
    id: 'TIU-06', subtes: 'TIU', aspek: 'Verbal', subaspek: 'Penalaran analitis', targetDetik: 90,
    teks: 'Enam pegawai (P, Q, R, S, T, U) dijadwalkan piket Senin sampai Sabtu, satu orang per hari. Syaratnya: (1) P piket sebelum S, tetapi tidak pada hari yang berurutan. (2) Q piket tepat sehari setelah T. (3) R tidak piket hari Senin maupun Sabtu. (4) U piket hari Rabu. (5) Jika S piket hari Jumat, R piket hari Kamis.\nJika T piket hari Senin, siapakah yang piket hari Jumat?',
    opsi: [
      { huruf: 'A', teks: 'S', jebakan: 'pola-sebagian', alasan: 'Mengabaikan syarat "tidak berurutan" sehingga menempatkan P Kamis dan S Jumat.' },
      { huruf: 'B', teks: 'P', jebakan: 'salah-urutan', alasan: 'Menempatkan P Jumat dan S Sabtu tanpa sadar keduanya berurutan.' },
      { huruf: 'C', teks: 'Q', jebakan: 'info-pengganggu', alasan: 'Lupa bahwa syarat 2 sudah mengunci Q di hari Selasa.' },
      { huruf: 'D', teks: 'R' },
      { huruf: 'E', teks: 'T', jebakan: 'konsep-keliru', alasan: 'Tidak memakai premis tambahan "T piket Senin" yang diberikan pada pertanyaan.' },
    ],
    kunci: 'D',
    pembahasan: {
      jalurLengkap: '1) T Senin, jadi Q Selasa (syarat 2). 2) U Rabu (syarat 4). 3) Sisa P, R, S untuk Kamis, Jumat, Sabtu. R tidak boleh Sabtu. 4) P sebelum S dan tidak berurutan: satu-satunya kemungkinan P Kamis dan S Sabtu. 5) R mengisi Jumat. Syarat 5 tidak aktif karena S tidak di Jumat.',
      jalurCepat: 'Kunci dulu hari yang pasti (Senin, Selasa, Rabu), lalu uji tiga slot sisa. Syarat "tidak berurutan" di tiga slot berurutan langsung memaksa P di slot pertama dan S di slot terakhir.',
      pengecohUtama: 'Pilihan A: banyak peserta membaca "P sebelum S" tetapi melewatkan "tidak berurutan".',
      kelemahan: 'Jika salah: membaca syarat berlapis kurang teliti, atau tidak mulai dari informasi yang paling mengunci (strategi).',
    },
  },
  {
    id: 'TIU-07', subtes: 'TIU', aspek: 'Verbal', subaspek: 'Penalaran induktif', targetDetik: 75,
    teks: 'Data tiga tahun dari 12 puskesmas menunjukkan: 8 puskesmas yang menerapkan pendaftaran daring mencatat penurunan waktu tunggu 30 sampai 45%, sedangkan 4 puskesmas tanpa pendaftaran daring tidak mengalami perubahan. Dari 8 puskesmas tersebut, 6 juga menambah tenaga administrasi pada periode yang sama. Dua puskesmas sisanya tidak menambah tenaga, tetapi waktu tunggunya tetap turun.\nKesimpulan yang paling kuat didukung data adalah ....',
    opsi: [
      { huruf: 'A', teks: 'Pendaftaran daring pasti menurunkan waktu tunggu di semua puskesmas.', jebakan: 'generalisasi', alasan: 'Sampel 12 puskesmas tidak cukup untuk kata "pasti" dan "semua".' },
      { huruf: 'B', teks: 'Pendaftaran daring kemungkinan berkontribusi menurunkan waktu tunggu, tetapi besar pengaruhnya belum dapat dipisahkan dari penambahan tenaga administrasi.' },
      { huruf: 'C', teks: 'Penambahan tenaga administrasi adalah penyebab utama turunnya waktu tunggu.', jebakan: 'info-pengganggu', alasan: 'Dua puskesmas tanpa tambahan tenaga tetap turun, jadi tenaga bukan satu-satunya atau penyebab utama yang terbukti.' },
      { huruf: 'D', teks: 'Pendaftaran daring tidak berpengaruh karena sebagian besar puskesmas juga menambah tenaga.', jebakan: 'konsep-keliru', alasan: 'Adanya faktor lain tidak menghapus pengaruh. Dua puskesmas tanpa tambahan tenaga justru mendukung pengaruh daring.' },
      { huruf: 'E', teks: 'Puskesmas tanpa pendaftaran daring memberikan pelayanan yang lebih buruk.', jebakan: 'tampak-normatif', alasan: 'Data hanya tentang waktu tunggu, bukan mutu pelayanan secara keseluruhan.' },
    ],
    kunci: 'B',
    pembahasan: {
      jalurLengkap: '1) Pola: daring diikuti penurunan, tanpa daring tidak ada penurunan. 2) Ada faktor pengganggu: 6 dari 8 juga menambah tenaga. 3) Pembanding penting: 2 puskesmas daring tanpa tambahan tenaga tetap turun, jadi daring kemungkinan berpengaruh. 4) Kesimpulan terkuat adalah yang mengakui kontribusi tanpa mengklaim kepastian.',
      jalurCepat: 'Dalam penalaran induktif, coret pilihan yang memakai kata mutlak (pasti, semua, tidak berpengaruh) dan yang membahas hal di luar data. Biasanya tersisa satu pilihan yang berhati-hati.',
      pengecohUtama: 'Pilihan C tampak cerdas karena menyorot faktor pengganggu, tetapi mengabaikan dua data pembanding.',
      kelemahan: 'Jika salah: belum terbiasa membedakan korelasi dan sebab-akibat, atau mudah tergiur kesimpulan mutlak (konsep).',
    },
  },
  {
    id: 'TIU-08', subtes: 'TIU', aspek: 'Figural', subaspek: 'Serial', targetDetik: 90,
    teks: 'Perhatikan Gambar 1 sampai 3. Setiap gambar adalah persegi berkuadran berisi lingkaran, segitiga, dan panah di tengah. Pola berlanjut dengan aturan yang sama. Gambar manakah yang tepat sebagai Gambar 6?',
    deskripsi: 'Sebuah persegi dibagi menjadi empat kuadran: kiri-atas (KiA), kanan-atas (KaA), kanan-bawah (KaB), dan kiri-bawah (KiB). Di tengahnya ada sebuah panah.\nGambar 1: lingkaran di KiA, segitiga PUTIH di KiB, panah menunjuk ke atas (utara).\nGambar 2: lingkaran di KaA, segitiga HITAM di KaB, panah menunjuk timur laut.\nGambar 3: lingkaran di KaB, segitiga PUTIH di KaA, panah menunjuk timur.\nPola berlanjut dengan aturan yang sama. Bagaimana Gambar 6?',
    opsi: [
      { huruf: 'A', teks: 'Lingkaran di KaA, segitiga HITAM di KaB, panah menunjuk timur laut', jebakan: 'pola-sebagian', alasan: 'Menganggap semua unsur berulang tiap 4 gambar (Gambar 6 = Gambar 2), padahal panah baru kembali setelah 8 gambar.' },
      { huruf: 'B', teks: 'Lingkaran di KaA, segitiga PUTIH di KaB, panah menunjuk barat daya', jebakan: 'pola-sebagian', alasan: 'Posisi dan panah benar, tetapi warna segitiga (berganti tiap gambar) tidak dilacak.' },
      { huruf: 'C', teks: 'Lingkaran di KaB, segitiga HITAM di KaA, panah menunjuk barat daya', jebakan: 'salah-urutan', alasan: 'Salah menghitung langkah posisi (berhenti satu langkah terlalu jauh).' },
      { huruf: 'D', teks: 'Lingkaran di KaA, segitiga HITAM di KaB, panah menunjuk tenggara', jebakan: 'salah-tanda', alasan: 'Arah putaran panah dibalik (berlawanan jarum jam) atau langkahnya kurang dihitung.' },
      { huruf: 'E', teks: 'Lingkaran di KaA, segitiga HITAM di KaB, panah menunjuk barat daya' },
    ],
    kunci: 'E',
    pembahasan: {
      jalurLengkap: '1) Lingkaran bergeser 1 kuadran searah jarum jam dan kembali setiap 4 gambar. Gambar 6 sama dengan Gambar 2: KaA. 2) Segitiga bergeser 1 kuadran berlawanan jarum jam (KiB → KaB → KaA → KiA → KiB) dan juga berulang tiap 4 gambar: Gambar 6 = KaB. 3) Warna segitiga berganti tiap gambar: gambar genap hitam. 4) Panah berputar 45° searah jarum jam: Gambar 6 = 5 × 45° = 225° dari utara, yaitu barat daya.',
      jalurCepat: 'Pisahkan aturan berperiode 4 (posisi), periode 2 (warna), dan periode 8 (panah). Gambar 6: posisi = Gambar 2, warna = genap (hitam), panah = 225° (barat daya).',
      pengecohUtama: 'Pilihan A: menyalin Gambar 2 karena posisi memang sama, padahal panah punya periode berbeda.',
      kelemahan: 'Jika salah: hanya melacak sebagian aturan. Biasakan menulis satu baris per unsur.',
    },
  },
  {
    id: 'TIU-09', subtes: 'TIU', aspek: 'Figural', subaspek: 'Analogi gambar', targetDetik: 75,
    teks: 'Hubungan gambar P dengan Q sama dengan hubungan gambar R dengan gambar yang dicari. Gambar manakah yang tepat?',
    deskripsi: 'Gambar P: persegi besar berisi 3 segitiga kecil HITAM, dengan garis diagonal dari kiri-atas ke kanan-bawah.\nGambar Q: segitiga besar berisi 4 segitiga kecil PUTIH, dengan garis diagonal dari kanan-atas ke kiri-bawah.\nGambar R: segilima besar berisi 2 lingkaran kecil PUTIH, dengan garis horizontal.\nP berhubungan dengan Q seperti R berhubungan dengan ....',
    opsi: [
      { huruf: 'A', teks: 'Segienam besar berisi 3 lingkaran kecil HITAM, garis vertikal', jebakan: 'salah-tanda', alasan: 'Jumlah sisi bangun luar ditambah 1, padahal pada P → Q berkurang 1.' },
      { huruf: 'B', teks: 'Persegi besar berisi 3 lingkaran kecil PUTIH, garis vertikal', jebakan: 'pola-sebagian', alasan: 'Lupa aturan pembalikan warna isi.' },
      { huruf: 'C', teks: 'Persegi besar berisi 3 lingkaran kecil HITAM, garis vertikal' },
      { huruf: 'D', teks: 'Persegi besar berisi 3 lingkaran kecil HITAM, garis horizontal', jebakan: 'pola-sebagian', alasan: 'Lupa bahwa garis diputar 90°.' },
      { huruf: 'E', teks: 'Persegi besar berisi 1 lingkaran kecil HITAM, garis vertikal', jebakan: 'salah-tanda', alasan: 'Jumlah isi dikurangi 1, padahal P → Q bertambah 1.' },
    ],
    kunci: 'C',
    pembahasan: {
      jalurLengkap: '1) Bangun luar: 4 sisi → 3 sisi (berkurang 1). Segilima → persegi. 2) Jumlah isi: 3 → 4 (bertambah 1). 2 → 3. 3) Warna isi dibalik: hitam → putih, maka putih → hitam. 4) Garis diputar 90°: diagonal "\\" menjadi "/", horizontal menjadi vertikal.',
      jalurCepat: 'Ada empat atribut yang berubah, cek satu per satu dan coret pilihan. Atribut warna dan garis saja sudah menyisakan A, C, dan E. Bentuk luar mencoret A, jumlah isi mencoret E.',
      pengecohUtama: 'Pilihan A: arah perubahan sisi dibalik. Pilihan B dan D masing-masing hanya melewatkan satu aturan.',
      kelemahan: 'Jika salah: melacak atribut tidak sistematis. Biasakan membuat daftar atribut (bentuk, jumlah, warna, orientasi).',
    },
  },
  {
    id: 'TIU-10', subtes: 'TIU', aspek: 'Figural', subaspek: 'Penalaran matriks', targetDetik: 90,
    teks: 'Perhatikan matriks 3 × 3 berikut. Setiap sel berisi bangun berwarna dengan sejumlah titik. Gambar manakah yang tepat untuk mengisi tanda tanya?',
    deskripsi: 'Matriks 3 × 3 berisi bangun dengan sejumlah titik di dalamnya dan warna tertentu (dibaca per baris, kiri ke kanan):\nBaris 1: Lingkaran HITAM 1 titik | Persegi PUTIH 2 titik | Segitiga PUTIH 3 titik\nBaris 2: Persegi PUTIH 2 titik | Segitiga HITAM 3 titik | Lingkaran PUTIH 5 titik\nBaris 3: Segitiga PUTIH 4 titik | Lingkaran PUTIH 1 titik | ?\nBangun yang tepat untuk mengisi tanda tanya adalah ....',
    opsi: [
      { huruf: 'A', teks: 'Persegi PUTIH 5 titik', jebakan: 'pola-sebagian', alasan: 'Lupa aturan warna: tepat satu bangun hitam di setiap baris dan kolom.' },
      { huruf: 'B', teks: 'Segitiga HITAM 5 titik', jebakan: 'pola-sebagian', alasan: 'Tidak memakai aturan bahwa setiap bangun muncul sekali di tiap baris.' },
      { huruf: 'C', teks: 'Persegi HITAM 3 titik', jebakan: 'salah-tanda', alasan: 'Mengurangkan titik (4 − 1), padahal kolom 3 = kolom 1 + kolom 2.' },
      { huruf: 'D', teks: 'Persegi HITAM 5 titik' },
      { huruf: 'E', teks: 'Lingkaran HITAM 5 titik', jebakan: 'info-pengganggu', alasan: 'Meniru pola bangun dari kolom 3 baris 2, padahal lingkaran sudah ada di baris 3.' },
    ],
    kunci: 'D',
    pembahasan: {
      jalurLengkap: '1) Bangun: tiap baris memuat lingkaran, persegi, dan segitiga tepat sekali. Baris 3 belum punya persegi. 2) Titik: kolom 3 = kolom 1 + kolom 2 (1+2=3, 2+3=5), jadi 4+1 = 5. 3) Warna: tepat satu bangun hitam per baris dan per kolom. Baris 3 dan kolom 3 belum punya hitam, jadi bangun ini hitam.',
      jalurCepat: 'Cek atribut yang paling cepat (bangun yang belum muncul di baris), lalu angka titik. Sisa dua pilihan dibedakan oleh warna.',
      pengecohUtama: 'Pilihan A paling menjebak karena bangun dan jumlah titik sudah benar. Aturan warna mudah terlewat karena tidak berpola urut.',
      kelemahan: 'Jika salah: berhenti setelah menemukan dua aturan. Pada matriks, selalu cek setiap atribut yang berbeda antar sel.',
    },
  },
];

// Pasang gambar ke soal figural. Deskripsi teks tetap dipakai sebagai teks alternatif.
for (const q of TIU) {
  const g = GAMBAR_FIGURAL[q.id];
  if (!g) continue;
  q.gambar = g.soal;
  for (const o of q.opsi) o.gambar = g.opsi[o.huruf];
}
