// Membuka paket setelah pembelian di App Store atau Google Play diverifikasi ke server toko.
// Body: { platform: 'ios' | 'android', paket_id, produk?: string, transaksi?: string (iOS), token?: string (Android) }
// produk: ID produk toko yang dibeli. Kosong = produk harga normal paket. Produk harga lanjutan
// (tabel harga_khusus) hanya diterima dari akun yang sudah memiliki paket syaratnya.
import { CORS, json, sb } from '../_bersama/midtrans.ts';
import { cekApple, cekGoogle } from '../_bersama/toko.ts';

const PESAN: Record<string, string> = {
  tertunda: 'Pembayaran masih diproses toko. Paket terbuka otomatis setelah pembayaran selesai.',
  'akun-beda': 'Pembelian ini terdaftar untuk akun lain.',
  'milik-akun-lain': 'Pembelian ini sudah dipakai akun lain.',
  'produk-tidak-sah': 'Harga ini hanya untuk pemilik bundel lainnya. Hubungi halo@pastiasn.id bila kamu merasa sudah memilikinya.',
  dibatalkan: 'Pembelian ini sudah dibatalkan atau dikembalikan dananya.',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ pesan: 'Metode tidak didukung.' }, 405);
  const auth = req.headers.get('Authorization') ?? '';
  const masuk = await sb.pengguna(auth);
  const user = masuk.ok ? masuk.data : null;
  if (!user?.id) return json({ pesan: 'Silakan masuk terlebih dahulu.' }, 401);

  const b = await req.json().catch(() => ({}));
  if (!['ios', 'android'].includes(b.platform) || typeof b.paket_id !== 'string') return json({ pesan: 'Permintaan tidak lengkap.' }, 400);
  const p = await sb.baca('paket', `select=id,produk_toko&id=eq.${encodeURIComponent(b.paket_id)}`, auth);
  const produkNormal = p.data?.[0]?.produk_toko;
  if (!produkNormal) return json({ pesan: 'Paket ini tidak dijual di aplikasi.' }, 400);
  const produk = typeof b.produk === 'string' && b.produk ? b.produk : produkNormal;
  if (produk !== produkNormal) {
    const sah = await sb.rpcService('produk_toko_sah', { p_user: user.id, p_paket: b.paket_id });
    if (!sah.ok || !Array.isArray(sah.data) || !sah.data.includes(produk)) {
      return json({ pesan: PESAN['produk-tidak-sah'], alasan: 'produk-tidak-sah' }, 400);
    }
  }

  let hasil;
  try {
    if (b.platform === 'ios') {
      if (typeof b.transaksi !== 'string') return json({ pesan: 'ID transaksi wajib diisi.' }, 400);
      hasil = await cekApple(b.transaksi, produk, user.id);
    } else {
      if (typeof b.token !== 'string') return json({ pesan: 'Token pembelian wajib diisi.' }, 400);
      hasil = await cekGoogle(b.token, produk, user.id);
    }
  } catch (e) {
    console.error('verifikasi toko gagal', e);
    return json({ pesan: 'Toko aplikasi belum bisa dihubungi. Coba lagi beberapa saat lagi.' }, 502);
  }
  if (!hasil.ok) {
    console.error('verifikasi ditolak', hasil.alasan);
    return json({ pesan: PESAN[hasil.alasan!] ?? 'Pembelian tidak bisa diverifikasi.', alasan: hasil.alasan }, hasil.alasan === 'tertunda' ? 202 : 400);
  }
  const r = await sb.rpcService('catat_pembelian_toko', {
    p_user: user.id, p_paket: b.paket_id, p_metode: b.platform === 'ios' ? 'appstore' : 'playstore',
    p_order_id: hasil.orderId, p_data: hasil.data,
  });
  if (!r.ok) return json({ pesan: r.data?.message ?? 'Gagal mencatat pembelian.' }, 500);
  if (r.data === 'milik-akun-lain') return json({ pesan: PESAN['milik-akun-lain'], alasan: r.data }, 409);
  return json({ hasil: r.data });
});
