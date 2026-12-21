// Verifikasi transaksi langsung ke server Apple dan Google.
// Secrets yang dibutuhkan (npx supabase secrets set ...):
//   APPLE_ISSUER_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY (isi file .p8), APPLE_BUNDLE_ID
//   GOOGLE_SERVICE_ACCOUNT_JSON (kunci akun layanan dengan akses Play Console), GOOGLE_PACKAGE_NAME
// URL server bisa ditimpa untuk tes lokal: APPLE_API_PROD, APPLE_API_SANDBOX, GOOGLE_API, GOOGLE_TOKEN_URL.

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const APPLE_PROD = env('APPLE_API_PROD', 'https://api.storekit.itunes.apple.com');
const APPLE_SANDBOX = env('APPLE_API_SANDBOX', 'https://api.storekit-sandbox.itunes.apple.com');
const GOOGLE_API = env('GOOGLE_API', 'https://androidpublisher.googleapis.com');
const GOOGLE_TOKEN = env('GOOGLE_TOKEN_URL', 'https://oauth2.googleapis.com/token');

const b64url = (data: ArrayBuffer | Uint8Array | string) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
};
const dariB64url = (s: string) => {
  const t = s.replaceAll('-', '+').replaceAll('_', '/');
  return atob(t + '='.repeat((4 - (t.length % 4)) % 4));
};
export const isiJws = (jws: string) => JSON.parse(decodeURIComponent(escape(dariB64url(jws.split('.')[1]))));

function pemKeDer(pem: string) {
  const isi = pem.replace(/-----[^-]+-----/g, '').replace(/\\n/g, '').replace(/\s+/g, '');
  return Uint8Array.from(atob(isi), (c) => c.charCodeAt(0));
}

async function tandaTangan(header: object, payload: object, pem: string, alg: 'ES256' | 'RS256') {
  const kunci = await crypto.subtle.importKey(
    'pkcs8', pemKeDer(pem),
    alg === 'ES256' ? { name: 'ECDSA', namedCurve: 'P-256' } : { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false, ['sign'],
  );
  const isi = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
  const ttd = await crypto.subtle.sign(alg === 'ES256' ? { name: 'ECDSA', hash: 'SHA-256' } : 'RSASSA-PKCS1-v1_5', kunci, new TextEncoder().encode(isi));
  return `${isi}.${b64url(ttd)}`;
}

export interface HasilToko { ok: boolean; alasan?: string; orderId?: string; data?: Record<string, unknown> }

// Apple: ambil transaksi dari App Store Server API. Respons datang langsung dari Apple lewat TLS.
export async function cekApple(transaksiId: string, produk: string, userId: string): Promise<HasilToko> {
  const sekarang = Math.floor(Date.now() / 1000);
  const jwt = await tandaTangan(
    { alg: 'ES256', kid: env('APPLE_KEY_ID'), typ: 'JWT' },
    { iss: env('APPLE_ISSUER_ID'), iat: sekarang, exp: sekarang + 600, aud: 'appstoreconnect-v1', bid: env('APPLE_BUNDLE_ID') },
    env('APPLE_PRIVATE_KEY'), 'ES256',
  );
  let res: Response | null = null;
  // Build TestFlight dan peninjau Apple memakai sandbox, jadi coba produksi dulu lalu sandbox.
  for (const dasar of [APPLE_PROD, APPLE_SANDBOX]) {
    res = await fetch(`${dasar}/inApps/v1/transactions/${encodeURIComponent(transaksiId)}`, { headers: { Authorization: `Bearer ${jwt}` } });
    if (res.status !== 404) break;
  }
  if (!res || !res.ok) return { ok: false, alasan: `apple-${res?.status}` };
  const { signedTransactionInfo } = await res.json();
  const t = isiJws(signedTransactionInfo);
  if (t.bundleId !== env('APPLE_BUNDLE_ID')) return { ok: false, alasan: 'bundle-beda' };
  if (t.productId !== produk) return { ok: false, alasan: 'produk-beda' };
  if (t.revocationDate) return { ok: false, alasan: 'dibatalkan' };
  if (t.appAccountToken && t.appAccountToken.toLowerCase() !== userId.toLowerCase()) return { ok: false, alasan: 'akun-beda' };
  // Produk yang bisa dibeli berulang (Intensif: non-renewing subscription) punya transaksi baru setiap pembelian.
  const berulang = t.type === 'Consumable' || t.type === 'Non-Renewing Subscription';
  return { ok: true, orderId: `ios-${berulang ? t.transactionId : (t.originalTransactionId ?? t.transactionId)}`, data: t };
}

async function tokenGoogle() {
  const akun = JSON.parse(env('GOOGLE_SERVICE_ACCOUNT_JSON', '{}'));
  const sekarang = Math.floor(Date.now() / 1000);
  const jwt = await tandaTangan(
    { alg: 'RS256', typ: 'JWT' },
    { iss: akun.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: GOOGLE_TOKEN, iat: sekarang, exp: sekarang + 600 },
    akun.private_key, 'RS256',
  );
  const r = await fetch(GOOGLE_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  if (!r.ok) throw new Error(`token google ${r.status}`);
  return (await r.json()).access_token as string;
}

// Google: cek pembelian produk sekali beli lewat Android Publisher API, lalu akui (acknowledge).
export async function cekGoogle(token: string, produk: string, userId: string): Promise<HasilToko> {
  const akses = await tokenGoogle();
  const url = `${GOOGLE_API}/androidpublisher/v3/applications/${env('GOOGLE_PACKAGE_NAME')}/purchases/products/${encodeURIComponent(produk)}/tokens/${encodeURIComponent(token)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${akses}` } });
  if (!res.ok) return { ok: false, alasan: `google-${res.status}` };
  const p = await res.json();
  if (p.purchaseState !== 0) return { ok: false, alasan: p.purchaseState === 2 ? 'tertunda' : 'tidak-lunas' };
  if (p.obfuscatedExternalAccountId && p.obfuscatedExternalAccountId !== userId) return { ok: false, alasan: 'akun-beda' };
  if (p.acknowledgementState === 0) {
    await fetch(`${url}:acknowledge`, { method: 'POST', headers: { Authorization: `Bearer ${akses}`, 'Content-Type': 'application/json' }, body: '{}' });
  }
  return { ok: true, orderId: `play-${p.orderId ?? token.slice(0, 40)}`, data: { orderId: p.orderId, purchaseTimeMillis: p.purchaseTimeMillis, produk } };
}
