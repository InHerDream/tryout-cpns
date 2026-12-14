# Panduan setup

Panduan ini membawa aplikasi dari repo sampai bisa dipakai dan diunggah ke toko. Langkah yang butuh akun Anda
(Supabase, Midtrans, Expo, Apple, Google) ditandai **[akun Anda]**.

## 0. Yang perlu dipasang

- Node.js 20 atau lebih baru, lalu `npm install` di folder repo.
- Docker (hanya untuk menjalankan Supabase di komputer sendiri dan menjalankan tes database).

## 1. Ganti nama dan logo (opsional, bisa kapan saja)

Ikuti [merek/README.md](merek/README.md). Semua nama, judul toko, warna, ikon, dan bundle id dibaca dari folder itu.
Tetapkan `bundleId` final sebelum build pertama ke toko, karena tidak bisa diganti setelah aplikasi terbit.

## 2. Supabase **[akun Anda]**

1. Buat proyek di supabase.com (region Singapura paling dekat).
2. Hubungkan repo ke proyek lalu kirim struktur database:
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref-proyek>
   npx supabase db push
   ```
3. Isi paket gratis pertama: buka **SQL Editor**, tempel isi `supabase/seed.sql`, jalankan.
4. **Template email kode masuk.** Di **Authentication > Emails**, ubah template *Magic Link* dan *Confirm signup*
   agar memuat `{{ .Token }}` (contoh di `supabase/templates/kode-masuk.html`). Tanpa ini, email hanya berisi
   tautan dan peserta tidak mendapat kode 6 angka.
5. **Pengiriman email.** Server email bawaan Supabase dibatasi beberapa email per jam. Untuk peserta sungguhan,
   pasang SMTP sendiri di **Authentication > Emails > SMTP Settings** (misalnya Resend, Brevo, atau Amazon SES).
6. **Admin pertama.** Masuk sekali lewat aplikasi dengan email admin, lalu di SQL Editor jalankan:
   ```sql
   update public.profil set peran = 'admin'
   where id = (select id from auth.users where email = 'email-admin@domain-anda');
   ```
7. **Rekening transfer.** Masuk sebagai admin, buka **Panel admin > Ubah rekening**, isi bank, nomor, dan nama.

## 3. Midtrans **[akun Anda]** (opsional, untuk bayar online)

1. Daftar di midtrans.com, mulai dari mode Sandbox. Ambil **Server Key** di Settings > Access Keys.
2. Simpan sebagai secrets dan kirim Edge Function:
   ```bash
   npx supabase secrets set MIDTRANS_SERVER_KEY=<server-key> MIDTRANS_PRODUKSI=false APP_URL=https://<alamat-web-aplikasi>
   npx supabase functions deploy midtrans-buat
   npx supabase functions deploy midtrans-notifikasi --no-verify-jwt
   ```
3. Di dasbor Midtrans, **Settings > Payment > Notification URL** isi:
   `https://<ref-proyek>.supabase.co/functions/v1/midtrans-notifikasi`
4. Uji dengan simulator pembayaran Sandbox. Setelah lolos, ganti ke Server Key produksi dan `MIDTRANS_PRODUKSI=true`.

Tanpa langkah ini, tombol "Bayar online" menampilkan pesan gagal dan peserta tetap bisa memakai transfer manual.

## 4. Menjalankan aplikasi

```bash
cp app/.env.contoh app/.env   # isi URL dan anon key dari Supabase > Project Settings > API
npm run web -w @siapasn/app   # buka di browser
npm run start -w @siapasn/app # pindai QR dengan Expo Go di ponsel
```

## 5. Web

`npm run build:web -w @siapasn/app` menghasilkan `app/dist`, situs statis satu halaman. Unggah ke hosting statis
(Vercel, Netlify, Cloudflare Pages) dengan aturan "semua rute ke index.html". Isi variabel `EXPO_PUBLIC_SUPABASE_URL`
dan `EXPO_PUBLIC_SUPABASE_ANON_KEY` di pengaturan build hosting. Pembelian paket bawaan hanya muncul di web.

## 6. Build Android dan iOS dengan EAS **[akun Anda]**

```bash
cd app
npx eas-cli@latest login
npx eas-cli@latest init            # catat project ID, isi EAS_PROJECT_ID di app/.env
npx eas-cli@latest env:create --name EXPO_PUBLIC_SUPABASE_URL --value <url> --environment production
npx eas-cli@latest env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <anon-key> --environment production
npx eas-cli@latest build --platform android --profile preview     # APK untuk dicoba
npx eas-cli@latest build --platform all --profile production      # untuk toko
npx eas-cli@latest submit --platform android                      # atau ios
```

Profil ada di `app/eas.json` (development, preview, production), masing-masing dengan channel EAS Update.

### Pembaruan tanpa rilis ulang (EAS Update)

Perubahan JavaScript (teks, layar, perbaikan bug) dikirim langsung ke aplikasi yang sudah terpasang:

```bash
cd app && npx eas-cli@latest update --channel production --message "Perbaikan teks hasil"
```

Perubahan yang menyentuh kode native (menambah library native, ikon, izin) butuh build baru dan menaikkan `versi`
di `merek/merek.json`. Soal dan paket tidak perlu update sama sekali karena diambil dari database.

## 7. Catatan kebijakan toko

- **Pembayaran.** Bawaan aplikasi: tombol beli hanya ada di web (`app/src/lib/kebijakan.ts`). Apple mewajibkan
  In-App Purchase untuk konten digital di iOS. Google Play mewajibkan Play Billing kecuali aplikasi ikut program
  billing alternatif untuk Indonesia. Ubah `BELI_DI` hanya setelah metode pembayaran diputuskan.
- **Hapus akun.** Sudah tersedia di layar Akun (syarat App Store dan Google Play).
- **Kebijakan privasi.** Kedua toko meminta URL kebijakan privasi. Data yang disimpan: email, nama panggilan,
  jawaban dan nilai tryout, data pembelian, foto bukti transfer.
- **Nama aplikasi.** Hindari kata "resmi", "BKN", atau janji kelulusan di nama dan deskripsi toko.
- **Disclaimer** non-pemerintah ada di `merek/merek.json` dan tampil di layar masuk, beranda, dan akun.

## 8. Format impor soal (Panel admin > paket > Impor)

Daftar JSON, satu objek per soal, urut sesuai tampilan. Contoh lengkap: `prototipe/data/twk.js`, `tiu.js`, `tkp.js`.

```json
[{
  "id": "TWK-01", "subtes": "TWK", "aspek": "Nasionalisme", "teks": "…",
  "opsi": [{ "huruf": "A", "teks": "…", "jebakan": "tampak-normatif", "alasan": "…" }, "… 5 opsi"],
  "kunci": "B",
  "pembahasan": { "dasar": "…", "alasanSalah": { "A": "…" }, "kataKunci": "…", "ringkasan": "…" }
}]
```

TKP tidak memakai `kunci`; setiap opsi punya `skor` 1 sampai 5, masing-masing sekali. Soal figural TIU memakai
`gambar` dan `deskripsi` (lihat `prototipe/data/gambar-figural.js`). Impor ditolak jika paket sudah pernah dikerjakan
peserta; buat paket baru agar riwayat nilai tetap benar.

## 9. Tes

Lihat bagian Tes di [README.md](README.md).
