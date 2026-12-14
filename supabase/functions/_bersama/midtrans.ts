// Konfigurasi Midtrans dari secrets Supabase:
//   MIDTRANS_SERVER_KEY   server key (sandbox atau produksi)
//   MIDTRANS_PRODUKSI     "true" untuk produksi, selain itu sandbox
//   APP_URL               alamat web aplikasi, untuk kembali setelah bayar
export const SERVER_KEY = Deno.env.get('MIDTRANS_SERVER_KEY') ?? '';
export const PRODUKSI = Deno.env.get('MIDTRANS_PRODUKSI') === 'true';
export const SNAP_URL = PRODUKSI
  ? 'https://app.midtrans.com/snap/v1/transactions'
  : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

export async function sha512(teks: string) {
  const buf = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(teks));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function samaAman(a: string, b: string) {
  if (a.length !== b.length) return false;
  let beda = 0;
  for (let i = 0; i < a.length; i++) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

// Pemanggil REST Supabase tanpa dependensi tambahan.
const SB_URL = Deno.env.get('SUPABASE_URL') ?? '';
const ANON = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

async function panggil(path: string, init: RequestInit, auth: string, kunci = ANON) {
  const res = await fetch(`${SB_URL}${path}`, {
    ...init,
    headers: { apikey: kunci, Authorization: auth, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  });
  const teks = await res.text();
  const data = teks ? JSON.parse(teks) : null;
  return { ok: res.ok, status: res.status, data };
}

export const sb = {
  pengguna: (auth: string) => panggil('/auth/v1/user', { method: 'GET' }, auth),
  rpc: (fn: string, args: unknown, auth: string) =>
    panggil(`/rest/v1/rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) }, auth),
  rpcService: (fn: string, args: unknown) =>
    panggil(`/rest/v1/rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) }, `Bearer ${SERVICE}`, SERVICE),
  ubahService: (tabel: string, filter: string, isi: unknown) =>
    panggil(`/rest/v1/${tabel}?${filter}`, { method: 'PATCH', body: JSON.stringify(isi) }, `Bearer ${SERVICE}`, SERVICE),
  baca: (tabel: string, query: string, auth: string) =>
    panggil(`/rest/v1/${tabel}?${query}`, { method: 'GET' }, auth),
};
