# Aplikasi tryout SKD CPNS

Aplikasi tryout SKD (TWK, TIU, TKP) untuk web, Android, dan iOS. Nama dan logo saat ini **Pasti ASN** dan
bisa diganti di satu tempat: folder [`merek/`](merek/README.md).

| Folder | Isi |
|---|---|
| `app/` | Aplikasi Expo (expo-router) untuk peserta dan admin. Satu kode untuk web, Android, iOS. |
| `supabase/` | Migrasi database, keamanan (RLS), fungsi penilaian, pembayaran, Edge Function Midtrans, tes. |
| `packages/inti/` | Logika bersama tanpa UI: skor, diagnosis, rencana latihan 3 hari, gambar soal figural. |
| `merek/` | Nama, judul toko, warna, logo, ikon. |
| `prototipe/` | Prototipe web statis awal beserta bank soal paket 01 (sumber data seed). |

Fitur: login kode email (tanpa kata sandi), daftar paket gratis dan berbayar, tryout berwaktu dengan jam server,
ragu-ragu dan daftar nomor, hasil per subtes dengan ambang batas, diagnosis dan pembahasan yang dibuka lewat tombol,
rencana latihan 3 hari, riwayat, hapus akun, pembelian (Midtrans dan transfer manual dengan bukti), panel admin
(konfirmasi pembayaran, paket, soal, impor JSON, rekening). Kunci jawaban dan pembahasan tidak pernah dikirim ke
perangkat sebelum percobaan selesai.

Cara memasang, menghubungkan Supabase, Midtrans, App Store dan Google Play, serta membuat build toko: [PANDUAN-SETUP.md](PANDUAN-SETUP.md).

## Tes

```bash
npm test                       # logika inti dan prototipe
npx supabase start && npx supabase db reset
npm run env:uji                # kunci uji dan server tiruan Apple/Google untuk Edge Function
npx supabase functions serve --env-file supabase/functions/.env.uji   # di terminal lain
npm run test:db                # 15 tes database, keamanan, Midtrans, App Store, Google Play (butuh Docker)
npm run build:web -w @siapasn/app && npx serve -s app/dist -l 8081
node app/e2e/alur.mjs          # uji alur di browser (butuh Playwright)
```

Soal adalah latihan buatan, bukan soal asli ujian. Rujukan pasal ditandai "(verifikasi di sumber resmi)".
Aplikasi ini independen dan tidak berafiliasi dengan BKN atau instansi pemerintah.
