# Paket HOTS harian (member Intensif)

Setiap hari pukul 00.00 WIB terbit satu paket berisi 50 soal HOTS: 14 TWK, 16 TIU, 20 TKP, dengan durasi 45 menit.
Paket yang terbit selama masa member menjadi milik member selamanya (lihat `docs/harga-dan-intensif.md`).

## Aturan soal (dari pemilik, 17 Desember 2026)

1. Semua soal level HOTS: analisis, penalaran, evaluasi, atau penerapan, bukan hafalan. Pakai kasus nyata atau skenario.
2. Lima pilihan A–E. Pengecoh masuk akal dan mewakili kesalahan berpikir yang umum.
3. Kunci dan pembahasan baru tampil setelah semua soal dijawab (dijaga database: `soal_percobaan` tidak mengirim kunci).
4. Setelah selesai: skor, kunci per soal, pembahasan langkah demi langkah, letak jebakan pada pengecoh, dan cara tercepat.
5. Tidak mengarang pasal, tanggal, atau data resmi. Fakta yang belum pasti dicek dulu atau tidak dipakai.
6. Soal ditandai sebagai latihan buatan, bukan soal asli ujian.
7. Bahasa Indonesia baku, ringkas, dan jelas.

Ditambah standar repo (diperbarui oleh bagian Aturan TKP dan Aturan TIU di bawah): TIU minimal tiga langkah berpikir dan target ≤ 90 detik; TKP skor 1–5 dengan opsi skor 4 dan 5
mirip; jawaban terbaik tidak boleh sering menjadi opsi terpanjang atau terpendek.

## Aturan TKP (dari pemilik, 18 Desember 2026)

Berlaku untuk soal TKP paket harian mulai paket #2, berdasarkan kisi-kisi TKP SKD CPNS 2026. Isi lengkap dan teks yang
dipakai pembahasan ada di `aturan-tkp.mjs` (`PRINSIP_TKP`, `ATURAN_TKP`, `RUMUS_TKP`).

1. **TKP bukan mencari jawaban yang paling baik.** Peserta kehilangan poin karena tidak bisa membedakan opsi bernilai 5
   dan 4. Setiap soal harus punya opsi skor 4 yang benar tetapi kurang tepat menurut aspeknya.
2. **Skor 5 mengikuti aspek, bukan jawaban "pahlawan".** Contoh: terlambat rapat, ada warga bertanya soal pendaftaran.
   Aspek Pelayanan Publik: skor 5 menunjukkan warga ke pendaftaran. Aspek Profesionalisme (integritas): skor 5 meminta
   rekan mengarahkan warga, lalu datang ke rapat tepat waktu.
3. **Pembeda skor 5 dan 4 per aspek:**

| Aspek (nilai kolom `aspek`) | Skor 5 | Skor 4 biasanya |
|---|---|---|
| Pelayanan publik | Paling solutif, langsung membantu warga, tanpa melempar tanggung jawab, tetap sesuai prosedur. Ramah, cepat tanggap, tanpa pamrih. | Benar, tetapi hanya mengarahkan atau menyuruh ke bagian lain. |
| Profesionalisme | Utamakan integritas, selesaikan tugas utama dulu, baru urusan pribadi atau eksternal. | Bertanggung jawab, tetapi kurang proaktif atau menunda hal penting. Hindari opsi yang mengorbankan tugas atau kejujuran. |
| Jejaring kerja | Aktif berkolaborasi, terbuka pada masukan lintas divisi, mencari solusi bersama. Membantu rekan bukan mengambil alih tugasnya. | Mau bekerja sama, tetapi menunggu diminta atau berjalan sendiri. |
| Sosial budaya | Toleransi aktif (bukan sekadar membiarkan), cepat beradaptasi di lingkungan baru, menjaga harmoni. | Menghargai perbedaan, tetapi pasif atau lambat menyesuaikan diri. |
| Adaptasi terhadap perkembangan TIK | Mendukung digitalisasi, mau belajar sistem baru demi efisiensi, sambil menjaga keamanan data. | Mau memakai, tetapi menunggu dilatih atau sekadar ikut-ikutan. |
| Antiradikalisme | Tegas menolak intoleransi atau paham ekstrem, tetapi tetap edukatif dan sesuai prosedur. | Menolak, tetapi tanpa edukasi atau tanpa melapor sesuai prosedur. Hindari opsi yang ikut menyebarkan, membiarkan, atau emosional. |

4. **Nilai BerAKHLAK** (Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif): jawaban
   skor 5 hampir selalu sejalan dengan nilai ini.

### Kolom aspek soal TKP

Setiap soal TKP wajib mengisi `a` (di file `paket/NNN-tkp.mjs`), yang menjadi `aspek` di JSON impor dan kolom
`public.soal.aspek` di database. Nilainya persis salah satu dari enam nama di kolom pertama tabel di atas (sama dengan
`ASPEK_TKP` di `lib.mjs`). Sebaran per paket: Pelayanan publik 4, Jejaring kerja 3, Sosial budaya 3, Adaptasi terhadap
perkembangan TIK 3, Profesionalisme 4, Antiradikalisme 3. Aplikasi menampilkan aspek ini sebagai judul di atas setiap soal
TKP (misalnya "Pelayanan Publik"), jadi isi soal harus benar-benar menguji aspek tersebut. Mulai paket #2, `r` diisi
`RUMUS_TKP[a]` dari `aturan-tkp.mjs`. Pemeriksa menolak paket bila aspek tidak dikenal, sebaran salah, atau rumus tidak
mengikuti aturan ini.

## Aturan TIU (dari pemilik, 19 Desember 2026)

Berlaku untuk soal TIU paket harian mulai paket #2, mengikuti perubahan kisi-kisi TIU SKD 2026. Isi lengkap ada di
`aturan-tiu.mjs` (`PRINSIP_TIU`, `SUBJENIS_TIU`, `MINIMUM_BARU`, `MINIMUM_VARIASI`).

1. **Dihapus:** analogi kata (diganti penalaran induktif) dan ketidaksamaan gambar / odd one out (diganti penalaran
   matriks). Pemeriksa menolak subjenis ini.
2. **Materi baru, sekitar 60%:** dari 16 soal TIU, minimal 10 soal berupa penalaran induktif (min. 3), penalaran matriks
   (min. 1, sebaiknya 2), perbandingan kuantitatif (min. 2, boleh P vs Q vs R) dan kecukupan data (min. 2).
   - **Penalaran induktif** (verbal): dari beberapa data atau kasus ke kesimpulan yang paling mungkin benar. Beda dengan
     silogisme (deduktif, kesimpulan pasti). Jawaban benar memakai bahasa peluang ("berpeluang menurunkan risiko");
     pengecoh khasnya klaim mutlak ("pasti menghilangkan"). Pemeriksa menolak jawaban induktif yang memuat kata mutlak
     seperti pasti, selalu, semua.
   - **Penalaran matriks** (figural): kotak 3 × 3, delapan terisi, satu `?`; pola per baris dan per kolom.
   - **Perbandingan kuantitatif 3 data** dan **kecukupan data** (numerik). Lima pilihan baku kecukupan data: (1) saja
     cukup; (2) saja cukup; (1) dan (2) bersama cukup; masing-masing cukup; tidak cukup.
3. **Variasi baru, masing-masing minimal 1:** deret angka bentuk tabel (`Deret tabel`), silogisme bertingkat dengan 3
   premis atau lebih (`Silogisme bertingkat`), soal cerita pilihan paling ekonomis (`Soal cerita paling ekonomis`).
4. TIU SKD tetap 35 soal, benar +5, salah 0, ambang 80. Cara cepat boleh menyarankan menebak terarah daripada mengosongkan.

### Kolom subjenis soal TIU

Setiap soal TIU mengisi `s` (file `paket/NNN-tiu.mjs`), yang menjadi `subaspek` di database. Nilai yang sah per aspek:

- Verbal: Penalaran induktif, Silogisme, Silogisme bertingkat, Penalaran analitis
- Numerik: Perbandingan kuantitatif, Kecukupan data, Deret, Deret tabel, Soal cerita, Soal cerita paling ekonomis,
  Perbandingan dan persentase
- Figural: Penalaran matriks, Serial, Analogi gambar

### Gambar matriks 3 × 3

Aplikasi web dan Android sudah bisa menampilkan matriks (paket #1 soal TIU figural memakainya). Bentuk di file paket:
`gambar: { jenis: 'matriks', sel: [9 sel, tepat satu null untuk ?] }`, setiap sel `{ bentuk, warna, titik }` dengan bentuk
`lingkaran`/`persegi`/`segitiga`, warna `hitam`/`putih`, titik 1–6. Opsi gambar di `og` (5 sel, berbeda semua), teks opsi
di `o` sebagai uraian ("lingkaran PUTIH 3 titik"), dan `deskripsi` menguraikan matriks per baris untuk pembaca layar.
Pola yang bisa digambar: bangun berganti, warna berganti, jumlah titik bertambah atau berjumlah tetap. Bangun berputar dan
gabungan dua gambar belum bisa digambar, jadi jangan dipakai. Buktikan di `cek/NNN.mjs` bahwa hanya satu opsi memenuhi
semua aturan matriks.

## Isi folder

- `paket/NNN.mjs` (+ `NNN-twk.mjs`, `NNN-tiu.mjs`, `NNN-tkp.mjs`): soal tulis. `o[0]` selalu jawaban benar; perakit mengacak
  posisinya dan menyeimbangkan huruf kunci.
- `aturan-tkp.mjs`: aturan TKP per aspek dan teks rumus pembahasan untuk paket baru.
- `aturan-tiu.mjs`: subjenis TIU yang sah, komposisi materi baru, dan batas gambar matriks.
- `lib.mjs`: perakit dan pemeriksa. Pemeriksa menolak paket bila susunan atau aspek salah, opsi kembar, label jebakan tidak
  dikenal diagnosis, pembahasan atau cara tercepat kosong, skor TKP bukan 1–5, kunci tidak seimbang, ada pola panjang opsi,
  soal kembar dengan paket harian lain, atau pasal disebut tanpa rujukan.
- `cek/NNN.mjs`: hitung ulang jawaban numerik dan penalaran analitis.
- `bangun.mjs`: `node harian/bangun.mjs <nomor> <YYYY-MM-DD>` menulis `supabase/harian/harian-NNN.json` dan `.sql`.
- `masukkan.mjs`: memasukkan JSON ke Supabase lewat `impor_paket_harian` (service role). Paket masuk sebagai belum terbit.

## Cek fakta

Setiap pasal, tanggal, atau data resmi yang dikutip dicatat di `ruj` beserta sumber dan status. `lolos_cek` hanya `true`
bila semua rujukan berstatus `terverifikasi`. `terbitkan_harian()` tidak menerbitkan paket yang belum lolos cek.

## Alur harian otomatis (untuk tugas terjadwal)

Pemilik meminta paket harian disiapkan otomatis setiap hari (18 Desember 2026). Langkah ini ditulis untuk sesi baru
yang tidak tahu riwayatnya. Semua SQL dijalankan dengan peran postgres (Supabase SQL Editor atau `execute_sql` MCP,
proyek `wplbnbtgvszldfiofapy`).

1. **Cek apakah perlu paket baru.** Jalankan:
   ```sql
   select (select count(*) from public.keanggotaan where berakhir > now()) as member_aktif,
          (select coalesce(max(substring(id from 8)::int), 0) from public.paket where jenis = 'harian') as nomor_terakhir,
          (select array_agg(tanggal_terbit order by tanggal_terbit) from public.paket
            where jenis = 'harian' and tanggal_terbit >= public.tanggal_wib(now())) as tanggal_tersedia;
   ```
   Bila `member_aktif` 0, berhenti. Bila ada member, siapkan paket untuk tanggal hari ini (WIB) bila belum ada,
   lalu untuk besok bila belum ada. Satu run boleh membuat dua paket.
2. **Ambil soal lama untuk cek kembar.** Simpan hasil ini ke `/tmp/lain.json`:
   ```sql
   select coalesce(jsonb_agg(s.teks || coalesce(s.deskripsi, '')), '[]') from public.soal s
   join public.paket p on p.id = s.paket_id where p.jenis = 'harian';
   ```
3. **Tulis paket.** Nomor baru = `nomor_terakhir + 1`. Salin bentuk `paket/001*.mjs` ke `paket/NNN*.mjs`
   (14 TWK, 16 TIU, 20 TKP; aspek sesuai `KOMPOSISI` dan `ASPEK_*` di `lib.mjs`). Ikuti 7 aturan di atas, dan untuk
   TKP juga bagian "Aturan TKP" (isi `a` dengan nama aspek yang tepat, `r: RUMUS_TKP[a]` dari `../aturan-tkp.mjs`),
   dan untuk TIU bagian "Aturan TIU" (isi `s` dengan subjenis yang sah dan penuhi komposisi materi baru). Pasal yang
   dikutip harus dicek ke teks resmi dan dicatat di `rujukan` dengan status `terverifikasi`; bila tidak bisa dicek,
   jangan kutip nomor pasalnya. Tulis `cek/NNN.mjs` yang menghitung ulang setiap jawaban numerik dan analitis.
4. **Periksa dan bangun.**
   ```sh
   node harian/cek/NNN.mjs
   node harian/bangun.mjs NNN YYYY-MM-DD --lain /tmp/lain.json
   node --test harian/tes/*.test.mjs
   ```
   Perbaiki soal sampai ketiganya lolos. Jangan melonggarkan pemeriksa.
5. **Masukkan ke database (belum terbit).**
   ```sh
   node harian/potong.mjs supabase/harian/harian-NNN.json
   ```
   Jalankan isi `supabase/harian/kirim/harian-NNN/` berurutan: `00-siapkan.sql`, `01.sql` ... (setiap potongan harus
   menjawab `cocok = true`; ulangi yang `false`), lalu `99-impor.sql`. Langkah terakhir menolak impor bila potongan
   tidak lengkap, lalu menghapus tabel sementara. Bila punya kunci service role, `node harian/masukkan.mjs
   supabase/harian/harian-NNN.json` melakukan hal yang sama dalam satu langkah.
6. **Terbit.** pg_cron `terbitkan-harian` menjalankan `select public.terbitkan_harian()` setiap jam tepat (termasuk
   00.00 WIB). Paket untuk hari ini yang baru masuk akan terbit paling lambat pada jam berikutnya. Fungsi ini aman
   dipanggil berulang dan tidak menerbitkan paket yang `lolos_cek` false. Untuk menerbitkan segera:
   `select public.terbitkan_harian();`

Panel admin menampilkan sisa stok paket yang siap terbit.
