// Tes Edge Function Midtrans. Butuh: npx supabase functions serve --env-file supabase/functions/.env.uji
// (.env.uji berisi MIDTRANS_SERVER_KEY=SB-Mid-server-UJI-LOKAL). Dilewati jika fungsi tidak berjalan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

const st = JSON.parse(execSync('npx supabase status -o json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString());
const KEY = 'SB-Mid-server-UJI-LOKAL';
const FN = `${st.API_URL}/functions/v1`;
const svc = createClient(st.API_URL, st.SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const jalan = await fetch(`${FN}/midtrans-notifikasi`, { method: 'GET' }).then((r) => r.status === 405).catch(() => false);

const kirim = (body) => fetch(`${FN}/midtrans-notifikasi`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const tanda = (o, s, g) => createHash('sha512').update(`${o}${s}${g}${KEY}`).digest('hex');

test('notifikasi Midtrans: tanda tangan palsu ditolak, yang asli membuka akses', { skip: !jalan && 'fungsi lokal tidak berjalan' }, async () => {
  const acak = Math.random().toString(36).slice(2, 8);
  const email = `bayar-${acak}@contoh.test`;
  const { data: u } = await svc.auth.admin.createUser({ email, password: 'rahasia-123', email_confirm: true });
  const c = createClient(st.API_URL, st.ANON_KEY, { auth: { persistSession: false } });
  await c.auth.signInWithPassword({ email, password: 'rahasia-123' });
  await svc.from('paket').upsert({ id: `uji-mid-${acak}`, judul: 'Uji Midtrans', harga: 25000, terbit: true });
  const { data: beli } = await c.rpc('buat_pembelian', { p_paket: `uji-mid-${acak}`, p_metode: 'midtrans' });

  const dasar = { order_id: beli.order_id, status_code: '200', gross_amount: '25000.00', transaction_status: 'settlement', fraud_status: 'accept' };
  const palsu = await kirim({ ...dasar, signature_key: 'a'.repeat(128) });
  assert.equal(palsu.status, 401);
  const asli = await kirim({ ...dasar, signature_key: tanda(dasar.order_id, '200', '25000.00') });
  assert.equal(asli.status, 200);
  assert.equal((await asli.json()).hasil, 'lunas');
  const { data: akses } = await svc.from('akses_paket').select('paket_id').eq('user_id', u.user.id);
  assert.equal(akses.length, 1);

  const tanpaMasuk = await fetch(`${FN}/midtrans-buat`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: st.ANON_KEY, Authorization: `Bearer ${st.ANON_KEY}` }, body: '{}' });
  assert.equal(tanpaMasuk.status, 401);
});
