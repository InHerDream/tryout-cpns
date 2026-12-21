import { CORS, json, sb } from '../_bersama/midtrans.ts';
import { client, checkoutEnabled, checkoutUrl, sign } from '../_bersama/doku.ts';
Deno.serve(async req => {
  if (req.method==='OPTIONS') return new Response(null,{headers:CORS});
  if (req.method!=='POST') return json({},405);
  const auth=req.headers.get('Authorization') || '';
  const user=await sb.pengguna(auth);
  if (!user.ok || !user.data?.id) return json({},401);
  const input=await req.json().catch(()=>null);
  if (input?.action==='status') return json({enabled:checkoutEnabled});
  if (!checkoutEnabled) return json({pesan:'DOKU belum tersedia. Gunakan transfer manual.'},503);
  const paket=input?.paket_id;
  if (typeof paket!=='string' || !paket) return json({},400);
  const order=await sb.rpc('buat_pembelian',{p_paket:paket,p_metode:'doku'},auth);
  if (!order.ok) return json({pesan:'Tidak dapat membuat pesanan.'},400);
  const {order_id,jumlah}=order.data;
  const existing=checkoutUrl(order.data.data_gateway?.checkout_url);
  if (existing) return json({order_id,redirect_url:existing});
  if (!Number.isSafeInteger(jumlah) || jumlah<=0 || !/^DK[A-F0-9]{26}$/.test(order_id)) return json({},500);
  const path='/checkout/v1/payment';
  // Request-Id unik per permintaan: percobaan ulang untuk invoice yang sama tidak ditolak sebagai duplikat.
  const id=crypto.randomUUID();
  const time=new Date().toISOString().replace(/\.\d{3}Z$/,'Z');
  // Setelah bayar, DOKU mengarahkan pembeli kembali ke halaman beli paket untuk melihat status.
  const kembali='https://pastiasn.id/app/beli/'+encodeURIComponent(paket)+'?doku=kembali';
  const body=JSON.stringify({order:{amount:jumlah,invoice_number:order_id,currency:'IDR',
    callback_url:kembali,callback_url_result:kembali,auto_redirect:true},
    payment:{payment_due_date:60}});
  try {
    const response=await fetch('https://api.doku.com'+path,{method:'POST',body,
      signal:AbortSignal.timeout(15000),redirect:'error',headers:{
      'Content-Type':'application/json','Client-Id':client,'Request-Id':id,
      'Request-Timestamp':time,Signature:await sign(id,time,path,body)}});
    if (!response.ok) throw Error();
    const result=(await response.json()).response;
    const url=checkoutUrl(result.payment.url);
    if (!url ||
        result.order.invoice_number!==order_id || Number(result.order.amount)!==jumlah) throw Error();
    const stored=await sb.ubahService('pembelian', 'order_id=eq.'+order_id+'&metode=eq.doku&status=eq.menunggu', {data_gateway:{checkout_url:url}});
    if (!stored.ok) throw Error();
    return json({order_id,redirect_url:url});
  } catch {
    return json({pesan:'Checkout belum terkonfirmasi. Periksa riwayat pembayaran sebelum mencoba lagi.'},502);
  }
});
