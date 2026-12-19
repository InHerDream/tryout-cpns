// Penerima notifikasi HTTP Midtrans. Pasang URL fungsi ini di dasbor Midtrans
// (Settings > Payment > Notification URL). Fungsi ini tidak memakai JWT (lihat config.toml),
// sehingga keasliannya dicek dari signature_key:
//   SHA512(order_id + status_code + gross_amount + server_key)
import { json, samaAman, sb, SERVER_KEY, sha512 } from '../_bersama/midtrans.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ pesan: 'Metode tidak didukung.' }, 405);
  if (!SERVER_KEY) return json({ pesan: 'Server key belum diatur.' }, 503);
  const n = await req.json().catch(() => null);
  if (!n?.order_id || !n?.status_code || !n?.gross_amount || !n?.signature_key) {
    return json({ pesan: 'Notifikasi tidak lengkap.' }, 400);
  }
  const harap = await sha512(`${n.order_id}${n.status_code}${n.gross_amount}${SERVER_KEY}`);
  if (!samaAman(harap, String(n.signature_key))) return json({ pesan: 'Tanda tangan tidak valid.' }, 401);

  const r = await sb.rpcService('tandai_pembayaran_midtrans', {
    p_order_id: n.order_id,
    p_status: n.transaction_status,
    p_fraud: n.fraud_status ?? null,
    p_jumlah: Number(n.gross_amount),
    p_data: n,
  });
  if (!r.ok) return json({ pesan: r.data?.message ?? 'Gagal memproses notifikasi.' }, 500);
  // Balas 200 agar Midtrans tidak mengulang notifikasi yang sudah diproses.
  return json({ hasil: r.data });
});
