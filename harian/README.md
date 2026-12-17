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

Ditambah standar repo: TIU minimal tiga langkah berpikir dan target ≤ 90 detik; TKP skor 1–5 dengan opsi skor 4 dan 5
mirip; jawaban terbaik tidak boleh sering menjadi opsi terpanjang atau terpendek.

## Isi folder

- `paket/NNN.mjs` (+ `NNN-twk.mjs`, `NNN-tiu.mjs`, `NNN-tkp.mjs`): soal tulis. `o[0]` selalu jawaban benar; perakit mengacak
  posisinya dan menyeimbangkan huruf kunci.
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
   (14 TWK, 16 TIU, 20 TKP; aspek sesuai `KOMPOSISI` dan `ASPEK_*` di `lib.mjs`). Ikuti 7 aturan di atas. Pasal yang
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
