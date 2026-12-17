// Paket HOTS harian 001, bagian TKP (20 soal). Ditulis oleh Claude, latihan buatan, bukan soal asli ujian.
// Format tulis: o = [teks, skor 1–5, alasan skor]. Perakit mengacak urutan opsi.
// dl: dilema yang diuji. p: pola skor 5. r: rumus aspek. cc: cara tercepat.

const RUMUS = {
  'Pelayanan publik': 'Layani sesuai aturan + cari jalan keluar untuk warga + komunikasikan dengan jelas.',
  'Jejaring kerja': 'Bangun kerja sama yang saling menguntungkan + jaga komunikasi + selesaikan tujuan bersama.',
  'Sosial budaya': 'Hormati perbedaan + bersikap adil + rekatkan kelompok, bukan memihak.',
  'Adaptasi terhadap perkembangan TIK': 'Pelajari dan manfaatkan teknologi + jaga keamanan data + bantu orang lain beradaptasi.',
  Profesionalisme: 'Tuntaskan tugas sesuai standar + tanggung jawab atas kesalahan + terus belajar.',
  Antiradikalisme: 'Tolak kekerasan dan intoleransi + verifikasi informasi + lapor lewat jalur resmi + dialog.',
};

const tkp = (a, dl, t, o, p, cc) => ({ a, dl, t, o, p, r: RUMUS[a], cc });

export default [
  // ---------- Pelayanan publik (4) ----------
  tkp('Pelayanan publik', 'Aturan vs empati',
    'Seorang warga lanjut usia datang ke loket Anda 10 menit sebelum layanan tutup untuk mengurus akta kematian suaminya. Salah satu dokumen yang dibawanya ternyata fotokopi, padahal aturan meminta dokumen asli untuk diperlihatkan. Rumahnya jauh dari kantor.\nSikap Anda ....',
    [
      ['Menerima berkas yang sudah lengkap, menjelaskan dokumen asli yang perlu diperlihatkan, lalu menawarkan agar dokumen asli bisa ditunjukkan lewat layanan jemput bola atau dikirim keluarganya tanpa harus mengantre ulang', 5, 'Tetap patuh aturan, tetapi aktif mencari jalan keluar yang meringankan warga.'],
      ['Menerima berkas yang sudah ada dan meminta warga kembali besok dengan membawa dokumen asli tanpa perlu mengantre dari awal', 4, 'Patuh aturan dan meringankan antrean, tetapi belum mencari cara agar warga tidak perlu datang jauh lagi.'],
      ['Memproses berkas memakai fotokopi saja karena kasihan kepada warga tersebut', 2, 'Empati, tetapi melanggar aturan verifikasi dokumen.'],
      ['Menjelaskan bahwa berkas belum lengkap dan meminta warga datang lagi kapan saja', 3, 'Sesuai aturan, tetapi pasif dan tidak meringankan warga.'],
      ['Menolak berkas karena layanan hampir tutup', 1, 'Menolak dengan alasan waktu padahal layanan masih buka.'],
    ],
    'Patuh aturan sambil aktif mencari cara yang paling meringankan warga.',
    'Coret dulu opsi yang melanggar aturan dan yang menolak. Dari dua opsi tersisa yang sama-sama patuh, pilih yang paling sedikit membebani warga.'),

  tkp('Pelayanan publik', 'Kecepatan vs ketelitian',
    'Antrean layanan sedang panjang. Seorang warga mengeluh dengan suara keras bahwa ia sudah menunggu dua jam, padahal dalam sistem tercatat ia baru datang 40 menit lalu. Warga lain mulai ikut menggerutu.\nSikap Anda ....',
    [
      ['Menyapa warga itu dengan tenang, meminta maaf, menunjukkan perkiraan giliran dari sistem, dan menjelaskan situasi antrean kepada semua yang menunggu', 5, 'Menenangkan, transparan, dan berbicara kepada seluruh antrean.'],
      ['Menyapa warga itu dengan tenang, meminta maaf atas antrean yang panjang, lalu menunjukkan nomor antreannya beserta perkiraan waktu gilirannya di layar sistem', 4, 'Baik dan transparan, tetapi belum meredakan keresahan warga lain.'],
      ['Mengatakan bahwa catatan sistem menunjukkan ia baru menunggu 40 menit', 2, 'Benar secara data, tetapi defensif dan bisa memanaskan suasana.'],
      ['Mendahulukan warga itu agar suasana cepat tenang', 1, 'Tidak adil bagi warga lain yang mengantre lebih dulu.'],
      ['Meminta petugas keamanan menenangkan warga tersebut', 3, 'Bisa meredakan, tetapi melempar tanggung jawab komunikasi layanan.'],
    ],
    'Tenang, minta maaf, transparan dengan data, dan jaga keadilan antrean bagi semua.',
    'Opsi yang adil bagi semua warga dan transparan dengan data biasanya skor 5. Mendahulukan yang marah selalu skor rendah.'),

  tkp('Pelayanan publik', 'Prosedur vs inisiatif',
    'Warga sering salah mengisi formulir permohonan izin usaha sehingga banyak berkas dikembalikan. Atasan tidak pernah meminta Anda memperbaiki hal ini.\nSikap Anda ....',
    [
      ['Mencatat kesalahan yang paling sering terjadi, menyusun contoh pengisian dan panduan singkat, lalu mengusulkannya kepada atasan untuk dipasang di loket dan situs', 5, 'Inisiatif berbasis data dan tetap lewat persetujuan atasan.'],
      ['Menyusun contoh pengisian formulir dan menempelkannya di loket Anda sendiri', 4, 'Inisiatif baik, tetapi tanpa data dan tanpa melibatkan atasan sehingga dampaknya terbatas.'],
      ['Membantu memperbaiki formulir setiap warga yang salah mengisi di loket', 3, 'Menolong, tetapi tidak menyelesaikan akar masalah.'],
      ['Tetap mengembalikan berkas yang salah karena memang begitu prosedurnya', 2, 'Sesuai prosedur, tetapi pasif terhadap masalah yang berulang.'],
      ['Mengganti sendiri isian formulir warga agar berkas langsung bisa diproses', 1, 'Mengubah data warga tanpa hak dan berisiko salah.'],
    ],
    'Perbaiki akar masalah layanan dengan data dan lewat jalur yang sah.',
    'Bila masalahnya berulang, skor 5 hampir selalu opsi yang memperbaiki sistem, bukan yang menolong satu per satu.'),

  tkp('Pelayanan publik', 'Kelompok rentan',
    'Seorang warga penyandang tunarungu datang untuk membuat KTP elektronik. Ia tampak kesulitan memahami penjelasan lisan petugas sebelumnya, dan kantor Anda belum punya juru bahasa isyarat.\nSikap Anda ....',
    [
      ['Berkomunikasi lewat tulisan atau layar ponsel, memastikan setiap langkah dipahami, lalu mengusulkan pelatihan bahasa isyarat dasar bagi petugas', 5, 'Melayani saat itu juga dan memperbaiki layanan ke depan.'],
      ['Berkomunikasi lewat tulisan di kertas atau layar ponsel, lalu memastikan setiap langkah pembuatan KTP elektronik dipahami sebelum melanjutkan ke tahap berikutnya', 4, 'Melayani dengan baik, tetapi belum memikirkan perbaikan layanan.'],
      ['Meminta warga datang lagi bersama anggota keluarga yang bisa menerjemahkan', 2, 'Membebani warga dan menunda layanan.'],
      ['Menjelaskan lebih pelan dan lebih keras agar warga bisa membaca gerak bibir', 3, 'Ada usaha, tetapi belum tentu efektif dan kurang peka.'],
      ['Melayani warga lain lebih dulu sampai ada petugas yang bisa bahasa isyarat', 1, 'Mengabaikan hak layanan yang setara.'],
    ],
    'Layani kelompok rentan setara saat itu juga, lalu perbaiki layanan agar lebih inklusif.',
    'Untuk kelompok rentan: opsi yang melayani hari itu juga tanpa membebani warga dan memperbaiki layanan ke depan adalah skor 5.'),

  // ---------- Jejaring kerja (3) ----------
  tkp('Jejaring kerja', 'Ego sektoral',
    'Program dinas Anda membutuhkan data penerima bantuan dari dinas sosial. Permintaan resmi Anda sudah dua minggu belum dijawab, sementara tenggat program tinggal seminggu.\nSikap Anda ....',
    [
      ['Menghubungi pejabat terkait di dinas sosial, menanyakan kendalanya, dan menawarkan bantuan teknis agar data bisa dikirim tepat waktu sesuai ketentuan berbagi data', 5, 'Proaktif, memahami kendala mitra, dan tetap sesuai ketentuan.'],
      ['Menghubungi pejabat terkait di dinas sosial dan mengingatkan tenggat program dengan sopan', 4, 'Proaktif dan sopan, tetapi belum mencari tahu kendala dan menawarkan bantuan.'],
      ['Melaporkan kepada atasan bahwa dinas sosial lambat sehingga program terancam gagal', 2, 'Melempar masalah tanpa berusaha membangun komunikasi.'],
      ['Memakai data penerima bantuan tahun lalu yang masih tersimpan', 1, 'Data lama tidak akurat dan bisa merugikan penerima.'],
      ['Mengirim surat permintaan kedua dan menunggu jawaban', 3, 'Sesuai prosedur, tetapi pasif menghadapi tenggat.'],
    ],
    'Proaktif membangun komunikasi, memahami kendala mitra, dan menawarkan bantuan.',
    'Dalam jejaring kerja, skor 5 = mendekati mitra + mencari tahu kendala + menawarkan solusi. Menyalahkan mitra skor rendah.'),

  tkp('Jejaring kerja', 'Kredit bersama',
    'Proyek digitalisasi arsip yang Anda pimpin berhasil berkat dukungan besar dari tim perpustakaan daerah. Pimpinan meminta Anda memaparkan keberhasilan itu di depan kepala daerah.\nSikap Anda ....',
    [
      ['Memaparkan hasilnya dengan menyebut peran tim perpustakaan secara jelas, dan mengajak perwakilan mereka ikut menjelaskan bagian yang mereka kerjakan', 5, 'Jujur soal kontribusi dan memperkuat hubungan kerja.'],
      ['Memaparkan hasilnya dan menyebut dukungan tim perpustakaan daerah di slide penutup, lengkap dengan nama setiap anggota tim yang terlibat dalam proyek', 4, 'Mengakui kontribusi mitra, tetapi belum memberi mereka ruang tampil.'],
      ['Memaparkan hasil sebagai keberhasilan tim Anda karena Anda pemimpin proyeknya', 1, 'Mengambil kredit orang lain dan merusak kepercayaan.'],
      ['Meminta tim perpustakaan saja yang memaparkan karena mereka paling banyak bekerja', 3, 'Rendah hati, tetapi menghindari tanggung jawab sebagai pemimpin proyek.'],
      ['Memaparkan hasilnya secara umum tanpa membahas siapa yang mengerjakan apa', 2, 'Tidak salah, tetapi mengabaikan pengakuan bagi mitra.'],
    ],
    'Akui kontribusi mitra secara terbuka dan beri mereka ruang.',
    'Cari opsi yang menyebut mitra secara jelas sekaligus tetap menjalankan peran sendiri.'),

  tkp('Jejaring kerja', 'Beda pendapat antartim',
    'Dalam rapat lintas bidang, tim lain menolak usulan jadwal sosialisasi yang Anda susun karena bentrok dengan kegiatan mereka. Rapat menjadi tegang.\nSikap Anda ....',
    [
      ['Meminta tim tersebut menjelaskan jadwal mereka, lalu bersama-sama mencari tanggal yang memenuhi target kedua kegiatan', 5, 'Mendengar dan mencari solusi bersama untuk tujuan kedua pihak.'],
      ['Menawarkan dua tanggal alternatif yang tidak bentrok menurut perkiraan Anda', 4, 'Solutif, tetapi belum menggali kebutuhan tim lain.'],
      ['Mempertahankan jadwal yang Anda susun karena sudah disetujui atasan, lalu meminta tim lain menyesuaikan kegiatan mereka sendiri', 2, 'Kaku dan memperuncing konflik.'],
      ['Menyerahkan keputusan sepenuhnya kepada pimpinan rapat', 3, 'Netral, tetapi melepas peran dalam mencari solusi.'],
      ['Membatalkan sosialisasi agar tidak menimbulkan masalah', 1, 'Mengorbankan tugas demi menghindari konflik.'],
    ],
    'Gali kebutuhan pihak lain dan cari solusi bersama yang memenuhi tujuan kedua pihak.',
    'Skor 5 jejaring: dengarkan dulu, lalu cari solusi bersama. Opsi "menawarkan alternatif sendiri" biasanya skor 4.'),

  // ---------- Sosial budaya (3) ----------
  tkp('Sosial budaya', 'Keberagaman di kantor',
    'Rekan baru di unit Anda berasal dari daerah lain dan sering menjadi bahan candaan karena logat bicaranya. Ia tidak pernah protes, tetapi mulai jarang ikut berbincang.\nSikap Anda ....',
    [
      ['Mengajak rekan baru itu terlibat dalam pekerjaan dan obrolan, serta mengingatkan rekan lain secara pribadi bahwa candaan itu bisa menyakiti', 5, 'Merangkul yang tersisih dan meluruskan perilaku tanpa mempermalukan.'],
      ['Mengingatkan rekan-rekan secara pribadi agar berhenti menjadikan logat sebagai candaan', 4, 'Menghentikan masalah, tetapi belum merangkul rekan baru.'],
      ['Ikut tertawa agar suasana tetap akrab', 1, 'Memperkuat perundungan.'],
      ['Menyarankan rekan baru melatih logat agar tidak menjadi bahan candaan', 2, 'Menyalahkan korban atas perbedaan budayanya.'],
      ['Membiarkan saja karena rekan baru itu tidak pernah protes, dan candaan soal logat dianggap hal biasa di lingkungan kantor yang akrab seperti unit Anda', 3, 'Tidak ikut menyakiti, tetapi abai terhadap dampaknya.'],
    ],
    'Hormati perbedaan, rangkul yang tersisih, dan luruskan perilaku tanpa mempermalukan.',
    'Bila ada yang tersisih karena perbedaan, skor 5 merangkul korban sekaligus meluruskan pelaku dengan cara santun.'),

  tkp('Sosial budaya', 'Adat vs aturan',
    'Anda bertugas di desa yang punya tradisi musyawarah adat sebelum keputusan penting. Program pembangunan dari kabupaten harus dimulai minggu depan, tetapi musyawarah adat baru bisa digelar dua minggu lagi.\nSikap Anda ....',
    [
      ['Menemui tetua adat untuk menjelaskan program dan tenggatnya, lalu bersama mencari cara agar musyawarah bisa dipercepat atau tahap awal yang tidak menyentuh tanah adat bisa dimulai lebih dulu', 5, 'Menghormati adat sambil tetap mengupayakan target program.'],
      ['Melaporkan kendala adat kepada kabupaten dan mengusulkan penyesuaian jadwal sampai musyawarah selesai', 4, 'Menghormati adat dan komunikatif, tetapi belum berusaha mencari jalan tengah dengan tetua.'],
      ['Memulai program sesuai jadwal karena program pemerintah lebih penting daripada adat', 1, 'Mengabaikan nilai lokal dan berisiko menimbulkan penolakan.'],
      ['Menunda program tanpa memberi tahu kabupaten sampai musyawarah digelar', 2, 'Menghormati adat, tetapi tidak transparan.'],
      ['Meminta kepala desa saja yang memutuskan', 3, 'Melibatkan tokoh lokal, tetapi melepas peran Anda.'],
    ],
    'Hormati kearifan lokal dan cari jalan tengah yang tetap menjaga tujuan program.',
    'Opsi yang menemui tokoh adat dan mencari jalan tengah biasanya skor 5. Memaksakan program tanpa adat atau menunda diam-diam berskor rendah.'),

  tkp('Sosial budaya', 'Netralitas',
    'Menjelang hari raya keagamaan, dua kelompok warga berbeda agama meminta izin memakai balai desa pada hari yang sama. Anda pegawai kantor desa yang mengatur jadwal balai.\nSikap Anda ....',
    [
      ['Mempertemukan kedua perwakilan, menjelaskan jadwal yang tersedia, dan menyepakati pembagian waktu atau tanggal secara adil', 5, 'Adil, transparan, dan mempertemukan kedua kelompok.'],
      ['Memberikan kepada yang mendaftar lebih dulu dan membantu kelompok lain mencari tempat lain', 4, 'Adil menurut aturan, tetapi kesempatan dialog belum dipakai.'],
      ['Memberikan kepada kelompok yang jumlah anggotanya lebih banyak', 1, 'Diskriminatif berdasarkan besar kelompok.'],
      ['Menolak kedua permintaan agar tidak ada kelompok yang merasa dibedakan, lalu menyarankan keduanya mencari tempat lain di luar desa', 2, 'Menghindari konflik dengan merugikan semua pihak.'],
      ['Meminta kepala desa yang memutuskan', 3, 'Tidak salah, tetapi tidak mengambil peran.'],
    ],
    'Bersikap netral dan adil, serta mempertemukan pihak-pihak yang berbeda.',
    'Skor 5 sosial budaya hampir selalu mempertemukan kedua pihak secara adil. Memilih berdasarkan jumlah anggota selalu skor 1.'),

  // ---------- Adaptasi terhadap perkembangan TIK (3) ----------
  tkp('Adaptasi terhadap perkembangan TIK', 'Sistem baru',
    'Kantor Anda beralih ke aplikasi surat elektronik. Beberapa pegawai senior masih mencetak surat lalu memindainya karena kesulitan memakai fitur tanda tangan elektronik.\nSikap Anda ....',
    [
      ['Menawarkan pendampingan langsung bagi pegawai yang kesulitan dan menyusun panduan bergambar singkat', 5, 'Membantu orang lain beradaptasi secara langsung dan berkelanjutan.'],
      ['Membagikan tautan video tutorial resmi tentang tanda tangan elektronik kepada pegawai yang masih kesulitan', 4, 'Membantu, tetapi kurang menyentuh kesulitan nyata mereka.'],
      ['Mengerjakan sendiri tanda tangan elektronik untuk mereka agar cepat', 1, 'Menyalahgunakan akses dan menyalahi keamanan.'],
      ['Melaporkan pegawai yang belum memakai sistem baru kepada atasan', 2, 'Menegur tanpa membantu.'],
      ['Membiarkan saja karena sistem lama masih bisa dipakai', 3, 'Tidak merugikan langsung, tetapi menghambat perubahan.'],
    ],
    'Kuasai teknologi baru dan bantu rekan beradaptasi, dengan menjaga keamanan akses.',
    'Dalam adaptasi TIK, skor 5 = membantu orang lain memakai teknologi dengan benar. Opsi yang memakai akses orang lain selalu skor terendah.'),

  tkp('Adaptasi terhadap perkembangan TIK', 'Keamanan data',
    'Anda menerima pesan WhatsApp dari nomor tak dikenal yang mengaku petugas TI pusat. Ia meminta Anda mengirim kode OTP yang baru masuk ke ponsel Anda untuk "pembaruan akun kepegawaian".\nSikap Anda ....',
    [
      ['Tidak mengirim kode, memverifikasi lewat kontak resmi bagian TI, dan melaporkan nomor itu', 5, 'Melindungi akun dan membantu mencegah korban lain.'],
      ['Tidak mengirim kode dan memblokir nomor tersebut', 4, 'Aman bagi diri sendiri, tetapi belum melaporkan agar rekan lain waspada.'],
      ['Mengirim kode karena pengirim menyebut nama instansi pusat', 1, 'Membuka akses akun kepada penipu.'],
      ['Membalas pesan dan meminta pengirim membuktikan identitasnya sebagai petugas TI pusat sebelum memberikan kode', 2, 'Masih melayani penipu dan berisiko terbujuk.'],
      ['Mengabaikan pesan tersebut', 3, 'Aman, tetapi pasif.'],
    ],
    'Jaga kerahasiaan data, verifikasi lewat jalur resmi, dan laporkan agar orang lain terlindungi.',
    'Untuk keamanan data: tidak memberi data + verifikasi resmi + lapor = skor 5. Opsi yang hanya melindungi diri sendiri skor 4.'),

  tkp('Adaptasi terhadap perkembangan TIK', 'Memanfaatkan teknologi',
    'Unit Anda masih merekap 1.200 data permohonan per bulan secara manual dari formulir kertas ke lembar kerja, sehingga sering terjadi salah ketik dan laporan terlambat.\nSikap Anda ....',
    [
      ['Mengusulkan formulir daring yang langsung tersimpan ke lembar kerja, menyiapkan uji coba kecil, dan memastikan data pribadi pemohon tersimpan aman', 5, 'Memanfaatkan teknologi untuk akar masalah, diuji dulu, dan memperhatikan keamanan data.'],
      ['Mengusulkan formulir daring kepada atasan', 4, 'Gagasan tepat, tetapi belum siap dijalankan dan belum memikirkan keamanan data.'],
      ['Membuat sendiri formulir daring dengan akun pribadi dan langsung membagikannya ke warga', 2, 'Cepat, tetapi tanpa persetujuan dan berisiko terhadap data warga.'],
      ['Meminta tambahan pegawai untuk mengetik data', 3, 'Menambah kapasitas, tetapi tidak menyelesaikan akar masalah.'],
      ['Melanjutkan cara manual dengan lebih teliti', 1, 'Tidak berubah walau masalah terus berulang.'],
    ],
    'Pakai teknologi untuk menyelesaikan akar masalah, lewat jalur resmi, dan jaga keamanan data.',
    'Cari opsi yang menyebut teknologi + uji coba atau rencana + keamanan data. Inisiatif teknologi yang memakai akun pribadi atau tanpa izin skor rendah.'),

  // ---------- Profesionalisme (4) ----------
  tkp('Profesionalisme', 'Mengakui kesalahan',
    'Anda baru sadar bahwa data yang Anda kirim ke dinas lain kemarin keliru di beberapa baris. Belum ada yang menyadarinya, dan data itu akan dipakai untuk rapat besok pagi.\nSikap Anda ....',
    [
      ['Segera mengirim data yang sudah diperbaiki, memberi tahu penerima bagian mana yang berubah, dan menginformasikannya kepada atasan', 5, 'Bertanggung jawab, transparan, dan cepat sebelum data dipakai.'],
      ['Segera mengirim data yang sudah diperbaiki kepada penerima dan memberi tahu bagian mana saja yang berubah agar rapat besok memakai data yang benar', 4, 'Bertanggung jawab, tetapi atasan belum diberi tahu.'],
      ['Mengirim data perbaikan tanpa penjelasan agar tidak terlihat salah', 2, 'Memperbaiki, tetapi tidak transparan dan membingungkan penerima.'],
      ['Menunggu sampai ada yang bertanya baru memperbaikinya', 1, 'Membiarkan data salah dipakai.'],
      ['Memperbaiki data di arsip Anda sendiri untuk laporan berikutnya', 3, 'Ada perbaikan, tetapi rapat besok tetap memakai data salah.'],
    ],
    'Akui dan perbaiki kesalahan secepatnya secara terbuka kepada pihak yang terdampak.',
    'Skor 5 profesionalisme hampir selalu memuat: perbaiki segera + jelaskan + beri tahu atasan. Opsi tanpa penjelasan skor rendah.'),

  tkp('Profesionalisme', 'Beban kerja',
    'Atasan memberi Anda tugas baru yang mendesak, padahal dua laporan lain juga jatuh tempo pada hari yang sama. Anda tidak mungkin menyelesaikan ketiganya dengan mutu yang baik.\nSikap Anda ....',
    [
      ['Menyampaikan kondisi beban kerja kepada atasan dengan perkiraan waktu tiap tugas, lalu meminta keputusan prioritas', 5, 'Jujur, berbasis data, dan menyelesaikan masalah bersama atasan.'],
      ['Mengerjakan tugas baru lebih dulu karena diberikan langsung oleh atasan, lalu memberi tahu bahwa laporan lain akan terlambat', 4, 'Komunikatif, tetapi menentukan prioritas sendiri tanpa diskusi.'],
      ['Mengerjakan ketiganya secepat mungkin walaupun hasilnya kurang teliti', 2, 'Tepat waktu, tetapi mutu dikorbankan.'],
      ['Menolak tugas baru karena masih ada pekerjaan lain', 1, 'Tidak kooperatif.'],
      ['Meminta rekan mengerjakan salah satu laporan tanpa memberi tahu atasan', 3, 'Mencari bantuan, tetapi tidak transparan.'],
    ],
    'Komunikasikan beban kerja secara jujur dengan data dan sepakati prioritas.',
    'Ketika tugas bertumpuk, skor 5 = bicara dengan atasan membawa data dan meminta prioritas, bukan menolak atau mengorbankan mutu.'),

  tkp('Profesionalisme', 'Pengembangan diri',
    'Instansi Anda mulai memakai analisis data untuk perencanaan anggaran. Anda belum menguasainya, sementara rekan-rekan yang lebih muda sudah cukup mahir.\nSikap Anda ....',
    [
      ['Mengikuti pelatihan yang tersedia, belajar dari rekan yang mahir, dan langsung mempraktikkannya pada tugas kecil', 5, 'Belajar aktif dari banyak sumber dan langsung diterapkan.'],
      ['Mengikuti pelatihan resmi yang disediakan instansi', 4, 'Belajar, tetapi belum memanfaatkan rekan dan praktik langsung.'],
      ['Menyerahkan tugas analisis data kepada rekan yang lebih muda karena mereka lebih cepat, sementara Anda mengerjakan tugas administrasi lainnya', 2, 'Menghindari pengembangan diri.'],
      ['Menunggu sampai ada perintah wajib mengikuti pelatihan', 3, 'Bersedia, tetapi pasif.'],
      ['Tetap memakai cara lama karena selama ini hasilnya baik', 1, 'Menolak berkembang.'],
    ],
    'Belajar aktif dan terus meningkatkan kompetensi sesuai kebutuhan tugas.',
    'Bila soal tentang kompetensi yang belum dikuasai, skor 5 = belajar aktif dari beberapa sumber dan langsung praktik.'),

  tkp('Profesionalisme', 'Tekanan pihak luar',
    'Seorang kenalan yang mengaku dekat dengan pejabat tinggi meminta Anda mempercepat proses izinnya di luar urutan antrean. Ia menyebut nama pejabat itu berkali-kali.\nSikap Anda ....',
    [
      ['Menjelaskan dengan sopan bahwa izinnya diproses sesuai urutan dan standar waktu, lalu memberinya cara memantau status permohonan', 5, 'Tegas pada aturan, santun, dan tetap melayani.'],
      ['Menjelaskan dengan sopan bahwa semua izin, termasuk miliknya, diproses sesuai urutan antrean dan tidak bisa didahulukan karena kedekatan dengan pejabat', 4, 'Tegas dan santun, tetapi belum membantu ia memantau prosesnya.'],
      ['Mempercepat prosesnya karena takut berurusan dengan pejabat tersebut', 1, 'Tunduk pada tekanan dan melanggar keadilan layanan.'],
      ['Meminta konfirmasi langsung kepada pejabat yang disebut', 2, 'Membuka ruang intervensi yang tidak semestinya.'],
      ['Menghindari kenalan itu dan meminta rekan lain yang menangani', 3, 'Tidak melanggar, tetapi menghindar.'],
    ],
    'Tetap pada standar layanan yang sama bagi semua orang, disampaikan dengan santun.',
    'Tekanan "orang dalam": opsi yang tegas pada aturan dan tetap memberi pelayanan baik adalah skor 5.'),

  // ---------- Antiradikalisme (3) ----------
  tkp('Antiradikalisme', 'Konten di grup',
    'Di grup WhatsApp alumni, seorang anggota membagikan video yang menyebut pemerintah sebagai musuh agama dan mengajak "melawan dengan segala cara". Beberapa anggota menyukai video itu.\nSikap Anda ....',
    [
      ['Menyampaikan di grup bahwa ajakan kekerasan tidak dibenarkan, meminta pengunggah menghapusnya, dan melaporkan konten itu ke kanal aduan resmi', 5, 'Menolak terbuka, mencegah penyebaran, dan memakai jalur resmi.'],
      ['Melaporkan konten itu ke kanal aduan resmi dan menyimpan tangkapan layarnya sebagai bukti, tanpa menanggapinya di grup alumni agar tidak memicu perdebatan', 4, 'Memakai jalur resmi, tetapi anggota grup tidak mendapat penyeimbang.'],
      ['Keluar dari grup agar tidak terlibat', 3, 'Menjaga diri, tetapi membiarkan konten menyebar.'],
      ['Membalas dengan kata-kata kasar kepada pengunggah', 2, 'Menolak, tetapi memicu permusuhan.'],
      ['Diam saja karena grup itu bukan grup kantor', 1, 'Abai terhadap ajakan kekerasan.'],
    ],
    'Tolak ajakan kekerasan secara terbuka dan santun, cegah penyebaran, lalu laporkan lewat jalur resmi.',
    'Ajakan kekerasan: pilih opsi yang menolak secara santun + mencegah penyebaran + melapor resmi.'),

  tkp('Antiradikalisme', 'Rekan berubah sikap',
    'Seorang rekan kerja belakangan sering menolak bekerja sama dengan pegawai yang berbeda keyakinan dan menyebut mereka "tidak layak dipercaya". Ia juga mulai menyebarkan selebaran dari kelompok yang tidak dikenal.\nSikap Anda ....',
    [
      ['Mengajak rekan itu berbincang secara pribadi untuk memahami perubahan sikapnya, lalu menyampaikan kekhawatiran Anda kepada atasan bila sikap intoleran itu berlanjut', 5, 'Mendekati dengan dialog dan tetap memakai jalur resmi bila perlu.'],
      ['Menyampaikan kekhawatiran tentang perilaku rekan itu kepada atasan', 4, 'Memakai jalur resmi, tetapi belum mencoba dialog.'],
      ['Menjauhi rekan tersebut agar tidak terpengaruh', 3, 'Melindungi diri, tetapi membiarkan masalah berkembang.'],
      ['Menyebarkan cerita tentang rekan itu kepada pegawai lain', 1, 'Memicu stigma dan perpecahan.'],
      ['Membuang semua selebaran yang ia bagikan tanpa bicara kepadanya', 2, 'Mencegah sebagian penyebaran, tetapi tidak menyentuh persoalan.'],
    ],
    'Dekati dengan dialog, tetap waspada, dan gunakan jalur resmi bila intoleransi berlanjut.',
    'Gejala intoleransi pada rekan: skor 5 menggabungkan dialog pribadi dan kesiapan melapor resmi.'),

  tkp('Antiradikalisme', 'Informasi provokatif',
    'Beredar pesan berantai bahwa sebuah rumah ibadah di kecamatan Anda akan diserang malam ini oleh kelompok tertentu. Warga mulai berkumpul dan sebagian membawa senjata tajam.\nSikap Anda ....',
    [
      ['Menghubungi aparat keamanan dan tokoh lintas agama, memeriksa kebenaran kabar itu, dan mengajak warga tidak terpancing serta tidak bertindak sendiri', 5, 'Verifikasi, libatkan aparat dan tokoh, dan cegah tindakan main hakim sendiri.'],
      ['Melapor kepada aparat keamanan agar mereka menangani kerumunan', 4, 'Jalur resmi, tetapi belum mencegah provokasi di tengah warga.'],
      ['Meneruskan pesan itu kepada keluarga agar mereka berhati-hati', 1, 'Ikut menyebarkan kabar yang belum diverifikasi.'],
      ['Ikut berjaga bersama warga yang membawa senjata tajam di sekitar rumah ibadah agar kelompok yang disebut dalam pesan berantai itu tidak berani datang', 2, 'Peduli, tetapi berisiko memicu bentrokan.'],
      ['Pulang dan menunggu kabar resmi', 3, 'Aman, tetapi pasif dalam situasi genting.'],
    ],
    'Verifikasi informasi, libatkan aparat dan tokoh masyarakat, serta cegah tindakan main hakim sendiri.',
    'Kabar provokatif: skor 5 = cek kebenaran + aparat + tokoh + menenangkan warga. Meneruskan kabar selalu skor 1.'),
];
