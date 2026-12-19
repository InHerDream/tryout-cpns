// Tes Edge Function iap-verifikasi dengan server tiruan Apple dan Google di port 54399.
// Persiapan: node supabase/skrip/buat-env-uji.mjs
//            npx supabase functions serve --env-file supabase/functions/.env.uji
// Dilewati jika fungsi lokal tidak berjalan.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { execSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

const st = JSON.parse(execSync('npx supabase status -o json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString());
const FN = `${st.API_URL}/functions/v1/iap-verifikasi`;
const svc = createClient(st.API_URL, st.SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const jalan = await fetch(FN, { method: 'GET' }).then((r) => r.status !== 404 && r.status !== 503).catch(() => false);
const acak = Math.random().toString(36).slice(2, 8);
const PRODUK = `paket.toko.${acak}`;
const PAKET = `uji-iap-${acak}`;

const jws = (o) => `${Buffer.from('{"alg":"ES256"}').toString('base64url')}.${Buffer.from(JSON.stringify(o)).toString('base64url')}.ttd`;
// Data yang dikembalikan server tiruan, diatur per tes.
const apple = new Map(); // id transaksi -> { tempat: 'prod'|'sandbox', info }
const google = new Map(); // token -> objek pembelian
const diakui = [];
let server;

before(async () => {
  if (!jalan) return;
  server = createServer((req, res) => {
    const kirim = (kode, o) => { res.writeHead(kode, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o ?? {})); };
    const u = new URL(req.url, 'http://x');
    let m;
    if ((m = u.pathname.match(/^\/apple-(prod|sandbox)\/inApps\/v1\/transactions\/(.+)$/))) {
      assert.match(req.headers.authorization ?? '', /^Bearer [\w-]+\.[\w-]+\.[\w-]+$/);
      const t = apple.get(decodeURIComponent(m[2]));
      if (!t || t.tempat !== m[1]) return kirim(404, { errorCode: 4040010 });
      return kirim(200, { signedTransactionInfo: jws(t.info) });
    }
    if (u.pathname === '/google-token') return kirim(200, { access_token: 'akses-uji', expires_in: 3600 });
    if ((m = u.pathname.match(/^\/google\/androidpublisher\/v3\/applications\/id\.pastiasn\.app\/purchases\/products\/([^/]+)\/tokens\/([^/:]+)(:acknowledge)?$/))) {
      assert.equal(req.headers.authorization, 'Bearer akses-uji');
      if (m[3]) { diakui.push(decodeURIComponent(m[2])); return kirim(200); }
      const p = google.get(decodeURIComponent(m[2]));
      return p && decodeURIComponent(m[1]) === PRODUK ? kirim(200, p) : kirim(404);
    }
    kirim(404);
  });
  await new Promise((r) => server.listen(54399, '0.0.0.0', r));
  await svc.from('paket').upsert({ id: PAKET, judul: 'Uji toko', harga: 39000, terbit: true, produk_toko: PRODUK });
});
after(() => server?.close());

async function peserta(nama) {
  const email = `${nama}-${acak}@contoh.test`;
  const { data } = await svc.auth.admin.createUser({ email, password: 'rahasia-123', email_confirm: true });
  const c = createClient(st.API_URL, st.ANON_KEY, { auth: { persistSession: false } });
  const { data: s } = await c.auth.signInWithPassword({ email, password: 'rahasia-123' });
  const panggil = (body) => fetch(FN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: st.ANON_KEY, Authorization: `Bearer ${s.session.access_token}` },
    body: JSON.stringify({ paket_id: PAKET, ...body }),
  }).then(async (r) => ({ status: r.status, body: await r.json() }));
  return { id: data.user.id, c, panggil };
}
const punya = async (p) => (await p.c.rpc('punya_akses', { p_paket: PAKET })).data;
const opsi = { skip: !jalan && 'fungsi lokal tidak berjalan' };

test('iOS: transaksi sandbox yang sah membuka paket, dipakai akun lain ditolak', opsi, async () => {
  const a = await peserta('ios-a');
  const b = await peserta('ios-b');
  const info = { bundleId: 'id.pastiasn.app', productId: PRODUK, transactionId: `t-${acak}`, originalTransactionId: `t-${acak}`, appAccountToken: a.id.toUpperCase() };
  apple.set(`t-${acak}`, { tempat: 'sandbox', info });

  const r = await a.panggil({ platform: 'ios', transaksi: `t-${acak}` });
  assert.deepEqual(r, { status: 200, body: { hasil: 'lunas' } });
  assert.equal(await punya(a), true);
  assert.equal((await a.panggil({ platform: 'ios', transaksi: `t-${acak}` })).body.hasil, 'sudah-tercatat');

  const curi = await b.panggil({ platform: 'ios', transaksi: `t-${acak}` });
  assert.equal(curi.status, 400);
  assert.equal(curi.body.alasan, 'akun-beda');
  apple.set(`t2-${acak}`, { tempat: 'prod', info: { ...info, transactionId: `t2-${acak}`, appAccountToken: undefined } });
  const tanpaToken = await b.panggil({ platform: 'ios', transaksi: `t2-${acak}` });
  assert.equal(tanpaToken.status, 409, 'transaksi asli yang sama tidak bisa dipakai dua akun');
  assert.equal(await punya(b), false);
});

test('iOS: produk lain, aplikasi lain, atau transaksi yang dikembalikan ditolak', opsi, async () => {
  const a = await peserta('ios-c');
  const dasar = { bundleId: 'id.pastiasn.app', productId: PRODUK, appAccountToken: a.id };
  const kasus = { produk: { productId: 'paket.lain' }, bundle: { bundleId: 'com.aplikasi.lain' }, refund: { revocationDate: 1 } };
  for (const [k, ubah] of Object.entries(kasus)) apple.set(`${k}-${acak}`, { tempat: 'prod', info: { ...dasar, originalTransactionId: `${k}-${acak}`, ...ubah } });
  assert.equal((await a.panggil({ platform: 'ios', transaksi: `produk-${acak}` })).body.alasan, 'produk-beda');
  assert.equal((await a.panggil({ platform: 'ios', transaksi: `bundle-${acak}` })).body.alasan, 'bundle-beda');
  assert.equal((await a.panggil({ platform: 'ios', transaksi: `refund-${acak}` })).body.alasan, 'dibatalkan');
  assert.equal((await a.panggil({ platform: 'ios', transaksi: 'tidak-ada' })).body.alasan, 'apple-404');
  assert.equal(await punya(a), false);
});

test('Android: lunas membuka paket dan diakui; tertunda (misalnya QRIS belum dibayar) belum membuka', opsi, async () => {
  const a = await peserta('and-a');
  google.set(`tunda-${acak}`, { purchaseState: 2, obfuscatedExternalAccountId: a.id });
  const tunda = await a.panggil({ platform: 'android', token: `tunda-${acak}` });
  assert.equal(tunda.status, 202);
  assert.equal(await punya(a), false);

  google.set(`lunas-${acak}`, { purchaseState: 0, acknowledgementState: 0, orderId: `GPA.${acak}`, obfuscatedExternalAccountId: a.id });
  const r = await a.panggil({ platform: 'android', token: `lunas-${acak}` });
  assert.deepEqual(r, { status: 200, body: { hasil: 'lunas' } });
  assert.ok(diakui.includes(`lunas-${acak}`), 'pembelian di-acknowledge agar tidak dikembalikan otomatis oleh Google');
  assert.equal(await punya(a), true);

  const b = await peserta('and-b');
  assert.equal((await b.panggil({ platform: 'android', token: `lunas-${acak}` })).body.alasan, 'akun-beda');
});

test('permintaan tanpa masuk atau untuk paket yang tidak dijual di aplikasi ditolak', opsi, async () => {
  const tamu = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: st.ANON_KEY, Authorization: `Bearer ${st.ANON_KEY}` }, body: '{}' });
  assert.equal(tamu.status, 401);
  const a = await peserta('lain');
  const r = await a.panggil({ platform: 'ios', paket_id: 'pengenalan', transaksi: 'x' });
  assert.equal(r.status, 400);
});

test('produk harga lanjutan hanya diterima dari pemilik paket syaratnya', opsi, async () => {
  const SYARAT = `uji-syarat-${acak}`;
  const LANJUTAN = `${PRODUK}.lanjutan`;
  await svc.from('paket').upsert({ id: SYARAT, judul: 'Uji syarat', harga: 10000, terbit: true });
  await svc.from('harga_khusus').upsert({ paket_id: PAKET, syarat_paket_id: SYARAT, harga: 29000, produk_toko: LANJUTAN });
  const a = await peserta('lanjut-a');
  google.set(`lanjut-${acak}`, { purchaseState: 0, acknowledgementState: 1, orderId: `GPA.L${acak}`, obfuscatedExternalAccountId: a.id });
  const tolak = await a.panggil({ platform: 'android', produk: LANJUTAN, token: `lanjut-${acak}` });
  assert.equal(tolak.body.alasan, 'produk-tidak-sah');
  assert.equal(await punya(a), false);

  await svc.from('akses_paket').insert({ user_id: a.id, paket_id: SYARAT, sumber: 'uji' });
  // Server tiruan Google hanya menjawab untuk PRODUK, jadi produk lanjutan yang sah diteruskan ke toko
  // dan berhenti di google-404: artinya pemeriksaan harga lanjutan sudah dilewati.
  const lolos = await a.panggil({ platform: 'android', produk: LANJUTAN, token: `lanjut-${acak}` });
  assert.equal(lolos.body.alasan, 'google-404');
});
