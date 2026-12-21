# Panduan menulis halaman Materi Belajar SKD

Halaman materi ada di `materi/isi/<slug>.html` (potongan HTML, bukan dokumen utuh). `npm run materi:bangun`
membungkusnya menjadi `web/materi/<slug>/index.html` (kepala, menu samping, daftar isi otomatis dari setiap `<h2>`,
ajakan tryout, navigasi sebelum/berikutnya). Contoh rujukan: `materi/isi/tiu-silogisme.html`.

## Tujuan
Peserta belajar SENDIRI tanpa guru. Setelah membaca satu halaman, peserta harus bisa menjawab SEMUA variasi soal tipe
itu di bank soal Pasti ASN. Jadi: teori dulu, lalu pola soal, lalu cara menjawab (jalur lengkap + jalur tercepat),
jebakan, latihan. Ini materi teori mandiri, bukan pembahasan per soal.

## Baris pertama wajib (metadata JSON)
```
<!--meta {"judul":"Silogisme dan Logika Proposisi","judulPendek":"Silogisme","ringkas":"Satu kalimat, maks 160 karakter, dipakai di kartu dan meta description.","kelompok":"Verbal","bobot":"Muncul ±3 soal per paket"} -->
```
`judulPendek` dipakai di menu samping. `kelompok` dan `bobot` boleh dihapus jika tidak relevan.
Untuk `bobot`, pakai angka dari ringkasan bank soal (jumlah soal / 16 paket), tulis "±N soal per paket".

## Struktur yang disarankan (h2 = bagian; jadi daftar isi)
1. `<p class="lead">` pembuka 2-3 kalimat: soal ini menguji apa, kenapa penting.
2. `<h2>` Konsep inti / teori (bisa beberapa h2). Pakai `.kotak.inti`, tabel, diagram SVG.
3. `<h2>` Pola soal yang sering muncul (kenali tipenya dari kalimat soal).
4. `<h2>` Cara menjawab: langkah (`ol.langkah`) + `.duajalur` (jalur lengkap vs jalur tercepat) untuk tiap pola.
5. `<h2>` Contoh dibahas (2-4 `.contoh`, masing-masing dengan `details.bahas` berisi jalur lengkap dan jalur tercepat).
6. `<h2>` Jebakan yang sering muncul (`.kotak.jebakan`), ambil dari jenis jebakan di ringkasan bank soal.
7. `<h2>` Latihan (minimal 4 `.latihan`, idealnya 5-6, bervariasi tingkat kesulitan).
8. `<h2>` Ringkasan satu layar (`.kotak.ringkas`): cheat sheet sebelum ujian.

## Komponen (kelas CSS yang tersedia)
- `<div class="kotak inti"><h3>Judul</h3>...</div>`: konsep kunci. Varian: `rumus` (rumus/pola), `jebakan`,
  `tips` (trik cepat), `ingat` (hal yang wajib dihafal), `ringkas` (cheat sheet akhir). Ikon ditambah otomatis.
- Dua jalur:
  ```
  <div class="duajalur">
    <div class="jalur lengkap"><h4>Jalur lengkap</h4><p>…</p></div>
    <div class="jalur cepat"><h4>Jalur tercepat</h4><p>…</p></div>
  </div>
  ```
- Contoh dibahas (statis):
  ```
  <div class="contoh"><p class="soal">Teks soal…</p><ol class="opsi"><li>…</li>×5</ol>
  <details class="bahas"><summary>Lihat pembahasan</summary><p><b>Jawaban: C.</b> …</p>
  <div class="duajalur">…</div></details></div>
  ```
- Latihan interaktif (pilihan ganda, dinilai otomatis):
  ```
  <div class="latihan" data-kunci="B"><p class="soal">…</p>
  <ol class="opsi"><li>opsi A</li><li>opsi B</li><li>…</li><li>…</li><li>…</li></ol>
  <div class="penjelasan"><p><b>Jawaban B.</b> Jalur lengkap: … Jalur tercepat: … Kenapa A salah: …</p></div></div>
  ```
  Untuk TKP pakai `data-skor="A:2,B:4,C:1,D:3,E:5"` (tanpa data-kunci). Opsi ditulis TANPA huruf "A." di depan
  (huruf dibuat otomatis). Tepat 5 opsi. Sebarkan kunci ke huruf yang berbeda-beda.
- `<ol class="langkah">` langkah bernomor bulat. `<mark>` sorotan. `<code>` notasi/rumus pendek.
- Tabel: bungkus dengan `<div class="tabel-bungkus"><table><thead>…</thead><tbody>…</tbody></table></div>`.
- Diagram: `<figure class="diagram"><svg viewBox="…" width="…" role="img" aria-label="…">…</svg><figcaption>…</figcaption></figure>`.
  Pakai `stroke="currentColor"`/`fill="currentColor"` agar ikut tema gelap; warna isi boleh `#e2ae56` (emas),
  `#3c6fa5` (biru), `#2f7d4f` (hijau), `#b2473e` (merah) dengan `fill-opacity` rendah. Teks SVG `font-family="sans-serif"`.
  Untuk soal figural, gambar bentuknya dengan SVG (lingkaran, persegi, segitiga, panah, arsiran) agar benar-benar
  terlihat, jangan hanya dideskripsikan.

## Aturan isi
- Bahasa Indonesia baku tapi hangat, sapa pembaca dengan "kamu". Kalimat pendek. Tanpa em dash (—); pakai koma,
  titik, atau titik dua.
- Soal contoh dan latihan HARUS buatan baru, mirip gaya bank soal tetapi tidak menyalin soal bank (bank soal
  berbayar). Konteks: ASN, pelayanan publik, kantor pemerintah, kehidupan sehari-hari.
- Hitung ulang setiap jawaban numerik dan cek setiap kunci logika dua kali. Satu kunci salah merusak kepercayaan.
- Jangan mengarang nomor pasal, tanggal, angka resmi, atau nilai ambang batas. Bila menyebut pasal UUD 1945
  atau UU, hanya yang benar-benar kamu yakini, dan beri tanda "(cek di sumber resmi)" untuk detail yang rawan.
- Jangan menulis <h1>, <html>, <head>, <style>, atau <script>. Tidak ada gambar eksternal; diagram pakai SVG inline.
- Panjang wajar: 1.500-3.500 kata per halaman. Padat, tidak bertele-tele.
- Ambil bahan dari ringkasan bank soal (`/tmp/kerja/ringkas/<slug>.md`): field `rumus`, `jalurCepat`, `ringkasan`,
  `dasar`, `polaSkor5`, `kelemahan`, `pengecohUtama`, dan jenis jebakan. Materi harus menutup SEMUA subjenis dan
  dilema yang tercantum di ringkasan itu.
