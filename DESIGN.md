# Arah desain: Pasti ASN

Reading this as: aplikasi latihan tryout SKD CPNS untuk pelamar yang belajar mandiri di ponsel dan laptop,
dengan bahasa visual dari logo Pasti ASN (perisai, buku terbuka, sayap biru dan koral, centang dan bintang emas), dial ENERGY 2 / RHYTHM 2 / MOTION 1.

- Nama: Pasti ASN (sebelumnya SiapASN). Tagline di logo: "Tryout & Persiapan CPNS".
- Logo: `merek/logo-lengkap.png` (dari pemilik). Lambang tanpa teks: `merek/logo.png`. Ikon aplikasi: `merek/ikon.png`. Folder `aset/` hanya untuk prototipe lama.
- Karakter: tenang dan fokus seperti ruang ujian CAT, hangat seperti kertas buku di logo.
- Huruf: Nunito 700/800 untuk judul dan nama (bentuknya membulat seperti huruf logo). Hanken Grotesk untuk teks soal (jelas pada angka dan paragraf panjang).
- Warna inti (dari logo): navy tinta #2a4b6a (kontras 8,2:1 di latar), biru baja #4f7e96, kertas krem #f5f4ef. Malam: #0f1a29.
- Aksen tunggal: emas centang #e2ae56 dengan teks #1c3552. Hanya untuk yang sedang dipegang peserta: jawaban terpilih, nomor aktif, tombol submit, kotak "untuk dihafal", pilihan diagnosis/pembahasan yang aktif.
- Koral logo dipakai sebagai warna status "kurang" (#b4482f di terang, #ff8a73 di gelap). Hijau #1d7a4a hanya untuk status lolos.
- Aplikasi (/app, Android, iOS) sejak Des 2026 juga memakai gaya melayang, satu kode untuk ketiganya:
  - Latar abu kebiruan #f3f5f9 (gelap #0b1524), kartu putih (gelap #13233a) radius 20px tanpa garis tepi, terangkat dengan bayangan navy lembut (token `bayangan1`, `bayangan2` di app/src/lib/tema.ts, lewat `boxShadow`).
  - Tombol dan lencana berbentuk pil. Tombol utama gradasi emas. Isian radius 12px.
  - Navigasi: di HP bilah tab berbentuk pil yang melayang di atas isi, dengan penanda emas yang bergeser; di layar lebar (≥960px) menu samping navy yang melayang, berisi logo, empat tab, dan sisa hari menuju SKD.
  - Sorotan: kartu hitung mundur dan kepala Lembar skor berlatar gradasi navy; tips dan "fokus berikutnya" berlatar emas muda tanpa bayangan; ubin ikon kecil di depan judul kartu.
  - Gerak: isi layar muncul pelan (geser 10px, 320ms), penanda tab memantul pelan; keduanya mati saat kurangi gerakan aktif.
  - Gradasi dan bayangan memakai gaya bawaan React Native (`backgroundImage`, `boxShadow`) dan react-native-svg, tanpa modul native baru, jadi bisa dikirim lewat pembaruan OTA.
- Situs depan (web/) sejak Des 2026 memakai gaya melayang: bilah navigasi berbentuk pil yang lepas dari tepi layar, kartu tanpa garis tepi tebal yang terangkat dengan bayangan bernuansa navy (--bayang-1 sampai --bayang-3), radius bertingkat (kontrol 12px, kartu 18-20px, panel 24px, tombol dan bilah berbentuk pil), bagian berlatar lembut menjadi nampan membulat, dan bilah aksi melayang di bawah layar HP. Gerak: ponsel di pembuka dan dua kartu catatannya mengapung pelan, mati saat prefers-reduced-motion.
- Gerak: transisi lebar bar skor dan buka-tutup lembar, mati saat prefers-reduced-motion.
- Semua pasangan teks lolos WCAG AA (dicek: tinta/kertas 12:1, abu/kertas 5.7:1, teks navy di emas 6.4:1, koral/kertas 5.1:1).
