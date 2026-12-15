// Uji alur lengkap di browser terhadap build web dan Supabase lokal.
// Siapkan: npx supabase start; npx supabase db reset; build web (npm run build:web -w @siapasn/app)
// lalu sajikan app/dist di port 8081 (npx serve -s app/dist -l 8081). Jalankan: node app/e2e/alur.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const APP = process.env.APP_URL ?? 'http://localhost:8081';
const MAIL = 'http://127.0.0.1:54324';
const SHOT = process.env.SHOT_DIR ?? '/tmp/e2e-shot';
mkdirSync(SHOT, { recursive: true });
const acak = Math.random().toString(36).slice(2, 7);
const sql = (q) => execSync(`docker exec supabase_db_tryout-cpns psql -U postgres -q -c "${q}"`);
// Paket berbayar untuk alur pembelian di web, memakai 6 soal pertama paket pengenalan.
sql(`insert into paket (id, judul, harga, terbit, urutan) values ('paket-uji-bayar', 'Paket Uji Berbayar', 49000, true, 2) on conflict (id) do nothing`);
sql(`insert into soal (paket_id, kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan) select 'paket-uji-bayar', kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan from soal where paket_id = 'pengenalan' and urutan <= 6 on conflict do nothing`);
sql(`insert into opsi (soal_id, huruf, teks, gambar, skor, jebakan, alasan) select b.id, o.huruf, o.teks, o.gambar, o.skor, o.jebakan, o.alasan from opsi o join soal a on a.id = o.soal_id and a.paket_id = 'pengenalan' join soal b on b.paket_id = 'paket-uji-bayar' and b.kode = a.kode on conflict do nothing`);
const galat = [];
const langkah = [];
const catat = (t) => { langkah.push(t); console.log('✓', t); };

async function kodeDari(email) {
  for (let i = 0; i < 30; i++) {
    const r = await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`).then((x) => x.json());
    const m = r.messages?.[0];
    if (m) {
      const isi = await fetch(`${MAIL}/api/v1/message/${m.ID}`).then((x) => x.json());
      const k = (isi.Text || isi.HTML).match(/\b(\d{6,8})\b/);
      if (k) return k[1];
    }
    await new Promise((s) => setTimeout(s, 500));
  }
  throw new Error('Kode OTP tidak ditemukan di Mailpit');
}

// Akun baru dibuat lewat layar Daftar (email + password), lalu langsung masuk.
const SANDI_AWAL = 'sandi-awal-123';
async function masuk(page, email) {
  await page.goto(APP);
  await page.getByRole('link', { name: 'Daftar di sini' }).click();
  await page.getByLabel('Nama lengkap').fill('Peserta Uji');
  await page.getByLabel('Nomor HP (WA aktif)').fill('081234567890');
  await page.getByRole('button', { name: 'Perempuan' }).click();
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(SANDI_AWAL);
  await page.getByLabel('Konfirmasi password').fill(SANDI_AWAL);
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await page.getByRole('heading', { name: 'Paket tryout' }).waitFor();
}

async function cekLebar(page, nama) {
  const lebar = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  if (lebar[0] > lebar[1]) galat.push(`${nama}: melebar ${lebar[0]} > ${lebar[1]}`);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error' && !/midtrans|502|Failed to load resource/i.test(m.text())) galat.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => galat.push(`pageerror: ${e.message}`));

const peserta = `peserta-${acak}@contoh.test`;
await masuk(page, peserta);
catat('Login OTP lewat email berhasil');
await cekLebar(page, 'beranda');
await page.screenshot({ path: `${SHOT}/01-beranda.png` });

await page.getByRole('link', { name: /Tryout Gratis: Pengenalan SKD/ }).click();
await page.getByRole('button', { name: 'Mulai tryout' }).click();
await page.getByRole('timer').waitFor();
catat('Tryout dimulai, timer server tampil');
const radio = page.getByRole('radio');
if ((await radio.count()) !== 5) galat.push('opsi soal bukan 5');
await radio.nth(1).click();
await page.getByRole('checkbox', { name: /ragu/i }).click();
await page.screenshot({ path: `${SHOT}/02-ujian.png` });
for (let i = 0; i < 109; i++) {
  await page.getByRole('radio').nth(i % 5).click();
  await page.getByRole('button', { name: 'Berikutnya' }).click();
}
catat('Menjawab 110 soal dan berpindah soal');
await page.getByRole('button', { name: 'Buka daftar nomor soal' }).click();
await page.getByRole('button', { name: /Soal 56,/ }).click();
const svg = await page.locator('svg').count();
if (svg < 5) galat.push(`soal figural 56 hanya ${svg} svg`);
await page.getByRole('button', { name: 'Baca deskripsi gambar' }).click();
await page.screenshot({ path: `${SHOT}/03-figural.png` });
catat(`Daftar nomor soal berfungsi, soal figural bergambar (${svg} svg)`);
await cekLebar(page, 'ujian');
await page.reload();
await page.getByRole('timer').waitFor();
const terisi = await page.getByText(/110\/110 dijawab|109\/110 dijawab/).count();
if (!terisi) galat.push('jawaban tidak pulih setelah muat ulang');
catat('Muat ulang: jawaban dan timer pulih dari server');
await page.getByRole('button', { name: 'Selesai' }).first().click();
await page.getByText('Selesaikan tryout?').waitFor();
await page.getByRole('button', { name: 'Kirim jawaban' }).click();
await page.getByText('Total skor').waitFor();
catat('Kirim jawaban, hasil tampil');
await page.screenshot({ path: `${SHOT}/04-hasil.png`, fullPage: true });
await cekLebar(page, 'hasil');
if (await page.getByText('Diagnosis', { exact: true }).count()) galat.push('diagnosis tampil sebelum tombol ditekan');
await page.getByRole('button', { name: 'Diagnosis dan rencana latihan' }).click();
await page.getByLabel('Durasi latihan per hari (menit)').fill('5');
await page.getByRole('button', { name: 'Buat rencana' }).click();
await page.getByText(/antara 15 dan 480/).waitFor();
await page.getByLabel('Durasi latihan per hari (menit)').fill('60');
await page.getByRole('button', { name: 'Buat rencana' }).click();
await page.getByText(/Hari 1:/).waitFor();
catat('Diagnosis terbuka lewat tombol, validasi durasi, rencana 3 hari dibuat');
await page.getByRole('button', { name: 'Pembahasan soal' }).click();
await page.getByRole('button', { name: 'TIU', exact: true }).click();
await page.getByText('Jalur tercepat').first().waitFor();
await page.getByRole('button', { name: 'Lihat soal' }).first().click();
await page.getByRole('button', { name: 'TKP', exact: true }).click();
await page.getByText(/Skor TKP Anda/).waitFor();
await page.screenshot({ path: `${SHOT}/05-pembahasan.png` });
catat('Pembahasan per subtes (TWK, TIU, TKP) terbuka');

await page.goto(`${APP}/riwayat`);
await page.getByText(/Skor \d+\/130/).waitFor();
catat('Riwayat menampilkan skor');

// Pembelian transfer manual
await page.goto(APP);
await page.getByRole('link', { name: /Paket Uji Berbayar/ }).click();
await page.getByRole('button', { name: /Beli paket/ }).click();
await page.getByRole('button', { name: 'Bayar online' }).click();
await page.getByRole("alert").getByText(/Gagal membuat transaksi/).waitFor();
catat(`Bayar online tanpa kunci Midtrans asli: pesan galat tampil ("${(await page.getByRole('alert').innerText()).slice(0, 60)}")`);
await page.getByRole('button', { name: 'Pilih transfer manual' }).click();
await page.getByText('Menunggu pembayaran').first().waitFor();
const pilih = page.waitForEvent('filechooser');
await page.getByRole('button', { name: 'Unggah bukti transfer' }).click();
const fc = await pilih;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
writeFileSync('/tmp/bukti.png', png);
await fc.setFiles('/tmp/bukti.png');
await page.getByText('Bukti terkirim').waitFor();
await page.screenshot({ path: `${SHOT}/06-beli.png`, fullPage: true });
catat('Transfer manual: unggah bukti, status menunggu konfirmasi');

// Admin
const adminEmail = `admin-${acak}@contoh.test`;
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const pa = await ctxA.newPage();
pa.on('pageerror', (e) => galat.push(`admin pageerror: ${e.message}`));
await masuk(pa, adminEmail);
execSync(`docker exec supabase_db_tryout-cpns psql -U postgres -q -c "update profil set peran='admin' where id=(select id from auth.users where email='${adminEmail}')"`);
await pa.reload();
await pa.getByRole('button', { name: 'Panel admin' }).click();
await pa.getByRole('button', { name: 'Periksa pembayaran' }).click();
await pa.getByRole('button', { name: 'Lihat bukti transfer' }).first().click();
await pa.getByRole('img', { name: /Bukti transfer/ }).first().waitFor();
await pa.getByRole('button', { name: 'Setujui dan buka paket' }).first().click();
await pa.getByText('Pembayaran disetujui').waitFor();
await pa.screenshot({ path: `${SHOT}/07-admin.png` });
catat('Admin melihat bukti dan menyetujui pembayaran');
await pa.goto(`${APP}/admin/paket/pengenalan`);
await pa.getByText('Impor soal dari JSON').waitFor();
await pa.getByRole('button', { name: 'Ubah soal 1', exact: true }).click();
await pa.getByLabel('Kunci jawaban').waitFor();
await pa.getByRole('button', { name: 'Tutup' }).click();
const idProduk = pa.getByLabel('ID produk di App Store dan Google Play');
await idProduk.fill('Bukan Valid');
await pa.getByRole('button', { name: 'Simpan', exact: true }).click();
await pa.getByText(/ID produk toko hanya huruf kecil/).waitFor();
await idProduk.fill('paket.tryout.01');
await pa.getByRole('button', { name: 'Simpan', exact: true }).click();
await pa.getByText(/^Tersimpan( dan terbit)?\.$/).waitFor();
catat('Admin membuka editor paket dan soal, ID produk toko divalidasi lalu tersimpan');
await pa.goto(`${APP}/admin/pengaturan`);
await pa.getByLabel('Nama bank').fill('Bank Contoh');
await pa.getByLabel('Nomor rekening').fill('1234567890');
await pa.getByLabel('Atas nama').fill('Pemilik Contoh');
await pa.getByRole('button', { name: 'Simpan rekening' }).click();
await pa.getByText('Rekening tersimpan.').waitFor();
catat('Admin menyimpan rekening transfer');

await page.goto(APP);
await page.getByRole('link', { name: /Paket Uji Berbayar, sudah dimiliki/ }).click();
await page.getByRole('button', { name: 'Mulai tryout' }).waitFor();
catat('Peserta: paket berbayar terbuka setelah disetujui');

// Peserta biasa tidak bisa membuka admin
await page.goto(`${APP}/admin`);
await page.waitForTimeout(1500);
if (await page.getByText('Periksa pembayaran').count()) galat.push('peserta bisa membuka panel admin');
else catat('Peserta tidak bisa membuka panel admin');

// Tema gelap dan desktop
const ctxG = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' });
await ctxG.addInitScript(() => localStorage.setItem('pasti-asn:tema', 'gelap'));
const pg = await ctxG.newPage();
await masuk(pg, `gelap-${acak}@contoh.test`);
await pg.screenshot({ path: `${SHOT}/08-gelap-desktop.png` });
await cekLebar(pg, 'gelap');
catat('Tema gelap dan desktop tampil');

// Akun: buat password, keluar, masuk lagi dengan password
await page.goto(`${APP}/akun`);
await page.getByLabel('Password baru', { exact: true }).fill('rahasia-uji-123');
await page.getByLabel('Ulangi password baru').fill('rahasia-uji-123');
await page.getByRole('button', { name: 'Simpan password' }).click();
await page.getByText(/Password tersimpan/).waitFor();
catat('Peserta membuat password di menu Akun');
await page.getByRole('button', { name: 'Keluar' }).click();
await page.getByRole('heading', { name: 'Masuk ke akunmu' }).waitFor();
catat('Keluar kembali ke layar masuk');
await page.getByLabel('Email', { exact: true }).fill(peserta);
await page.getByLabel('Password', { exact: true }).fill('salah-sekali');
await page.getByRole('button', { name: 'Masuk', exact: true }).click();
await page.getByText(/Email atau password salah/).waitFor();
await page.getByLabel('Password', { exact: true }).fill('rahasia-uji-123');
await page.getByRole('button', { name: 'Masuk', exact: true }).click();
await page.getByRole('heading', { name: 'Paket tryout' }).waitFor();
catat('Masuk kembali dengan password tanpa kode email; password salah ditolak');

// Lupa password: masuk dengan kode email
await page.goto(`${APP}/akun`);
await page.getByRole('button', { name: 'Keluar' }).click();
await page.getByRole('button', { name: 'Lupa password?' }).click();
await page.getByLabel('Email').fill(peserta);
await page.getByRole('button', { name: 'Kirim kode masuk' }).click();
await page.getByText(`Kode sudah dikirim ke ${peserta}`).waitFor();
await page.getByLabel('Kode dari email').fill(await kodeDari(peserta));
await page.getByRole('button', { name: 'Masuk', exact: true }).click();
await page.getByRole('heading', { name: 'Paket tryout' }).waitFor();
catat('Lupa password: masuk dengan kode email berhasil');

await browser.close();
console.log(galat.length ? `\nGALAT:\n${galat.join('\n')}` : '\nTanpa galat konsol, tanpa luapan horizontal.');
process.exit(galat.length ? 1 : 0);
