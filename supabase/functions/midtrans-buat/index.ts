// Membuat transaksi Midtrans Snap untuk paket berbayar. Dipanggil peserta yang sudah masuk.
// Body: { paket_id: string }. Balasan: { order_id, token, redirect_url }.
import { CORS, json, sb, SERVER_KEY, SNAP_URL } from '../_bersama/midtrans.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ pesan: 'Metode tidak didukung.' }, 405);
  if (!SERVER_KEY) return json({ pesan: 'Pembayaran online belum diaktifkan. Gunakan transfer manual.' }, 503);

  const auth = req.headers.get('Authorization') ?? '';
  const masuk = await sb.pengguna(auth);
  const user = masuk.ok ? masuk.data : null;
  if (!user?.id) return json({ pesan: 'Silakan masuk terlebih dahulu.' }, 401);

  const { paket_id } = await req.json().catch(() => ({}));
  if (typeof paket_id !== 'string') return json({ pesan: 'paket_id wajib diisi.' }, 400);

  const r = await sb.rpc('buat_pembelian', { p_paket: paket_id, p_metode: 'midtrans' }, auth);
  if (!r.ok) return json({ pesan: r.data?.message ?? 'Gagal membuat pembelian.' }, 400);
  const beli = r.data;
  const p = await sb.baca('paket', `select=judul&id=eq.${encodeURIComponent(paket_id)}`, auth);
  const paket = p.data?.[0];

  const appUrl = Deno.env.get('APP_URL') ?? '';
  const gagal = async () => {
    await sb.ubahService('pembelian', `id=eq.${beli.id}`, { status: 'gagal', catatan_admin: 'Transaksi Midtrans gagal dibuat.' });
    return json({ pesan: 'Gagal membuat transaksi pembayaran. Coba lagi beberapa saat lagi atau gunakan transfer manual.' }, 502);
  };
  let res: Response;
  try {
    res = await fetch(SNAP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: 'Basic ' + btoa(SERVER_KEY + ':'),
      },
      body: JSON.stringify({
        transaction_details: { order_id: beli.order_id, gross_amount: beli.jumlah },
        item_details: [{ id: paket_id, price: beli.jumlah, quantity: 1, name: (paket?.judul ?? paket_id).slice(0, 50) }],
        customer_details: { email: user.email },
        ...(appUrl ? { callbacks: { finish: `${appUrl}/beli/${encodeURIComponent(paket_id)}` } } : {}),
      }),
    });
  } catch (e) {
    console.error('Midtrans tidak terjangkau', e);
    return await gagal();
  }
  const snap = await res.json().catch(() => ({}));
  if (!res.ok || !snap.token) {
    console.error('Midtrans menolak', res.status, snap.error_messages);
    return await gagal();
  }
  await sb.ubahService('pembelian', `id=eq.${beli.id}`, { data_gateway: { snap_token: snap.token } });
  return json({ order_id: beli.order_id, token: snap.token, redirect_url: snap.redirect_url });
});
