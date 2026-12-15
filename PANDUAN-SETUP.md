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
3. Isi paket gratis Pengenalan SKD (110 soal): buka **SQL Editor**, tempel isi `supabase/seed.sql`, jalankan. Bila editor menolak karena terlalu besar, jalankan `supabase/bank-soal/per-bagian/pengenalan-bagian-1.sql` lalu `pengenalan-bagian-2.sql`.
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

## 2b. Masuk dengan Google **[akun Anda]**

1. Google Cloud Console > APIs & Services > OAuth consent screen: isi nama aplikasi "Pasti ASN", email dukungan, logo, dan domain `pastiasn.id`. Terbitkan (Publish app) agar semua orang bisa masuk.
2. Credentials > Create credentials > OAuth client ID > **Web application**.
   - Authorized JavaScript origins: `https://pastiasn.id`
   - Authorized redirect URIs: `https://<ref-proyek>.supabase.co/auth/v1/callback` (salin dari Supabase > Authentication > Sign In / Providers > Google).
3. Supabase > Authentication > Sign In / Providers > **Google**: aktifkan, tempel Client ID dan Client Secret, simpan.
4. Supabase > Authentication > URL Configuration > Redirect URLs, tambahkan:
   `https://pastiasn.id/app/`, `https://*.pastiasn.pages.dev/app/`, dan `pastiasn://masuk-google` (untuk aplikasi Android dan iOS).

Tombol "Masuk dengan Google" dan "Daftar dengan Google" sudah ada di layar masuk dan daftar. Sebelum langkah di atas selesai, tombol itu menampilkan pesan bahwa provider belum aktif.

## 2c. Data formasi (halaman Cari formasi) **[akun Anda]**

Data formasi disimpan di tabel `formasi` dan diisi dengan skrip:

```bash
SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<service-role> \
  node supabase/skrip/impor-formasi.mjs formasi-2026.csv --ganti-tahun
```

Kolom CSV: `tahun, jenis_pengadaan, jenis_formasi, instansi, unit_kerja, lokasi, jabatan, jenjang, jurusan, kuota, butuh_str, sumber, kode_sumber`. Beberapa jenjang atau jurusan dipisah titik koma, misalnya `S-1;D-IV`. Sumber data harus resmi (SSCASN BKN atau pengumuman instansi). Halaman bisa dibuka tanpa login di `https://pastiasn.id/app/formasi`, dan pencarian di halaman depan mengarah ke sana.

**Langsung dari SSCASN.** Server BKN menolak akses otomatis, jadi datanya diambil lewat peramban Anda:

1. Buka `https://api-rekrutmen.bkn.go.id/portal/api/spf/01a1f6d0-b9de-7098-8ffc-ea929f5ad285` (Seleksi CASN Nasional 2026). Daftar ID seleksi lain ada di `https://api-rekrutmen.bkn.go.id/portal/api/event`.
2. Simpan halaman itu (Ctrl+S atau Cmd+S) sebagai `spf-nasional-2026.json`.
3. Cek dulu tanpa menulis apa pun: `node supabase/skrip/impor-formasi.mjs spf-nasional-2026.json --uji`
4. Impor: jalankan perintah di atas dengan berkas itu dan `--ganti-tahun`. Kolom SSCASN (nama_jabatan, instansi, lokasi_formasi, nama_pendidikan, jumlah, is_butuh_str) diubah otomatis; data gaji tidak ikut disimpan.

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

## 3b. Pembelian di aplikasi: App Store dan Google Play **[akun Anda]**

Cara bayar per platform:

| Platform | Cara bayar | Yang diterima |
|---|---|---|
| iOS | In-App Purchase (wajib Apple untuk konten digital) | metode di akun Apple pengguna |
| Android | Google Play Billing (wajib Google) | QRIS, GoPay, DANA, OVO, ShopeePay, pulsa, kartu |
| Web | Midtrans atau transfer manual | semua metode Midtrans, transfer bank |

Paket yang dibeli di satu platform terbuka di semua platform untuk akun yang sama. Setiap pembelian di aplikasi
dicek langsung ke server Apple atau Google oleh Edge Function `iap-verifikasi` sebelum paket dibuka, dan satu
transaksi hanya bisa dipakai satu akun.

**Produk.** Untuk setiap paket berbayar, buat produk **sekali beli** dengan ID yang sama persis di kedua toko,
misalnya `paket.tryout.02`, lalu isi ID itu di **Panel admin > paket > ID produk di App Store dan Google Play**.
Paket tanpa ID produk tidak bisa dibeli di aplikasi (pesan "belum bisa dibeli di aplikasi" tampil). Harga di
aplikasi mengikuti harga yang Anda atur di toko, bukan kolom harga di admin.

- App Store Connect: aplikasi > **Monetization > In-App Purchases > +**, tipe **Non-Consumable**.
- Play Console: aplikasi > **Monetize with Play > Products > In-app products > Create product**.

**Kunci Apple.** App Store Connect > **Users and Access > Integrations > In-App Purchase**, buat kunci, unduh file
`.p8` (hanya bisa diunduh sekali), catat Key ID dan Issuer ID.

**Kunci Google.**
1. Di Google Cloud Console, aktifkan **Google Play Android Developer API**, buat service account, lalu buat kunci JSON.
2. Di Play Console, **Users and permissions > Invite new users**, masukkan email service account, beri izin
   **View financial data** dan **Manage orders and subscriptions** untuk aplikasi ini. Izin baru bisa butuh
   hingga 24 jam sebelum aktif.

**Simpan sebagai secrets dan kirim fungsinya:**
```bash
npx supabase secrets set APPLE_ISSUER_ID=<issuer-id> APPLE_KEY_ID=<key-id> APPLE_BUNDLE_ID=id.pastiasn.app \
  APPLE_PRIVATE_KEY="$(cat SubscriptionKey_XXXX.p8)"
npx supabase secrets set GOOGLE_PACKAGE_NAME=id.pastiasn.app GOOGLE_SERVICE_ACCOUNT_JSON="$(cat kunci-google.json)"
npx supabase functions deploy iap-verifikasi
```

**Uji sebelum rilis.** iOS: akun Sandbox di App Store Connect > Users and Access > Sandbox, lalu beli dari build
TestFlight (fungsi otomatis mencoba server produksi lalu sandbox). Android: tambahkan email penguji di Play Console
> **Settings > License testing**, unggah build ke jalur Internal testing, beli dengan akun penguji.

Pembelian di aplikasi butuh development build atau build toko, tidak jalan di Expo Go. Tombol **Pulihkan pembelian**
ada di halaman paket dan di layar Akun (syarat Apple).

## 4. Menjalankan aplikasi

```bash
cp app/.env.contoh app/.env   # isi URL dan anon key dari Supabase > Project Settings > API
npm run web -w @siapasn/app   # buka di browser
npm run start -w @siapasn/app # pindai QR dengan Expo Go di ponsel
```

Expo Go cukup untuk mencoba tryout. Untuk mencoba pembelian di aplikasi, pakai development build:
`npx eas-cli@latest build --profile development --platform android` (atau ios).

## 5. Web (pastiasn.id)

Situs dibangun dengan `npm run build:situs` ke folder `dist/`:

- `dist/` berisi halaman depan statis dari folder `web/` (tampil di https://pastiasn.id).
- `dist/app/` berisi versi web aplikasi, termasuk panel admin (tampil di https://pastiasn.id/app).

Hosting memakai **Cloudflare Pages** paket gratis: boleh untuk situs komersial, tanpa label iklan, dan trafik
tidak dibatasi. Tidak ada variabel yang perlu diisi: alamat dan kunci publik Supabase diambil dari profil
`production` di `app/eas.json`. Skrip build juga menulis `dist/_redirects` (setiap halaman aplikasi diarahkan ke
`/app/`), `dist/_headers`, dan `dist/app/404.html`. `netlify.toml` masih disimpan sebagai cadangan.

### Pindah dari Netlify ke Cloudflare Pages **[akun Anda]**

1. Daftar gratis di dash.cloudflare.com.
2. **Workers & Pages > Create > Pages > Connect to Git**. Izinkan akses ke repo `InHerDream/tryout-cpns`.
3. Isi pengaturan build:
   - Production branch: `claude/project-thread-5dtftp` (cabang yang sekarang dipakai Netlify)
   - Framework preset: `None`
   - Build command: `npm run build:situs`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
4. **Save and Deploy**. Setelah selesai, cek `https://<nama-proyek>.pages.dev` dan `https://<nama-proyek>.pages.dev/app`.
5. Pindahkan domain. Domain apex (`pastiasn.id` tanpa www) hanya bisa dipasang bila DNS-nya dikelola Cloudflare:
   - Di Cloudflare: **Add a domain**, ketik `pastiasn.id`, pilih paket **Free**. Cloudflare menyalin record DNS yang ada (cek record email/MX ikut tersalin).
   - Cloudflare memberi dua nameserver (mis. `xxx.ns.cloudflare.com`). Di panel Exabytes, ganti nameserver domain ke dua alamat itu. Biasanya aktif dalam beberapa jam.
   - Setelah domain berstatus Active: buka proyek Pages > **Custom domains** > tambahkan `pastiasn.id` lalu `www.pastiasn.id`. Cloudflare mengganti record lama ke Pages otomatis.
6. Di Supabase > Authentication > URL Configuration, tambahkan `https://*.pastiasn.pages.dev/app/` ke Redirect URLs bila ingin mencoba login di alamat pratinjau. `https://pastiasn.id/app/` tetap sama.
7. Setelah pastiasn.id terbuka dari Cloudflare, hapus situs di Netlify (Project configuration > Delete project) agar tidak ada dua salinan.

Setelah domain aktif, Site URL Supabase tetap `https://pastiasn.id/app` dan secret `APP_URL=https://pastiasn.id/app` untuk Midtrans.
Di web, paket dibeli lewat Midtrans atau transfer manual.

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

- **Pembayaran.** iOS memakai In-App Purchase, Android memakai Google Play Billing, web memakai Midtrans dan
  transfer (aturan ada di `app/src/lib/kebijakan.ts`). Aplikasi iOS dan Android tidak menampilkan tautan atau
  ajakan membayar di web, karena kedua toko melarangnya untuk konten digital. Midtrans di dalam aplikasi Android
  hanya boleh lewat program user choice billing Google, yang tetap mewajibkan Play Billing sebagai pilihan.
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
