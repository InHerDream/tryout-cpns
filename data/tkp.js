// TKP paket 01. Soal latihan buatan, bukan soal asli ujian.
export const TKP = [
  {
    id: 'TKP-01', subtes: 'TKP', aspek: 'Pelayanan publik', dilema: 'Empati vs aturan',
    teks: 'Seorang warga lansia tiba di loket kantor Anda sepuluh menit setelah layanan ditutup. Ia membutuhkan legalisasi dokumen untuk pencairan dana pensiun besok pagi, dan rumahnya jauh. Sistem antrean sudah ditutup dan rekan-rekan mulai berkemas. Apa yang Anda lakukan?',
    opsi: [
      { huruf: 'A', teks: 'Menjelaskan jam layanan dengan sopan dan memintanya datang kembali besok.', skor: 2 },
      { huruf: 'B', teks: 'Menjadwalkannya sebagai antrean pertama besok pagi dan memberikan nomor kontak agar ia bisa menghubungi Anda.', skor: 4 },
      { huruf: 'C', teks: 'Memproses dokumennya di luar sistem tanpa sepengetahuan atasan agar warga tidak kecewa.', skor: 1 },
      { huruf: 'D', teks: 'Menyarankannya mencoba layanan legalisasi daring tanpa memastikan apakah layanan itu tersedia untuk dokumennya.', skor: 3 },
      { huruf: 'E', teks: 'Memeriksa apakah ada mekanisme layanan prioritas bagi lansia atau kebutuhan mendesak. Jika ada, meminta izin atasan untuk melayaninya sesuai prosedur. Jika tidak ada, menjadwalkannya sebagai antrean pertama besok sebelum jam pencairan.', skor: 5 },
    ],
    pembahasan: {
      alasanSkor: {
        A: 'Sesuai aturan, tetapi pasif dan tidak mencari solusi atas kebutuhan mendesak warga.',
        B: 'Solutif dan peduli, tetapi tidak menggali dulu kemungkinan layanan prioritas yang sah hari itu.',
        C: 'Niat baik, tetapi melanggar prosedur dan tidak akuntabel.',
        D: 'Memberi alternatif, tetapi tanpa memastikan, sehingga berisiko menyesatkan.',
        E: 'Proaktif mencari jalan yang sah lebih dulu, lalu menyiapkan cadangan yang tetap memenuhi kebutuhan warga.',
      },
      polaSkor5: 'Mencari solusi terbaik bagi warga di dalam aturan: cek mekanisme resmi, minta izin bila perlu, dan siapkan alternatif yang menjamin kebutuhan terpenuhi.',
      rumus: 'Pelayanan publik: "aturan tetap, solusi tetap dicari". Cek mekanisme resmi dulu, baru alternatif.',
    },
  },
  {
    id: 'TKP-02', subtes: 'TKP', aspek: 'Jejaring kerja', dilema: 'Kecepatan vs hubungan antarinstansi',
    teks: 'Unit Anda membutuhkan data dari dinas lain untuk laporan yang harus diserahkan kepada pimpinan dalam tiga hari. Surat permintaan data sudah dikirim dua minggu lalu, tetapi belum ada tanggapan. Rekan Anda menyarankan agar pimpinan langsung menegur kepala dinas tersebut. Apa yang Anda lakukan?',
    opsi: [
      { huruf: 'A', teks: 'Menggunakan data tahun lalu tanpa keterangan agar laporan selesai tepat waktu.', skor: 1 },
      { huruf: 'B', teks: 'Meminta pimpinan menegur kepala dinas tersebut sesuai saran rekan.', skor: 3 },
      { huruf: 'C', teks: 'Menghubungi langsung penanggung jawab data di dinas tersebut, menjelaskan kebutuhan dan tenggat, menawarkan bantuan format atau teknis, lalu menyepakati jadwal serah terima secara tertulis.', skor: 5 },
      { huruf: 'D', teks: 'Menunggu sambil melaporkan kepada pimpinan bahwa keterlambatan disebabkan dinas lain.', skor: 2 },
      { huruf: 'E', teks: 'Mengirim surat susulan dengan tenggat yang jelas, lalu menindaklanjutinya melalui telepon kepada penanggung jawab data.', skor: 4 },
    ],
    pembahasan: {
      alasanSkor: {
        A: 'Melanggar akurasi dan kejujuran laporan.',
        B: 'Bisa efektif, tetapi menaikkan masalah ke pimpinan sebelum upaya langsung dan berisiko merusak hubungan.',
        C: 'Membangun komunikasi langsung, memudahkan pihak lain, dan mengikat kesepakatan. Ini kolaboratif sekaligus tegas.',
        D: 'Pasif dan cenderung menyalahkan.',
        E: 'Proaktif dan tertib, tetapi masih satu arah tanpa menawarkan bantuan atau kesepakatan bersama.',
      },
      polaSkor5: 'Mendekati langsung pihak terkait, memahami kendala mereka, menawarkan bantuan, dan menyepakati komitmen yang jelas.',
      rumus: 'Jejaring kerja: "dekati, bantu, sepakati". Eskalasi ke pimpinan adalah langkah terakhir.',
    },
  },
  {
    id: 'TKP-03', subtes: 'TKP', aspek: 'Sosial budaya', dilema: 'Target vs adat setempat',
    teks: 'Anda ditempatkan di daerah yang masyarakatnya memutuskan segala hal melalui musyawarah adat yang memakan waktu beberapa minggu. Program imunisasi dari pusat harus dimulai bulan ini dan membutuhkan dukungan tokoh adat agar warga mau datang. Atasan menekankan target cakupan harus tercapai. Apa yang Anda lakukan?',
    opsi: [
      { huruf: 'A', teks: 'Mengikuti musyawarah adat sesuai tata caranya dan melaporkan kepada atasan bahwa target kemungkinan mundur.', skor: 4 },
      { huruf: 'B', teks: 'Menjalankan program sesuai jadwal dan menjelaskan kepada tokoh adat setelah program berjalan.', skor: 2 },
      { huruf: 'C', teks: 'Meminta kepala desa mewakili Anda dalam musyawarah adat.', skor: 3 },
      { huruf: 'D', teks: 'Melaporkan tokoh adat sebagai penghambat program kepada atasan.', skor: 1 },
      { huruf: 'E', teks: 'Menemui tokoh adat lebih dulu, mengikuti tata cara musyawarah dengan materi penjelasan yang mudah dipahami, sambil menyiapkan logistik secara paralel agar program bisa langsung berjalan begitu disepakati.', skor: 5 },
    ],
    pembahasan: {
      alasanSkor: {
        A: 'Menghormati adat dan jujur kepada atasan, tetapi tidak berupaya menjaga target.',
        B: 'Mengabaikan adat sehingga berisiko ditolak warga.',
        C: 'Ada upaya, tetapi melepas peran Anda dalam membangun kepercayaan.',
        D: 'Memandang budaya sebagai musuh. Ini merusak hubungan.',
        E: 'Menghormati adat sekaligus mengelola waktu secara cerdas agar tujuan program tetap tercapai.',
      },
      polaSkor5: 'Menghormati nilai dan tata cara setempat sambil mencari cara kreatif agar tujuan kerja tetap tercapai.',
      rumus: 'Sosial budaya: "hormati adatnya, kejar tujuannya". Jalankan keduanya secara paralel.',
    },
  },
  {
    id: 'TKP-04', subtes: 'TKP', aspek: 'Adaptasi TIK', dilema: 'Membantu rekan vs keamanan data',
    teks: 'Kantor Anda mulai mewajibkan aplikasi persuratan elektronik. Seorang rekan senior kesulitan memakainya dan meminta Anda menyimpan kata sandinya agar Anda bisa mengurus surat-suratnya. Ia merasa terlalu tua untuk belajar aplikasi baru. Apa yang Anda lakukan?',
    opsi: [
      { huruf: 'A', teks: 'Mendampingi rekan senior secara langsung sampai ia mampu memakai akunnya sendiri.', skor: 4 },
      { huruf: 'B', teks: 'Menyarankannya menghubungi tim TI kantor.', skor: 3 },
      { huruf: 'C', teks: 'Menerima kata sandi dan mengurus suratnya karena ia senior dan sedang kesulitan.', skor: 1 },
      { huruf: 'D', teks: 'Mendampingi rekan senior memakai akunnya sendiri, membuat panduan singkat langkah demi langkah, dan mengusulkan sesi pelatihan bagi pegawai lain yang juga kesulitan.', skor: 5 },
      { huruf: 'E', teks: 'Menolak karena itu bukan tugas Anda.', skor: 2 },
    ],
    pembahasan: {
      alasanSkor: {
        A: 'Membantu dan aman, tetapi manfaatnya hanya untuk satu orang.',
        B: 'Mengarahkan ke pihak yang tepat, tetapi kurang peduli.',
        C: 'Melanggar keamanan akun. Berbagi kata sandi dilarang dalam tata kelola TIK.',
        D: 'Aman, memberdayakan, dan memperluas manfaat bagi organisasi.',
        E: 'Tidak peduli dan tidak kolaboratif.',
      },
      polaSkor5: 'Mendukung pemanfaatan TIK secara aman, memberdayakan orang lain agar mandiri, dan mendorong perbaikan bagi organisasi.',
      rumus: 'TIK: "jangan ambil alih akunnya, ajari dan sebarkan". Keamanan data tidak boleh ditawar.',
    },
  },
  {
    id: 'TKP-05', subtes: 'TKP', aspek: 'Profesionalisme', dilema: 'Reputasi pribadi vs kejujuran',
    teks: 'Anda menemukan kesalahan input data pada laporan anggaran yang sudah Anda kirim kepada pimpinan kemarin. Kesalahannya kecil, tetapi mengubah total kebutuhan anggaran salah satu kegiatan. Belum ada yang menyadarinya, dan laporan itu akan dipakai dalam rapat lusa. Apa yang Anda lakukan?',
    opsi: [
      { huruf: 'A', teks: 'Menunggu apakah ada yang menanyakan sebelum rapat.', skor: 2 },
      { huruf: 'B', teks: 'Segera memberi tahu pimpinan, mengirim ralat beserta penjelasan dampaknya, lalu menambahkan langkah pengecekan agar kesalahan serupa tidak terulang.', skor: 5 },
      { huruf: 'C', teks: 'Diam-diam mengganti berkas di sistem tanpa memberi tahu siapa pun.', skor: 1 },
      { huruf: 'D', teks: 'Segera memberi tahu pimpinan dan mengirim versi laporan yang sudah diperbaiki.', skor: 4 },
      { huruf: 'E', teks: 'Mencatat kesalahan tersebut dan memperbaikinya pada laporan periode berikutnya.', skor: 3 },
    ],
    pembahasan: {
      alasanSkor: {
        A: 'Pasif dan berisiko rapat memakai data keliru.',
        B: 'Jujur, cepat, menjelaskan dampak, dan mencegah kesalahan berulang.',
        C: 'Tidak transparan dan merusak jejak dokumen.',
        D: 'Jujur dan cepat, tetapi tidak menjelaskan dampak dan tidak mencegah pengulangan.',
        E: 'Ada niat memperbaiki, tetapi terlambat untuk rapat lusa.',
      },
      polaSkor5: 'Bertanggung jawab atas kesalahan sendiri secara terbuka, cepat, lengkap, dan disertai perbaikan sistem.',
      rumus: 'Profesionalisme: "akui, perbaiki, cegah". Skor 5 selalu punya langkah pencegahan.',
    },
  },
  {
    id: 'TKP-06', subtes: 'TKP', aspek: 'Antiradikalisme', dilema: 'Pertemanan vs kesetiaan pada dasar negara',
    teks: 'Di grup percakapan kantor, seorang rekan yang dikenal ramah membagikan tulisan yang menyebut Pancasila tidak sah dan mengajak pegawai tidak mengikuti upacara bendera. Beberapa anggota grup memberi tanda suka, sementara yang lain diam. Anda cukup dekat dengan rekan tersebut. Apa yang Anda lakukan?',
    opsi: [
      { huruf: 'A', teks: 'Mengabaikannya karena setiap orang bebas berpendapat.', skor: 2 },
      { huruf: 'B', teks: 'Keluar dari grup agar tidak terlibat.', skor: 3 },
      { huruf: 'C', teks: 'Menegur rekan tersebut secara pribadi dan melaporkannya kepada atasan.', skor: 4 },
      { huruf: 'D', teks: 'Meneruskan tulisan itu ke grup lain untuk didiskusikan.', skor: 1 },
      { huruf: 'E', teks: 'Mengajak rekan tersebut berbicara secara pribadi dengan santun disertai rujukan resmi, lalu melaporkan konten itu kepada atasan atau unit berwenang sesuai aturan, sambil tetap menjaga hubungan baik.', skor: 5 },
    ],
    pembahasan: {
      alasanSkor: {
        A: 'Membiarkan paham yang menolak dasar negara menyebar.',
        B: 'Menghindar dan tidak mencegah penyebaran.',
        C: 'Tegas dan sesuai aturan, tetapi tanpa upaya meluruskan secara dialogis.',
        D: 'Ikut menyebarkan konten bermasalah.',
        E: 'Meluruskan dengan dialog, melapor sesuai aturan, dan tetap menjaga hubungan.',
      },
      polaSkor5: 'Menolak paham anti-Pancasila secara tegas melalui jalur resmi, tetapi tetap dialogis dan tidak memusuhi orangnya.',
      rumus: 'Antiradikalisme: "luruskan orangnya, laporkan kontennya". Tegas pada paham, santun pada pribadi.',
    },
  },
  {
    id: 'TKP-07', subtes: 'TKP', aspek: 'Pelayanan publik', dilema: 'Kecepatan vs prosedur',
    teks: 'Antrean layanan administrasi kependudukan sangat panjang hingga warga mulai mengeluh di media sosial. Atasan meminta Anda mempercepat layanan dengan melewati tahap verifikasi data untuk berkas yang tampak lengkap. Anda tahu verifikasi itu mencegah data ganda dan pemalsuan. Apa yang Anda lakukan?',
    opsi: [
      { huruf: 'A', teks: 'Mengikuti perintah atasan dan melewati verifikasi untuk semua berkas.', skor: 1 },
      { huruf: 'B', teks: 'Melewati verifikasi hanya untuk berkas yang benar-benar tampak lengkap.', skor: 2 },
      { huruf: 'C', teks: 'Tetap melakukan verifikasi sesuai prosedur sambil memisahkan antrean berdasarkan kelengkapan berkas.', skor: 4 },
      { huruf: 'D', teks: 'Menjelaskan risiko kepada atasan, mengusulkan percepatan yang tetap sesuai prosedur seperti membuka meja verifikasi tambahan dan memisahkan antrean berkas lengkap, lalu langsung menjalankannya bila disetujui.', skor: 5 },
      { huruf: 'E', teks: 'Tetap melakukan verifikasi seperti biasa.', skor: 3 },
    ],
    pembahasan: {
      alasanSkor: {
        A: 'Melanggar prosedur yang melindungi kepentingan publik.',
        B: 'Tetap melanggar, hanya lebih sedikit.',
        C: 'Taat prosedur dan inisiatif mempercepat, tetapi tidak mengomunikasikan risiko kepada atasan.',
        D: 'Taat prosedur, komunikatif kepada atasan, dan memberi solusi percepatan yang sah.',
        E: 'Taat, tetapi tidak menjawab masalah antrean.',
      },
      polaSkor5: 'Menolak jalan pintas yang melanggar prosedur dengan cara komunikatif, lalu menawarkan percepatan yang tetap sah.',
      rumus: 'Pelayanan cepat: "percepat prosesnya, jangan potong prosedurnya". Komunikasikan risiko kepada atasan.',
    },
  },
  {
    id: 'TKP-08', subtes: 'TKP', aspek: 'Profesionalisme', dilema: 'Loyalitas pertemanan vs kerahasiaan',
    teks: 'Anda menjadi anggota tim penilai seleksi promosi jabatan. Sehari sebelum pengumuman, sahabat Anda yang menjadi peserta meminta bocoran nilainya agar ia bisa "menyiapkan mental". Ia berjanji tidak akan memberi tahu siapa pun. Apa yang Anda lakukan?',
    opsi: [
      { huruf: 'A', teks: 'Menolak dengan tegas sambil menjelaskan kewajiban menjaga kerahasiaan.', skor: 4 },
      { huruf: 'B', teks: 'Memberi tahu nilainya karena ia sahabat dan pengumuman tinggal sehari lagi.', skor: 1 },
      { huruf: 'C', teks: 'Mengatakan bahwa Anda tidak tahu nilainya.', skor: 3 },
      { huruf: 'D', teks: 'Memberi gambaran umum tanpa menyebut angka.', skor: 2 },
      { huruf: 'E', teks: 'Menolak dengan santun sambil menjelaskan kewajiban kerahasiaan, memberi dukungan moral, dan menyarankannya menunggu pengumuman resmi serta memakai mekanisme sanggah bila ada keberatan.', skor: 5 },
    ],
    pembahasan: {
      alasanSkor: {
        A: 'Tegas dan benar, tetapi kurang menjaga hubungan dan tidak memberi arahan.',
        B: 'Melanggar kerahasiaan dan keadilan seleksi.',
        C: 'Menjaga rahasia, tetapi dengan berbohong.',
        D: 'Tetap membocorkan informasi.',
        E: 'Menjaga kerahasiaan, jujur, peduli pada sahabat, dan menunjukkan jalur resmi.',
      },
      polaSkor5: 'Memegang aturan tanpa kompromi, tetapi disampaikan dengan empati dan disertai jalan keluar yang sah.',
      rumus: 'Loyalitas vs integritas: "tolak permintaannya, bukan orangnya". Tunjukkan jalur resmi.',
    },
  },
];
