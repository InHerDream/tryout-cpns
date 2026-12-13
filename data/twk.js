// TWK paket 01. Soal latihan buatan, bukan soal asli ujian.
// Rujukan pasal dan fakta sejarah ditandai untuk diverifikasi di sumber resmi.
const V = '(verifikasi di sumber resmi)';

export const TWK = [
  {
    id: 'TWK-01', subtes: 'TWK', aspek: 'Nasionalisme',
    teks: 'Pemerintah kabupaten menerima tawaran investor asing untuk merevitalisasi pasar tradisional menjadi pusat belanja modern. Dalam rancangan awal, hampir seluruh kios diisi merek luar negeri dan pedagang lama hanya diberi kompensasi uang. Warga terbelah antara yang mendukung karena pasar akan lebih bersih dan yang menolak karena khawatir kehilangan mata pencaharian. Anda adalah analis kebijakan di dinas perdagangan.\nTindakan manakah yang paling sesuai dengan nilai nasionalisme?',
    opsi: [
      { huruf: 'A', teks: 'Merekomendasikan penolakan investasi asing agar pasar tetap sepenuhnya dikelola oleh warga lokal.', jebakan: 'tampak-normatif', alasan: 'Terdengar membela bangsa, tetapi menolak kerja sama secara total mencerminkan nasionalisme sempit (chauvinisme).' },
      { huruf: 'B', teks: 'Merekomendasikan agar kerja sama tetap berjalan dengan syarat porsi kios bagi pedagang lama dan UMKM lokal serta ruang bagi produk dalam negeri.' },
      { huruf: 'C', teks: 'Merekomendasikan penerimaan rancangan apa adanya karena pendapatan daerah akan meningkat dan pasar menjadi lebih tertata.', jebakan: 'konsep-keliru', alasan: 'Mengutamakan keuntungan finansial dan mengabaikan kepentingan ekonomi rakyat sendiri (cenderung kosmopolitan).' },
      { huruf: 'D', teks: 'Menyerahkan keputusan sepenuhnya kepada hasil pemungutan suara warga sekitar pasar.', jebakan: 'tampak-normatif', alasan: 'Partisipasi warga penting, tetapi analis kebijakan tetap wajib memberi rekomendasi yang melindungi kepentingan nasional.' },
      { huruf: 'E', teks: 'Mengadakan kampanye "Bangga Belanja Produk Lokal" di sekitar pasar tanpa mengubah rancangan kerja sama.', jebakan: 'pola-sebagian', alasan: 'Kampanye baik, tetapi tidak menyentuh akar masalah dalam rancangan kebijakan.' },
    ],
    kunci: 'B',
    pembahasan: {
      dasar: 'Nasionalisme Indonesia adalah nasionalisme Pancasila: cinta tanah air yang terbuka terhadap kerja sama internasional, tetapi tetap mengutamakan kepentingan bangsa, termasuk ekonomi rakyat. Ini sejalan dengan semangat Pasal 33 UUD 1945 tentang perekonomian yang disusun sebagai usaha bersama ' + V + '.',
      alasanSalah: { A: 'Chauvinisme: menutup diri dari kerja sama.', C: 'Mengabaikan perlindungan ekonomi rakyat.', D: 'Melepas tanggung jawab profesional analis.', E: 'Simbolis dan tidak mengubah kebijakan.' },
      kataKunci: '"Investor asing", "hampir seluruh kios merek luar negeri", dan "pedagang lama hanya diberi kompensasi". Kombinasi ini menuntut jawaban yang tetap terbuka tetapi melindungi rakyat.',
      ringkasan: 'Nasionalisme Pancasila menolak dua ekstrem: chauvinisme yang menutup diri dan kosmopolitanisme yang melupakan kepentingan bangsa. Jawaban terbaik biasanya "tetap bekerja sama, dengan syarat yang melindungi rakyat sendiri".',
    },
  },
  {
    id: 'TWK-02', subtes: 'TWK', aspek: 'Nasionalisme',
    teks: 'Sebuah video dari warganet negara lain viral karena mengklaim batik sebagai budaya asli negaranya dan meremehkan Indonesia. Di grup percakapan kantor, beberapa rekan mengajak membalas dengan kata-kata kasar dan menyebarkan data pribadi pembuat video. Sebagian lain berpendapat ASN sebaiknya tidak ikut campur urusan media sosial.\nPernyataan manakah yang paling sesuai dengan nilai nasionalisme?',
    opsi: [
      { huruf: 'A', teks: '"Kita harus membalas lebih keras agar mereka jera dan tidak meremehkan Indonesia lagi."', jebakan: 'tampak-normatif', alasan: 'Semangat membela bangsa disalurkan dengan cara melanggar etika dan hukum (chauvinisme).' },
      { huruf: 'B', teks: '"Sebaiknya kita diam saja karena ini bukan urusan pekerjaan kita sebagai ASN."', jebakan: 'konsep-keliru', alasan: 'Sikap apatis. ASN tetap warga negara yang dapat membela budaya bangsa dengan cara santun.' },
      { huruf: 'C', teks: '"Mari kita serukan boikot semua produk dari negara tersebut sampai mereka meminta maaf."', jebakan: 'generalisasi', alasan: 'Menyamaratakan satu warganet dengan seluruh negara dan berpotensi merusak hubungan baik.' },
      { huruf: 'D', teks: '"Mari bagikan informasi resmi bahwa batik Indonesia telah diakui UNESCO, dengan bahasa yang santun, dan laporkan konten yang melanggar ketentuan platform."' },
      { huruf: 'E', teks: '"Pemerintah harus segera memanggil duta besar negara tersebut untuk meminta klarifikasi."', jebakan: 'tampak-normatif', alasan: 'Berlebihan untuk unggahan individu dan bukan kewenangan rekan kerja di grup.' },
    ],
    kunci: 'D',
    pembahasan: {
      dasar: 'UNESCO menetapkan Batik Indonesia sebagai Warisan Budaya Takbenda pada 2 Oktober 2009, yang kemudian diperingati sebagai Hari Batik Nasional ' + V + '. Nasionalisme ditunjukkan dengan menjaga kehormatan bangsa melalui cara beradab, berbasis fakta, dan taat hukum.',
      alasanSalah: { A: 'Membalas kasar dan doxing melanggar hukum dan etika.', B: 'Apatis terhadap kehormatan budaya bangsa.', C: 'Generalisasi dan tidak proporsional.', E: 'Tidak proporsional dan di luar kewenangan.' },
      kataKunci: '"Kata-kata kasar", "menyebarkan data pribadi", dan "tidak ikut campur". Soal menguji jalan tengah: aktif membela, tetapi dengan fakta dan santun.',
      ringkasan: 'Membela kehormatan bangsa dilakukan dengan fakta dan cara yang beradab, bukan dengan amarah. Pilih jawaban yang aktif, berbasis data resmi, dan sesuai hukum.',
    },
  },
  {
    id: 'TWK-03', subtes: 'TWK', aspek: 'Integritas',
    teks: 'Anda adalah anggota kelompok kerja pemilihan penyedia untuk proyek renovasi gedung kantor. Setelah dokumen penawaran dibuka, Anda mengetahui bahwa salah satu peserta adalah perusahaan milik kakak ipar Anda. Penawaran perusahaan itu sah dan harganya paling rendah. Tidak ada anggota lain yang mengetahui hubungan keluarga tersebut.\nTindakan manakah yang paling sesuai dengan nilai integritas?',
    opsi: [
      { huruf: 'A', teks: 'Menyatakan potensi konflik kepentingan secara tertulis kepada pimpinan dan tidak ikut mengevaluasi penawaran tersebut, sementara proses tetap berjalan sesuai aturan.' },
      { huruf: 'B', teks: 'Tetap mengevaluasi secara objektif karena penawarannya sah dan harganya memang paling rendah.', jebakan: 'tampak-normatif', alasan: 'Objektivitas tidak cukup. Hubungan keluarga tetap menimbulkan konflik kepentingan yang wajib diungkap.' },
      { huruf: 'C', teks: 'Meminta kakak ipar menarik penawarannya agar tidak menimbulkan kecurigaan.', jebakan: 'konsep-keliru', alasan: 'Merugikan hak peserta yang sah dan justru mencampuri proses dari luar.' },
      { huruf: 'D', teks: 'Mencari alasan administratif untuk menggugurkan penawaran tersebut agar Anda terhindar dari tuduhan.', jebakan: 'konsep-keliru', alasan: 'Menyalahgunakan wewenang dan diskriminatif. Ini juga pelanggaran integritas.' },
      { huruf: 'E', teks: 'Memberi tahu ketua kelompok kerja secara lisan dan tetap ikut menilai bersama anggota lain.', jebakan: 'pola-sebagian', alasan: 'Sudah mengungkap, tetapi tidak tertulis dan tetap terlibat dalam penilaian.' },
    ],
    kunci: 'A',
    pembahasan: {
      dasar: 'UU No. 30 Tahun 2014 tentang Administrasi Pemerintahan mengatur larangan bagi pejabat yang berpotensi memiliki konflik kepentingan untuk menetapkan atau melakukan keputusan, termasuk karena hubungan kekerabatan (Pasal 42 dan 43) ' + V + '. Etika pengadaan barang/jasa pemerintah juga mewajibkan menghindari dan mencegah pertentangan kepentingan (Perpres No. 16 Tahun 2018, Pasal 7) ' + V + '.',
      alasanSalah: { B: 'Benturan kepentingan tetap ada walau niatnya objektif.', C: 'Merugikan peserta sah.', D: 'Penyalahgunaan wewenang.', E: 'Pengungkapan tidak tuntas dan tetap terlibat.' },
      kataKunci: '"Kakak ipar", "tidak ada yang mengetahui", dan "harga paling rendah". Kata terakhir adalah umpan agar Anda merasa sah ikut menilai.',
      ringkasan: 'Konflik kepentingan diatasi dengan mengungkap secara tertulis lalu menarik diri dari keputusan, bukan dengan menggugurkan pihak lain. Integritas berarti transparan bahkan ketika tidak ada yang tahu.',
    },
  },
  {
    id: 'TWK-04', subtes: 'TWK', aspek: 'Integritas',
    teks: 'Menjelang akhir tahun anggaran, atasan meminta Anda menandatangani daftar hadir sebuah kegiatan pelatihan yang tidak pernah dilaksanakan. Ia beralasan semua unit melakukan hal yang sama agar anggaran terserap, dan dananya akan dipakai untuk bantuan sosial pegawai. Anda tidak dijanjikan imbalan apa pun.\nTindakan manakah yang paling sesuai dengan nilai integritas?',
    opsi: [
      { huruf: 'A', teks: 'Menandatangani karena Anda tidak menerima uang dan dananya untuk kepentingan sosial.', jebakan: 'tampak-normatif', alasan: 'Tujuan baik tidak menghalalkan dokumen fiktif. Ikut menandatangani berarti turut serta.' },
      { huruf: 'B', teks: 'Menolak menandatangani, tetapi tidak menyampaikan apa pun agar hubungan dengan atasan tetap baik.', jebakan: 'pola-sebagian', alasan: 'Menolak sudah benar, tetapi membiarkan penyimpangan tanpa upaya pencegahan.' },
      { huruf: 'C', teks: 'Menolak dengan santun sambil menjelaskan risikonya, lalu melapor melalui saluran pengaduan resmi instansi bila praktik itu tetap dijalankan.' },
      { huruf: 'D', teks: 'Langsung mengunggah permintaan atasan ke media sosial agar diketahui publik.', jebakan: 'tampak-normatif', alasan: 'Melompati saluran resmi dan berisiko mencemarkan nama tanpa proses yang benar.' },
      { huruf: 'E', teks: 'Menandatangani dengan catatan di bagian bawah bahwa Anda tidak hadir.', jebakan: 'konsep-keliru', alasan: 'Tetap menghasilkan dokumen yang dipakai untuk pertanggungjawaban fiktif.' },
    ],
    kunci: 'C',
    pembahasan: {
      dasar: 'Membuat pertanggungjawaban fiktif yang merugikan keuangan negara termasuk perbuatan yang dapat dijerat UU No. 31 Tahun 1999 jo. UU No. 20 Tahun 2001 tentang Pemberantasan Tindak Pidana Korupsi ' + V + '. UU No. 20 Tahun 2023 tentang ASN memuat nilai dasar ASN, salah satunya akuntabel ' + V + '.',
      alasanSalah: { A: 'Niat baik tidak membenarkan dokumen fiktif.', B: 'Pasif terhadap pelanggaran.', D: 'Tidak melalui saluran resmi.', E: 'Tetap menjadi bagian dokumen fiktif.' },
      kataKunci: '"Tidak pernah dilaksanakan", "semua unit melakukan hal yang sama", "tidak dijanjikan imbalan". Dua yang terakhir adalah rasionalisasi untuk melemahkan sikap Anda.',
      ringkasan: 'Integritas berarti menolak perbuatan salah walaupun dibungkus tujuan baik, lalu mencegahnya melalui saluran resmi. Urutan sikap terbaik: tolak, jelaskan, laporkan.',
    },
  },
  {
    id: 'TWK-05', subtes: 'TWK', aspek: 'Bela negara',
    teks: 'Anda bertugas di kantor kecamatan di wilayah perbatasan darat. Karena sinyal siaran nasional lemah dan pasar terdekat ada di seberang perbatasan, banyak warga lebih sering menonton siaran negara tetangga dan bertransaksi dengan mata uang asing. Generasi muda mulai lebih mengenal tokoh dan lagu negara tetangga daripada milik Indonesia.\nTindakan manakah yang paling mencerminkan bela negara nonmiliter dari seorang ASN?',
    opsi: [
      { huruf: 'A', teks: 'Mengeluarkan larangan penggunaan mata uang asing disertai sanksi bagi warga yang melanggar.', jebakan: 'konsep-keliru', alasan: 'Represif dan tidak menyentuh penyebab, yaitu akses layanan dan pasar.' },
      { huruf: 'B', teks: 'Mengadakan penyuluhan cinta tanah air secara rutin di sekolah dan balai desa.', jebakan: 'pola-sebagian', alasan: 'Bermanfaat, tetapi tidak menyelesaikan akar masalah keterbatasan akses.' },
      { huruf: 'C', teks: 'Melaporkan kondisi tersebut kepada aparat keamanan karena menyangkut kedaulatan.', jebakan: 'konsep-keliru', alasan: 'Bela negara tidak hanya urusan militer. ASN punya peran nonmiliter sesuai tugasnya.' },
      { huruf: 'D', teks: 'Menganggapnya wajar karena kondisi geografis dan kebutuhan ekonomi warga.', jebakan: 'tampak-normatif', alasan: 'Empatik, tetapi pasif terhadap melemahnya rasa kebangsaan.' },
      { huruf: 'E', teks: 'Mengusulkan program peningkatan akses siaran nasional, layanan transaksi rupiah, dan pasar dalam negeri, sambil melibatkan tokoh masyarakat dan sekolah.' },
    ],
    kunci: 'E',
    pembahasan: {
      dasar: 'UUD 1945 Pasal 27 ayat (3): setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara ' + V + '. UU No. 23 Tahun 2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara mengatur bela negara yang juga dapat dilakukan melalui pengabdian sesuai profesi ' + V + '. UU No. 7 Tahun 2011 tentang Mata Uang mewajibkan penggunaan rupiah untuk transaksi di wilayah NKRI ' + V + '.',
      alasanSalah: { A: 'Represif tanpa solusi akses.', B: 'Baik tetapi parsial.', C: 'Mempersempit bela negara menjadi urusan militer.', D: 'Pasif.' },
      kataKunci: '"Sinyal lemah", "pasar terdekat di seberang". Penyebabnya akses, jadi jawaban terbaik menyelesaikan akses sesuai tugas ASN.',
      ringkasan: 'Bela negara nonmiliter bagi ASN adalah bekerja sesuai profesi untuk memperkuat ketahanan bangsa. Jawaban terbaik menyelesaikan akar masalah dan melibatkan masyarakat, bukan sekadar melarang atau menyuluh.',
    },
  },
  {
    id: 'TWK-06', subtes: 'TWK', aspek: 'Empat konsensus kebangsaan',
    teks: 'DPRD sebuah kabupaten membahas rancangan peraturan daerah yang mewajibkan seluruh ASN memakai pakaian adat suku mayoritas setiap hari Jumat, termasuk ASN yang berasal dari suku lain. Pengusul beralasan aturan ini melestarikan budaya lokal dan sesuai dengan otonomi daerah. Anda adalah staf bagian hukum yang diminta memberi telaahan.\nPernyataan manakah yang paling sesuai dengan empat konsensus kebangsaan?',
    opsi: [
      { huruf: 'A', teks: 'Rancangan dapat disetujui karena otonomi daerah memberi kewenangan penuh untuk mengatur budaya lokal.', jebakan: 'konsep-keliru', alasan: 'Otonomi daerah tetap dalam kerangka NKRI dan tidak boleh bertentangan dengan UUD 1945.' },
      { huruf: 'B', teks: 'Rancangan perlu diubah agar ASN dapat memakai pakaian adat Nusantara secara setara, karena kebijakan daerah tidak boleh diskriminatif dan harus sejalan dengan Bhinneka Tunggal Ika.' },
      { huruf: 'C', teks: 'Rancangan sebaiknya dibatalkan dan semua ketentuan pakaian adat dihapus agar tidak menimbulkan polemik.', jebakan: 'generalisasi', alasan: 'Membuang tujuan pelestarian budaya yang sah. Masalahnya ada pada sifat diskriminatif, bukan pada pakaian adat.' },
      { huruf: 'D', teks: 'Rancangan dapat disetujui asalkan ASN dari suku lain boleh mengajukan izin untuk tidak mengikutinya.', jebakan: 'pola-sebagian', alasan: 'Masih menempatkan suku lain sebagai pengecualian, bukan sebagai pihak yang setara.' },
      { huruf: 'E', teks: 'Keputusan diserahkan sepenuhnya kepada DPRD karena staf hukum tidak berwenang menilai muatan politik.', jebakan: 'tampak-normatif', alasan: 'Telaahan hukum justru tugas Anda. Melepas tanggung jawab ini bersikap pasif.' },
    ],
    kunci: 'B',
    pembahasan: {
      dasar: 'UUD 1945 Pasal 28I ayat (2): setiap orang berhak bebas dari perlakuan yang bersifat diskriminatif atas dasar apa pun ' + V + '. Pasal 18 ayat (5) menyatakan otonomi seluas-luasnya, kecuali urusan yang oleh undang-undang ditentukan sebagai urusan pemerintah pusat ' + V + '. Bhinneka Tunggal Ika menuntut keberagaman dihargai secara setara.',
      alasanSalah: { A: 'Otonomi tidak mutlak.', C: 'Menghapus tujuan pelestarian yang sah.', D: 'Masih diskriminatif.', E: 'Melepas tugas telaahan.' },
      kataKunci: '"Suku mayoritas" dan "termasuk ASN dari suku lain". Inilah sumber diskriminasi yang harus diperbaiki, bukan pakaian adatnya.',
      ringkasan: 'Pelestarian budaya daerah sah selama tidak menempatkan suku lain secara tidak setara. Otonomi daerah tetap tunduk pada UUD 1945 dan semangat Bhinneka Tunggal Ika.',
    },
  },
  {
    id: 'TWK-07', subtes: 'TWK', aspek: 'Bahasa Indonesia',
    teks: 'Anda menyiapkan surat undangan dinas untuk rapat evaluasi program. Atasan meminta kalimat isi surat ditulis sesuai kaidah bahasa Indonesia baku dan EYD, karena surat akan ditembuskan ke instansi lain.\nKalimat manakah yang paling tepat?',
    opsi: [
      { huruf: 'A', teks: 'Sehubungan dengan evaluasi program, maka kami mengundang Bapak/Ibu untuk menghadiri rapat pada hari Senin, 9 Maret 2026, di ruang rapat lantai 2.', jebakan: 'konsep-keliru', alasan: '"Sehubungan dengan ..., maka ..." membuat kalimat tidak efektif karena konjungsi ganda.' },
      { huruf: 'B', teks: 'Berhubung karena adanya evaluasi program, kami mengundang Bapak/Ibu untuk menghadiri rapat pada hari Senin, 9 Maret 2026, di ruang rapat lantai 2.', jebakan: 'ejaan', alasan: '"Berhubung karena" adalah pleonasme. Cukup salah satunya.' },
      { huruf: 'C', teks: 'Sehubungan dengan evaluasi program, kami mengundang Bapak/Ibu untuk menghadiri rapat yang mana akan dilaksanakan pada hari Senin, 9 Maret 2026, di ruang rapat lantai 2.', jebakan: 'konsep-keliru', alasan: '"Yang mana" sebagai penghubung adalah pengaruh bahasa asing dan tidak baku.' },
      { huruf: 'D', teks: 'Sehubungan dengan evaluasi program, kami mengundang Bapak/Ibu untuk menghadiri rapat pada hari Senin, 9 Maret 2026, di ruang rapat lantai 2.' },
      { huruf: 'E', teks: 'Sehubungan dengan evaluasi program, kami mengundang Bapak/Ibu untuk menghadiri rapat pada Hari Senin, 9 Maret 2026, di Ruang Rapat Lantai 2.', jebakan: 'ejaan', alasan: 'Huruf kapital pada "Hari", "Ruang Rapat", dan "Lantai" tidak tepat karena bukan nama diri.' },
    ],
    kunci: 'D',
    pembahasan: {
      dasar: 'Kalimat efektif menghindari konjungsi ganda (sehubungan dengan ... maka), pleonasme (berhubung karena), dan penghubung tidak baku (yang mana). Huruf kapital hanya untuk nama diri dan unsur tertentu menurut EYD Edisi V ' + V + '.',
      alasanSalah: { A: 'Konjungsi ganda.', B: 'Pleonasme.', C: '"Yang mana" tidak baku.', E: 'Kapitalisasi keliru.' },
      kataKunci: '"Kaidah baku dan EYD". Bandingkan pilihan kata per kata. Kalimat yang sama persis kecuali satu unsur menunjukkan letak kesalahannya.',
      ringkasan: 'Pada soal kalimat baku, cari perbedaan kecil antar pilihan: konjungsi ganda, pleonasme, "yang mana", dan huruf kapital. Pilihan paling ringkas yang tetap lengkap biasanya benar.',
    },
  },
  {
    id: 'TWK-08', subtes: 'TWK', aspek: 'Sejarah kebangsaan',
    teks: 'Komunitas pegawai muda di kantor Anda menyiapkan acara peringatan Sumpah Pemuda. Seorang panitia mengusulkan agar selama acara dan seterusnya di komunitas itu bahasa daerah dilarang, karena menurutnya Sumpah Pemuda menegaskan bangsa Indonesia hanya mengaku satu bahasa. Beberapa anggota dari berbagai daerah merasa keberatan.\nPernyataan manakah yang paling tepat berdasarkan sejarah dan makna Sumpah Pemuda?',
    opsi: [
      { huruf: 'A', teks: '"Ikrar ketiga Sumpah Pemuda berbunyi menjunjung bahasa persatuan, bahasa Indonesia, sehingga bahasa Indonesia dipakai untuk mempersatukan tanpa melarang bahasa daerah."' },
      { huruf: 'B', teks: '"Usul itu tepat karena ikrar ketiga Sumpah Pemuda menyatakan bangsa Indonesia berbahasa satu, yaitu bahasa Indonesia."', jebakan: 'konsep-keliru', alasan: 'Salah kutip yang sangat umum. Ikrar ketiga berbunyi "menjunjung bahasa persatuan", bukan "mengaku berbahasa satu".' },
      { huruf: 'C', teks: '"Sumpah Pemuda lahir pada Kongres Pemuda I tahun 1926, jadi aturan bahasanya sudah tidak relevan lagi."', jebakan: 'konsep-keliru', alasan: 'Fakta keliru. Sumpah Pemuda diikrarkan pada Kongres Pemuda II, 28 Oktober 1928.' },
      { huruf: 'D', teks: '"Bahasa daerah boleh dipakai asalkan tidak pada acara resmi negara, sesuai bunyi Sumpah Pemuda."', jebakan: 'pola-sebagian', alasan: 'Sumpah Pemuda tidak mengatur pembatasan semacam itu. Klaimnya tidak berdasar.' },
      { huruf: 'E', teks: '"Sebaiknya acara memakai bahasa daerah mayoritas peserta agar lebih akrab."', jebakan: 'tampak-normatif', alasan: 'Mengabaikan fungsi bahasa Indonesia sebagai pemersatu peserta dari berbagai daerah.' },
    ],
    kunci: 'A',
    pembahasan: {
      dasar: 'Sumpah Pemuda diikrarkan pada Kongres Pemuda II, 28 Oktober 1928. Ikrar ketiga berbunyi "Kami poetra dan poetri Indonesia mendjoendjoeng bahasa persatoean, bahasa Indonesia" ' + V + '. UU No. 24 Tahun 2009 tentang Bendera, Bahasa, dan Lambang Negara, serta Lagu Kebangsaan juga mengatur pembinaan dan pelestarian bahasa daerah (Pasal 42) ' + V + '.',
      alasanSalah: { B: 'Salah kutip ikrar ketiga.', C: 'Fakta kongres keliru.', D: 'Klaim tanpa dasar.', E: 'Mengabaikan fungsi pemersatu bahasa Indonesia.' },
      kataKunci: '"Hanya mengaku satu bahasa". Frasa ini adalah salah kutip yang menjadi umpan. Ikrar ketiga berbeda dari ikrar pertama dan kedua.',
      ringkasan: 'Ikrar pertama dan kedua memakai kata "mengaku" (satu tanah air, satu bangsa), sedangkan ikrar ketiga memakai "menjunjung bahasa persatuan". Bahasa Indonesia mempersatukan, bahasa daerah tetap dilestarikan.',
    },
  },
];
