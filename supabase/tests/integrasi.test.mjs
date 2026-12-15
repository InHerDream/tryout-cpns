// Tes integrasi terhadap Supabase lokal (npx supabase start, lalu npx supabase db reset).
// Jalankan: npm run test:db
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
import { PAKET } from '../../prototipe/data/paket-01.js';
import { hitungSkor, diagnosis } from '../../packages/inti/src/index.js';

const st = JSON.parse(execSync('npx supabase status -o json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString());
const URL_ = st.API_URL;
const ANON = st.ANON_KEY;
const svc = createClient(URL_, st.SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const anon = createClient(URL_, ANON, { auth: { persistSession: false } });
const acak = Math.random().toString(36).slice(2, 8);

async function pengguna(nama, admin = false) {
  const email = `${nama}-${acak}@contoh.test`;
  const { data, error } = await svc.auth.admin.createUser({ email, password: 'rahasia-123', email_confirm: true });
  if (error) throw error;
  if (admin) await svc.from('profil').update({ peran: 'admin' }).eq('id', data.user.id);
  const c = createClient(URL_, ANON, { auth: { persistSession: false } });
  const r = await c.auth.signInWithPassword({ email, password: 'rahasia-123' });
  if (r.error) throw r.error;
  return { c, id: data.user.id };
}

let p1, p2, adm;
const PAKET_BAYAR = `uji-bayar-${acak}`;
before(async () => {
  [p1, p2, adm] = await Promise.all([pengguna('peserta1'), pengguna('peserta2'), pengguna('admin', true)]);
  const soalImpor = PAKET.soal.slice(0, 6);
  const { error } = await adm.c.from('paket').insert({ id: PAKET_BAYAR, judul: 'Paket uji berbayar', harga: 49000, terbit: true });
  assert.ifError(error);
  const imp = await adm.c.rpc('admin_impor_soal', { p_paket: PAKET_BAYAR, p_soal: soalImpor });
  assert.ifError(imp.error);
  assert.equal(imp.data, 6);
});

const KUNCI_RAHASIA = /"(kunci|skor|jebakan|alasan|pembahasan|terbaik)"/;

test('peserta dan tamu tidak bisa membaca tabel soal dan opsi', async () => {
  for (const c of [anon, p1.c]) {
    const s = await c.from('soal').select('*');
    const o = await c.from('opsi').select('*');
    assert.equal(s.data?.length ?? 0, 0);
    assert.equal(o.data?.length ?? 0, 0);
  }
  const s = await adm.c.from('soal').select('kode').eq('paket_id', 'pengenalan');
  assert.equal(s.data.length, 110);
});

test('peserta tidak bisa menjadikan dirinya admin', async () => {
  const r = await p1.c.from('profil').update({ peran: 'admin' }).eq('id', p1.id);
  assert.ok(r.error);
  const { data } = await p1.c.rpc('is_admin');
  assert.equal(data, false);
});

test('alur tryout: soal tanpa kunci, simpan, nilai sama dengan inti, pembahasan setelah selesai', async () => {
  const { data: pid, error } = await p1.c.rpc('mulai_percobaan', { p_paket: 'pengenalan' });
  assert.ifError(error);
  const ulang = await p1.c.rpc('mulai_percobaan', { p_paket: 'pengenalan' });
  assert.equal(ulang.data, pid, 'percobaan berjalan dilanjutkan, bukan dibuat baru');

  const { data: isi } = await p1.c.rpc('soal_percobaan', { p_percobaan: pid });
  assert.equal(isi.soal.length, 26);
  assert.doesNotMatch(JSON.stringify(isi.soal), KUNCI_RAHASIA);
  assert.equal(isi.soal[0].opsi.length, 5);

  const lain = await p2.c.rpc('soal_percobaan', { p_percobaan: pid });
  assert.ok(lain.error, 'peserta lain tidak bisa membuka percobaan ini');

  const awal = await p1.c.rpc('pembahasan_percobaan', { p_percobaan: pid });
  assert.match(awal.error?.message ?? '', /setelah tryout selesai/);

  const salahHuruf = await p1.c.rpc('simpan_jawaban', { p_percobaan: pid, p_kode: 'TIU-01', p_huruf: 'F' });
  assert.ok(salahHuruf.error);
  const tembak = await p2.c.rpc('simpan_jawaban', { p_percobaan: pid, p_kode: 'TIU-01', p_huruf: 'A' });
  assert.ok(tembak.error);

  const jawaban = {};
  const huruf = ['A', 'B', 'C', 'D', 'E'];
  PAKET.soal.forEach((q, i) => { if (i % 5 !== 4) jawaban[q.id] = huruf[(i * 7) % 5]; });
  for (const [kode, h] of Object.entries(jawaban)) {
    const r = await p1.c.rpc('simpan_jawaban', { p_percobaan: pid, p_kode: kode, p_huruf: h, p_ragu: kode === 'TWK-02', p_detik: 40 });
    assert.ifError(r.error);
  }
  // Mengganti lalu menghapus jawaban satu soal
  await p1.c.rpc('simpan_jawaban', { p_percobaan: pid, p_kode: 'TKP-08', p_huruf: 'C' });
  await p1.c.rpc('simpan_jawaban', { p_percobaan: pid, p_kode: 'TKP-08', p_huruf: null });
  delete jawaban['TKP-08'];

  const { data: hasil, error: e2 } = await p1.c.rpc('selesaikan_percobaan', { p_percobaan: pid });
  assert.ifError(e2);
  const harap = hitungSkor(PAKET.soal, jawaban);
  assert.deepEqual(hasil, harap);

  const telat = await p1.c.rpc('simpan_jawaban', { p_percobaan: pid, p_kode: 'TIU-01', p_huruf: 'D' });
  assert.match(telat.error?.message ?? '', /sudah selesai/);

  const { data: bahas } = await p1.c.rpc('pembahasan_percobaan', { p_percobaan: pid });
  assert.equal(bahas.length, 26);
  assert.equal(bahas.find((q) => q.id === 'TIU-01').kunci, 'D');
  const d = diagnosis(bahas, jawaban, {});
  assert.ok(d.polaTeratas.length > 0);

  const { data: riwayat } = await p1.c.from('percobaan').select('id,status,hasil').eq('id', pid).single();
  assert.equal(riwayat.status, 'selesai');
  const intip = await p2.c.from('percobaan').select('id').eq('id', pid);
  assert.equal(intip.data.length, 0);
});

test('batas waktu: jawaban ditolak setelah habis, percobaan lama dinilai otomatis', async () => {
  const { data: pid } = await p2.c.rpc('mulai_percobaan', { p_paket: 'pengenalan' });
  await p2.c.rpc('simpan_jawaban', { p_percobaan: pid, p_kode: 'TIU-01', p_huruf: 'D' });
  await svc.from('percobaan').update({ batas: new Date(Date.now() - 120000).toISOString() }).eq('id', pid);
  const r = await p2.c.rpc('simpan_jawaban', { p_percobaan: pid, p_kode: 'TIU-02', p_huruf: 'E' });
  assert.match(r.error?.message ?? '', /habis/);
  const { data: baru } = await p2.c.rpc('mulai_percobaan', { p_paket: 'pengenalan' });
  assert.notEqual(baru, pid);
  const { data: lama } = await p2.c.from('percobaan').select('status,hasil').eq('id', pid).single();
  assert.equal(lama.status, 'selesai');
  assert.equal(lama.hasil.TIU.skor, 5);
});

test('paket berbayar: transfer manual, unggah bukti, konfirmasi admin membuka akses', async () => {
  const kunci = await p1.c.rpc('mulai_percobaan', { p_paket: PAKET_BAYAR });
  assert.match(kunci.error?.message ?? '', /belum Anda miliki/);

  const { data: beli, error } = await p1.c.rpc('buat_pembelian', { p_paket: PAKET_BAYAR, p_metode: 'transfer' });
  assert.ifError(error);
  assert.equal(beli.jumlah, 49000);
  assert.equal(beli.status, 'menunggu');

  const path = `${p1.id}/${beli.id}.png`;
  const png = Buffer.from('89504e470d0a1a0a0000000d4948445200000001000000010806000000', 'hex');
  const up = await p1.c.storage.from('bukti-transfer').upload(path, png, { contentType: 'image/png' });
  assert.ifError(up.error);
  const salahFolder = await p1.c.storage.from('bukti-transfer').upload(`${p2.id}/x.png`, png, { contentType: 'image/png' });
  assert.ok(salahFolder.error, 'tidak boleh menulis di folder peserta lain');
  const intip = await p2.c.storage.from('bukti-transfer').download(path);
  assert.ok(intip.error, 'peserta lain tidak bisa melihat bukti');

  const kirim = await p1.c.rpc('kirim_bukti_transfer', { p_pembelian: beli.id, p_path: path });
  assert.equal(kirim.data.status, 'menunggu_konfirmasi');

  const curang = await p1.c.rpc('konfirmasi_pembelian', { p_pembelian: beli.id, p_setuju: true });
  assert.match(curang.error?.message ?? '', /Hanya admin/);

  const lihat = await adm.c.storage.from('bukti-transfer').download(path);
  assert.ifError(lihat.error);
  const ok = await adm.c.rpc('konfirmasi_pembelian', { p_pembelian: beli.id, p_setuju: true });
  assert.equal(ok.data.status, 'lunas');
  const dua = await adm.c.rpc('konfirmasi_pembelian', { p_pembelian: beli.id, p_setuju: true });
  assert.ok(dua.error, 'tidak bisa dikonfirmasi dua kali');

  const mulai = await p1.c.rpc('mulai_percobaan', { p_paket: PAKET_BAYAR });
  assert.ifError(mulai.error);
  const lagi = await p1.c.rpc('buat_pembelian', { p_paket: PAKET_BAYAR, p_metode: 'transfer' });
  assert.match(lagi.error?.message ?? '', /sudah memiliki/);
});

test('admin menolak bukti, peserta bisa mengirim ulang', async () => {
  const { data: beli } = await p2.c.rpc('buat_pembelian', { p_paket: PAKET_BAYAR, p_metode: 'transfer' });
  const path = `${p2.id}/${beli.id}.pdf`;
  await p2.c.storage.from('bukti-transfer').upload(path, Buffer.from('%PDF-1.4'), { contentType: 'application/pdf' });
  await p2.c.rpc('kirim_bukti_transfer', { p_pembelian: beli.id, p_path: path });
  const tolak = await adm.c.rpc('konfirmasi_pembelian', { p_pembelian: beli.id, p_setuju: false, p_catatan: 'Nominal kurang' });
  assert.equal(tolak.data.status, 'ditolak');
  const ulang = await p2.c.rpc('kirim_bukti_transfer', { p_pembelian: beli.id, p_path: path });
  assert.equal(ulang.data.status, 'menunggu_konfirmasi');
});

test('Midtrans: hanya service role yang menandai lunas, jumlah harus cocok', async () => {
  const peserta = await pengguna('peserta3');
  const { data: b1 } = await peserta.c.rpc('buat_pembelian', { p_paket: PAKET_BAYAR, p_metode: 'midtrans' });
  const curang = await peserta.c.rpc('tandai_pembayaran_midtrans', { p_order_id: b1.order_id, p_status: 'settlement', p_fraud: null, p_jumlah: 49000, p_data: {} });
  assert.ok(curang.error);

  const salah = await svc.rpc('tandai_pembayaran_midtrans', { p_order_id: b1.order_id, p_status: 'settlement', p_fraud: null, p_jumlah: 1000, p_data: {} });
  assert.equal(salah.data, 'jumlah-tidak-cocok');

  const { data: b2 } = await peserta.c.rpc('buat_pembelian', { p_paket: PAKET_BAYAR, p_metode: 'midtrans' });
  const pend = await svc.rpc('tandai_pembayaran_midtrans', { p_order_id: b2.order_id, p_status: 'pending', p_fraud: null, p_jumlah: 49000, p_data: {} });
  assert.equal(pend.data, 'pending');
  const lunas = await svc.rpc('tandai_pembayaran_midtrans', { p_order_id: b2.order_id, p_status: 'settlement', p_fraud: null, p_jumlah: 49000, p_data: {} });
  assert.equal(lunas.data, 'lunas');
  const { data: akses } = await peserta.c.from('akses_paket').select('paket_id');
  assert.deepEqual(akses.map((a) => a.paket_id), [PAKET_BAYAR]);
});

test('impor soal ditolak jika TKP tidak memakai skor 1 sampai 5', async () => {
  await adm.c.from('paket').insert({ id: `uji-impor-${acak}`, judul: 'Uji impor', terbit: false });
  const tkp = structuredClone(PAKET.soal.find((q) => q.subtes === 'TKP'));
  tkp.opsi[0].skor = 5;
  const r = await adm.c.rpc('admin_impor_soal', { p_paket: `uji-impor-${acak}`, p_soal: [tkp] });
  assert.match(r.error?.message ?? '', /skor 1 sampai 5/);
  const tamu = await anon.from('paket').select('id').eq('id', `uji-impor-${acak}`);
  assert.equal(tamu.data.length, 0, 'paket belum terbit tidak terlihat');
});

test('peserta bisa menghapus akunnya sendiri', async () => {
  const p = await pengguna('hapus');
  const r = await p.c.rpc('hapus_akun_saya');
  assert.ifError(r.error);
  const { data } = await svc.auth.admin.getUserById(p.id);
  assert.equal(data.user, null);
});

test('pembelian toko (App Store / Google Play): hanya service role, satu transaksi untuk satu akun', async () => {
  const PAKET_TOKO = `uji-toko-${acak}`;
  const ins = await adm.c.from('paket').insert({ id: PAKET_TOKO, judul: 'Paket uji toko', harga: 29000, terbit: true, produk_toko: `paket.uji.${acak}` });
  assert.ifError(ins.error);
  const salahId = await adm.c.from('paket').update({ produk_toko: 'Bukan ID Valid!' }).eq('id', PAKET_TOKO);
  assert.ok(salahId.error, 'ID produk harus huruf kecil, angka, titik, garis bawah');

  const arg = { p_user: p1.id, p_paket: PAKET_TOKO, p_metode: 'appstore', p_order_id: `ios-${acak}`, p_data: { uji: true } };
  const curang = await p1.c.rpc('catat_pembelian_toko', arg);
  assert.ok(curang.error, 'peserta tidak bisa mencatat pembelian toko sendiri');

  const r1 = await svc.rpc('catat_pembelian_toko', arg);
  assert.ifError(r1.error);
  assert.equal(r1.data, 'lunas');
  assert.equal((await p1.c.rpc('punya_akses', { p_paket: PAKET_TOKO })).data, true);

  const ulang = await svc.rpc('catat_pembelian_toko', arg);
  assert.equal(ulang.data, 'sudah-tercatat', 'pemulihan pembelian tidak membuat baris ganda');
  const { data: baris } = await svc.from('pembelian').select('metode,status,jumlah').eq('order_id', arg.p_order_id);
  assert.deepEqual(baris, [{ metode: 'appstore', status: 'lunas', jumlah: 29000 }]);

  const pinjam = await svc.rpc('catat_pembelian_toko', { ...arg, p_user: p2.id });
  assert.equal(pinjam.data, 'milik-akun-lain');
  assert.equal((await p2.c.rpc('punya_akses', { p_paket: PAKET_TOKO })).data, false);

  const metode = await svc.rpc('catat_pembelian_toko', { ...arg, p_metode: 'midtrans', p_order_id: `x-${acak}` });
  assert.ok(metode.error);
});

test('bundel: satu pembelian membuka semua paket isinya, bundel tidak bisa dikerjakan langsung', async () => {
  const isi = [`uji-isi-a-${acak}`, `uji-isi-b-${acak}`];
  const bundel = `uji-bundel-${acak}`;
  for (const id of isi) {
    const r = await adm.c.from('paket').insert({ id, judul: id, harga: 19750, terbit: true });
    assert.ifError(r.error);
    const imp = await adm.c.rpc('admin_impor_soal', { p_paket: id, p_soal: PAKET.soal.slice(0, 3) });
    assert.ifError(imp.error);
  }
  const b = await adm.c.from('paket').insert({ id: bundel, judul: 'Bundel uji', harga: 30000, terbit: true, isi });
  assert.ifError(b.error);

  const { data: beli, error } = await p2.c.rpc('buat_pembelian', { p_paket: bundel, p_metode: 'transfer' });
  assert.ifError(error);
  assert.equal(beli.jumlah, 30000);
  const ok = await adm.c.rpc('konfirmasi_pembelian', { p_pembelian: beli.id, p_setuju: true });
  assert.ifError(ok.error);

  const { data: akses } = await p2.c.from('akses_paket').select('paket_id,sumber');
  const punya = new Set(akses.map((a) => a.paket_id));
  for (const id of [bundel, ...isi]) assert.ok(punya.has(id), `akses ${id}`);
  assert.equal(akses.find((a) => a.paket_id === isi[0]).sumber, `bundel:${bundel}`);

  const mulaiIsi = await p2.c.rpc('mulai_percobaan', { p_paket: isi[1] });
  assert.ifError(mulaiIsi.error);
  const mulaiBundel = await p2.c.rpc('mulai_percobaan', { p_paket: bundel });
  assert.match(mulaiBundel.error?.message ?? '', /Bundel tidak dikerjakan langsung|sudah memiliki|Paket/);
  assert.ok(mulaiBundel.error);

  // Peserta yang sudah memiliki semua isinya tidak perlu membeli bundel lagi.
  await svc.from('akses_paket').delete().eq('user_id', p2.id).eq('paket_id', bundel);
  const lagi = await p2.c.rpc('buat_pembelian', { p_paket: bundel, p_metode: 'transfer' });
  assert.match(lagi.error?.message ?? '', /sudah Anda miliki/);

  // Pembelian lewat toko aplikasi juga membuka isinya.
  const toko = await svc.rpc('catat_pembelian_toko', { p_user: p1.id, p_paket: bundel, p_metode: 'playstore', p_order_id: `GPA.uji-${acak}`, p_data: {} });
  assert.ifError(toko.error);
  const { data: a1 } = await p1.c.from('akses_paket').select('paket_id').in('paket_id', isi);
  assert.equal(a1.length, 2);
});
