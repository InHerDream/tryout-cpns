// Membuat tangkapan layar App Store dan Google Play dari build web aplikasi.
// Server Supabase ditiru di browser (tidak ada data sungguhan yang dibaca atau ditulis),
// soal diambil dari seed bank soal sehingga yang tampil adalah isi paket yang sebenarnya.
//
// Siapkan build web yang menunjuk ke server tiruan:
//   cd app && EXPO_PUBLIC_SUPABASE_URL=https://tiruan.supabase.co EXPO_PUBLIC_SUPABASE_ANON_KEY=tiruan npx expo export --platform web
// Jalankan dari akar repo:
//   node toko/skrip/tangkap-layar.mjs [path/seed.sql]
// Hasil: toko/tangkapan/{ios-6.9,ios-ipad-13,android}/NN-nama.png dan toko/grafis/fitur-play-1024x500.png
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { hitungSkor } from '../../packages/inti/src/skor.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const AKAR = resolve(import.meta.dirname, '../..');
const DIST = join(AKAR, 'app/dist');
const KELUAR = join(AKAR, 'toko/tangkapan');
const SEED = resolve(process.argv[2] ?? join(AKAR, 'supabase/seed.sql'));
const merek = JSON.parse(readFileSync(join(AKAR, 'merek/merek.json'), 'utf8'));
const W = merek.warna;
if (!existsSync(join(DIST, 'index.html'))) throw new Error('Build web belum ada di app/dist. Lihat petunjuk di kepala berkas.');

// ---------- data paket dari seed ----------
function bacaSeed(path) {
  const s = readFileSync(path, 'utf8');
  const paket = [];
  const reP = /insert into public\.paket \(id, judul, deskripsi, catatan, durasi_detik, harga, terbit, urutan\)\s*values \('([^']+)',\s*'((?:[^']|'')*)',\s*'((?:[^']|'')*)',\s*'((?:[^']|'')*)',\s*(\d+),\s*(\d+),\s*(true|false),\s*(\d+)\)/g;
  for (const m of s.matchAll(reP)) {
    paket.push({ id: m[1], judul: m[2].replace(/''/g, "'"), deskripsi: m[3].replace(/''/g, "'"), catatan: m[4].replace(/''/g, "'"),
      durasi_detik: +m[5], harga: +m[6], terbit: true, urutan: +m[8], produk_toko: null });
  }
  const i = s.indexOf("with data as (select '") + "with data as (select '".length;
  const mentah = JSON.parse(s.slice(i, s.indexOf("'::jsonb", i)).replace(/''/g, "'"));
  const soal = mentah.map((q) => ({
    id: q.kode, subtes: q.subtes, aspek: q.aspek, subaspek: q.subaspek ?? undefined, dilema: q.dilema ?? undefined,
    teks: q.teks, deskripsi: q.deskripsi, gambar: q.gambar, targetDetik: q.target_detik ?? undefined, kunci: q.kunci ?? undefined,
    pembahasan: q.pembahasan,
    opsi: q.opsi.map((o) => ({ huruf: o.huruf, teks: o.teks, gambar: o.gambar ?? undefined, skor: o.skor ?? undefined, jebakan: o.jebakan ?? undefined, alasan: o.alasan ?? undefined })),
  }));
  return { paket, soal };
}
const { paket, soal } = bacaSeed(SEED);
console.log(`Seed: ${paket.length} paket, ${soal.length} soal paket pertama`);

// Jawaban contoh yang realistis: TWK dan TKP lolos tipis, TIU kurang sedikit.
const jawaban = {};
const waktu = {};
const target = { TWK: 0.6, TIU: 0.42, TKP: 0.55 };
const hitung = { TWK: 0, TIU: 0, TKP: 0 };
const jumlah = { TWK: 0, TIU: 0, TKP: 0 };
soal.forEach((q) => { jumlah[q.subtes]++; });
soal.forEach((q, i) => {
  const ke = hitung[q.subtes]++;
  const benar = (ke * 7919) % jumlah[q.subtes] < target[q.subtes] * jumlah[q.subtes];
  if (q.subtes === 'TKP') {
    const urut = [...q.opsi].sort((a, b) => b.skor - a.skor);
    jawaban[q.id] = (benar ? urut[0] : urut[1 + (ke % 2)]).huruf;
  } else {
    const salah = q.opsi.filter((o) => o.huruf !== q.kunci);
    // Soal terakhir tiap subtes dibiarkan kosong supaya status "kosong" ikut terlihat.
    if (ke === jumlah[q.subtes] - 1) return;
    jawaban[q.id] = benar ? q.kunci : salah[ke % salah.length].huruf;
  }
  waktu[q.id] = 25 + ((i * 37) % 80);
});
const hasil = hitungSkor(soal, jawaban);
console.log(`Hasil contoh: TWK ${hasil.TWK.skor}, TIU ${hasil.TIU.skor}, TKP ${hasil.TKP.skor}, total ${hasil.total}`);

const p0 = paket[0];
const PID_SELESAI = '11111111-1111-4111-8111-111111111111';
const PID_JALAN = '22222222-2222-4222-8222-222222222222';
const sekarang = Date.now();
const iso = (ms) => new Date(ms).toISOString();
const percobaanSelesai = {
  id: PID_SELESAI, paket_id: p0.id, status: 'selesai', mulai: iso(sekarang - 26 * 3600e3), batas: iso(sekarang - 26 * 3600e3 + p0.durasi_detik * 1e3),
  selesai: iso(sekarang - 25 * 3600e3), jawaban, ragu: {}, waktu, hasil, paket: { judul: p0.judul },
};
// Percobaan berjalan untuk layar ujian: sebagian soal sudah terisi.
const jawabanJalan = {}; const raguJalan = {};
soal.slice(0, 41).forEach((q, i) => { if (i % 9 !== 4) jawabanJalan[q.id] = q.opsi[(i * 3) % 5].huruf; if (i % 11 === 3) raguJalan[q.id] = true; });

const USER = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'peserta@contoh.test', app_metadata: {}, user_metadata: {}, created_at: iso(sekarang) };

// ---------- server statis untuk app/dist ----------
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = join(DIST, u);
  if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) f = join(DIST, 'index.html');
  res.writeHead(200, { 'content-type': MIME[extname(f)] ?? 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, r));
const APP = `http://localhost:${server.address().port}`;

// ---------- server Supabase tiruan ----------
async function tiru(page, { soalPembuka = 0 } = {}) {
  await page.route(/supabase\.co\//, async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    const objek = (req.headers().accept ?? '').includes('vnd.pgrst.object');
    const json = (data) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(data) });
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    const p = u.pathname;
    if (p.startsWith('/auth/v1/user')) return json(USER);
    if (p.startsWith('/auth/v1/')) return json({});
    if (p === '/rest/v1/profil') return json(objek ? { id: USER.id, nama: '', peran: 'peserta' } : [{ id: USER.id, nama: '', peran: 'peserta' }]);
    if (p === '/rest/v1/paket') {
      const id = u.searchParams.get('id')?.replace('eq.', '');
      if (id) { const x = paket.find((k) => k.id === id) ?? null; return json(objek ? x : x ? [x] : []); }
      return json(paket.slice(0, 4));
    }
    if (p === '/rest/v1/akses_paket') return json([]);
    if (p === '/rest/v1/pembelian') return json([]);
    if (p === '/rest/v1/percobaan') {
      const id = u.searchParams.get('id')?.replace('eq.', '');
      if (id === PID_SELESAI) return json(objek ? percobaanSelesai : [percobaanSelesai]);
      return json([percobaanSelesai]);
    }
    if (p === '/rest/v1/rpc/soal_percobaan') {
      return json({
        percobaan: { id: PID_JALAN, paket_id: p0.id, status: 'berjalan', mulai: iso(sekarang - 2412e3), batas: iso(sekarang - 2412e3 + p0.durasi_detik * 1e3),
          sekarang: iso(Date.now()), jawaban: jawabanJalan, ragu: raguJalan, waktu: {} },
        paket: { id: p0.id, judul: p0.judul, catatan: p0.catatan, durasi_detik: p0.durasi_detik },
        soal: soal.map((q) => ({ id: q.id, subtes: q.subtes, aspek: q.aspek, teks: q.teks, deskripsi: q.deskripsi, gambar: q.gambar, opsi: q.opsi.map((o) => ({ huruf: o.huruf, teks: o.teks, gambar: o.gambar })) })),
      });
    }
    if (p === '/rest/v1/rpc/pembahasan_percobaan') return json(soal);
    if (p.startsWith('/rest/v1/rpc/')) return json(null);
    return json([]);
  });
  // Sesi tiruan di penyimpanan browser, sama seperti setelah peserta masuk.
  const kepala = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const isi = Buffer.from(JSON.stringify({ sub: USER.id, role: 'authenticated', exp: Math.floor(sekarang / 1000) + 86400 * 365 })).toString('base64url');
  const sesi = { access_token: `${kepala}.${isi}.tanda`, refresh_token: 'tiruan', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(sekarang / 1000) + 86400 * 365, user: USER };
  await page.addInitScript((s) => { localStorage.setItem('sb-tiruan-auth-token', JSON.stringify(s)); localStorage.setItem('bagian:' + '11111111-1111-4111-8111-111111111111', ''); }, sesi);
  void soalPembuka;
}

// ---------- adegan ----------
const TIU_FIGURAL = soal.findIndex((q) => q.subtes === 'TIU' && q.gambar && q.gambar.jenis === 'matriks');
const TIU_FIG = TIU_FIGURAL >= 0 ? TIU_FIGURAL : soal.findIndex((q) => q.gambar);
const TWK_ISI = soal.findIndex((q, i) => q.subtes === 'TWK' && q.teks.length < 420 && i > 2);
// Jawaban terpilih ikut terlihat di layar ujian.
jawabanJalan[soal[TWK_ISI].id] = 'B';

const ADEGAN = [
  { nama: '01-hasil', judul: 'Tahu persis subtes mana yang belum lolos', sub: 'Skor TWK, TIU, dan TKP dibandingkan langsung dengan ambang batas SKD.',
    buka: async (pg) => { await pg.goto(`${APP}/hasil/${PID_SELESAI}`); await pg.getByText('Total skor').waitFor(); } },
  { nama: '02-ujian', judul: 'Simulasi CAT 110 soal, 100 menit', sub: 'Timer berjalan, tandai ragu-ragu, lompat ke nomor mana saja.',
    buka: async (pg) => { await pg.goto(`${APP}/ujian/${PID_JALAN}`); await pg.getByText('dijawab').first().waitFor(); await lompat(pg, TWK_ISI); } },
  { nama: '03-figural', judul: 'Soal TIU figural bergambar', sub: 'Serial, analogi gambar, dan penalaran matriks sesuai kisi-kisi 2026.',
    buka: async (pg) => { await pg.goto(`${APP}/ujian/${PID_JALAN}`); await pg.getByText('dijawab').first().waitFor(); await lompat(pg, TIU_FIG); } },
  { nama: '04-pembahasan', judul: 'Pembahasan untuk setiap pilihan', sub: 'Jalur lengkap, jalur cepat, dan letak jebakan di tiap pengecoh.',
    buka: async (pg) => {
      await pg.goto(`${APP}/hasil/${PID_SELESAI}`); await pg.getByText('Total skor').waitFor();
      await pg.getByRole('button', { name: 'Pembahasan soal' }).click();
      await pg.getByRole('button', { name: 'TIU', exact: true }).click();
      const k = pg.getByText('Jalur lengkap').first(); await k.waitFor();
      await gulirKe(pg, pg.getByRole('tablist'));
    } },
  { nama: '05-diagnosis', judul: 'Diagnosis kesalahan dan rencana 3 hari', sub: 'Konsep, ketelitian, waktu, atau terjebak pengecoh. Lalu jadwal latihannya.',
    buka: async (pg) => {
      await pg.goto(`${APP}/hasil/${PID_SELESAI}`); await pg.getByText('Total skor').waitFor();
      await pg.getByRole('button', { name: 'Diagnosis dan rencana latihan' }).click();
      await pg.getByRole('heading', { name: 'Diagnosis' }).waitFor();
      await gulirKe(pg, pg.getByRole('heading', { name: 'Diagnosis' }));
    } },
  { nama: '06-beranda', judul: 'Paket tryout dan skor terakhir di satu layar', sub: 'Lanjutkan latihan dari subtes yang paling perlu dikejar.',
    buka: async (pg) => { await pg.goto(`${APP}/`); await pg.getByRole('heading', { name: 'Paket tryout' }).waitFor(); } },
];

async function lompat(pg, i) {
  if (i <= 0) return;
  await pg.getByRole('button', { name: 'Buka daftar nomor soal' }).click();
  await pg.getByRole('button', { name: new RegExp(`^Soal ${i + 1},`) }).click();
  await pg.waitForTimeout(300);
}
async function gulirKe(pg, loc) {
  await loc.evaluate((el) => {
    let p = el.parentElement;
    while (p && !(p.scrollHeight > p.clientHeight + 4 && getComputedStyle(p).overflowY !== 'visible')) p = p.parentElement;
    const atas = el.getBoundingClientRect().top - (p ? p.getBoundingClientRect().top : 0);
    (p ?? document.scrollingElement).scrollBy(0, atas - 8);
  });
  await pg.waitForTimeout(300);
}

// ---------- komposisi gambar toko ----------
// Huruf disisipkan sebagai data URL karena halaman setContent tidak boleh membaca file:// .
const huruf = (f) => `data:font/ttf;base64,${readFileSync(join(AKAR, 'node_modules/@expo-google-fonts', f)).toString('base64')}`;
const CSS_HURUF = `
@font-face{font-family:Nunito;font-weight:800;src:url(${huruf('nunito/800ExtraBold/Nunito_800ExtraBold.ttf')})}
@font-face{font-family:Hanken;font-weight:400;src:url(${huruf('hanken-grotesk/400Regular/HankenGrotesk_400Regular.ttf')})}
@font-face{font-family:Hanken;font-weight:600;src:url(${huruf('hanken-grotesk/600SemiBold/HankenGrotesk_600SemiBold.ttf')})}`;

function htmlKomposisi({ gambar, judul, sub, lebar, tinggi, layar }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS_HURUF}
  *{box-sizing:border-box;margin:0}
  body{width:${lebar}px;height:${tinggi}px;background:${W.latar};color:${W.tinta};font-family:Hanken;overflow:hidden;display:flex;flex-direction:column;align-items:center}
  .teks{padding:${tinggi * 0.055}px ${lebar * 0.08}px 0;text-align:center;display:grid;gap:${tinggi * 0.012}px}
  h1{font:800 ${lebar * 0.072}px/1.12 Nunito;letter-spacing:-.01em}
  h1 span{background:linear-gradient(transparent 62%, ${W.aksen} 62%, ${W.aksen} 92%, transparent 92%)}
  p{font-size:${lebar * 0.038}px;line-height:1.4;color:#5a6472}
  .lembar{margin-top:${tinggi * 0.04}px;width:${layar}px;border:${lebar * 0.006}px solid ${W.tinta};border-radius:${lebar * 0.04}px;overflow:hidden;background:#fff;flex:1;margin-bottom:-${lebar * 0.02}px}
  .lembar img{width:100%;display:block}
  </style></head><body><div class="teks"><h1>${judul}</h1><p>${sub}</p></div><div class="lembar"><img src="${gambar}"></div></body></html>`;
}

// Kata yang diberi stabilo emas: satu aksen per gambar.
const sorot = (j) => j.replace(/(belum lolos|110 soal|figural|setiap pilihan|rencana 3 hari|skor terakhir)/, '<span>$1</span>');

const TARGET = [
  { folder: 'ios-6.9', lebar: 1290, tinggi: 2796, skala: 3, layar: { width: 390, height: 844, isMobile: true } },
  { folder: 'ios-ipad-13', lebar: 2048, tinggi: 2732, skala: 2, layar: { width: 834, height: 1112, isMobile: true } },
  { folder: 'android', lebar: 1080, tinggi: 1920, skala: 3, layar: { width: 390, height: 780, isMobile: true } },
];

const browser = await chromium.launch();
const galat = [];
for (const t of TARGET) {
  const dir = join(KELUAR, t.folder);
  mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: t.layar.width, height: t.layar.height }, deviceScaleFactor: t.skala, isMobile: t.layar.isMobile, hasTouch: true, locale: 'id-ID', colorScheme: 'light' });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => galat.push(`${t.folder}: ${e.message}`));
  await tiru(pg);
  const komposer = await (await browser.newContext({ viewport: { width: t.lebar / t.skala, height: t.tinggi / t.skala }, deviceScaleFactor: t.skala })).newPage();
  for (const a of ADEGAN) {
    await a.buka(pg);
    await pg.waitForTimeout(400);
    const mentah = await pg.screenshot({ type: 'png' });
    const lebarCss = t.lebar / t.skala;
    await komposer.setContent(htmlKomposisi({
      gambar: `data:image/png;base64,${mentah.toString('base64')}`, judul: sorot(a.judul), sub: a.sub,
      lebar: lebarCss, tinggi: t.tinggi / t.skala, layar: Math.round(lebarCss * (t.folder === 'ios-ipad-13' ? 0.78 : 0.84)),
    }), { waitUntil: 'load' });
    await komposer.evaluate(() => document.fonts.ready);
    await komposer.screenshot({ path: join(dir, `${a.nama}.png`), type: 'png' });
    console.log('✓', t.folder, a.nama);
  }
  await ctx.close();
}

// Tangkapan polos untuk halaman depan web (web/aset/layar-*.jpg), tanpa teks toko.
{
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'id-ID', colorScheme: 'light' });
  const pg = await ctx.newPage();
  await tiru(pg);
  for (const [nama, a] of [['ujian', ADEGAN[1]], ['hasil', ADEGAN[0]], ['pembahasan', ADEGAN[3]]]) {
    await a.buka(pg);
    await pg.waitForTimeout(400);
    await pg.screenshot({ path: join(AKAR, `web/aset/layar-${nama}.jpg`), type: 'jpeg', quality: 82 });
    console.log('✓ web', nama);
  }
  await ctx.close();
}

// Grafis fitur Google Play 1024x500.
{
  mkdirSync(join(AKAR, 'toko/grafis'), { recursive: true });
  const logo = `data:image/png;base64,${readFileSync(join(AKAR, 'merek/logo.png')).toString('base64')}`;
  const pg = await (await browser.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage();
  const h = hasil;
  const batang = (s) => `<div class="b"><div class="l"><b>${s}</b><span>${h[s].skor} / ${h[s].maks}</span></div><div class="t"><i style="width:${h[s].skor / h[s].maks * 100}%;background:${h[s].lolos ? '#1d7a4a' : '#b4482f'}"></i><u style="left:${h[s].ambang / h[s].maks * 100}%"></u></div></div>`;
  await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS_HURUF}
  *{box-sizing:border-box;margin:0}
  body{width:1024px;height:500px;background:${W.latar};color:${W.tinta};font-family:Hanken;display:grid;grid-template-columns:1.1fr .9fr;align-items:center;gap:40px;padding:0 64px;overflow:hidden}
  .kiri{display:grid;gap:18px}
  .merek{display:flex;align-items:center;gap:14px;font:800 30px Nunito}
  .merek img{width:64px;height:64px}
  h1{font:800 44px/1.1 Nunito;letter-spacing:-.01em}
  h1 span{background:linear-gradient(transparent 62%, ${W.aksen} 62%, ${W.aksen} 92%, transparent 92%)}
  p{font-size:19px;color:#5a6472}
  .lembar{background:#fffdf8;border:3px solid ${W.tinta};border-radius:10px;overflow:hidden}
  .lk{padding:14px 20px;border-bottom:3px solid ${W.tinta};font:800 20px Nunito;display:flex;justify-content:space-between;align-items:baseline}
  .lk span{font:600 34px Nunito}
  .li{padding:18px 20px;display:grid;gap:16px}
  .l{display:flex;justify-content:space-between;font-size:16px;margin-bottom:6px}.l b{font:800 17px Nunito}
  .t{position:relative;height:12px;border-radius:6px;background:#e3e8ee}.t i{position:absolute;inset:0 auto 0 0;border-radius:6px}
  .t u{position:absolute;top:-5px;width:3px;height:22px;margin-left:-1.5px;background:${W.tinta}}
  </style></head><body>
  <div class="kiri"><div class="merek"><img src="${logo}">${merek.nama}</div>
  <h1>Tryout SKD yang menjelaskan <span>kenapa salah</span></h1>
  <p>TWK, TIU, TKP level HOTS dengan pembahasan tiap pilihan dan diagnosis.</p></div>
  <div class="lembar"><div class="lk">Hasil tryout<span>${h.total}</span></div><div class="li">${['TWK', 'TIU', 'TKP'].map(batang).join('')}</div></div>
  </body></html>`, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: join(AKAR, 'toko/grafis/fitur-play-1024x500.png'), type: 'png' });
  console.log('✓ grafis fitur Play');
}

await browser.close();
server.close();
if (galat.length) { console.error('Galat halaman:\n' + galat.join('\n')); process.exit(1); }
