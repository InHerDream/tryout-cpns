import { json, sb, samaAman } from '../_bersama/midtrans.ts';
import { client, ready, sign } from '../_bersama/doku.ts';
Deno.serve(async req => {
  if (req.method!=='POST') return json({},405);
  if (!ready) return json({},503);
  const id=req.headers.get('Request-Id'), time=req.headers.get('Request-Timestamp');
  if (!id || !time || req.headers.get('Client-Id')!==client) return json({},401);
  const raw=await req.text();
  if (raw.length>262144) return json({},413);
  const expected=await sign(id,time,'/functions/v1/doku-notifikasi',raw);
  if (!samaAman(expected,req.headers.get('Signature') || '')) return json({},401);
  let n;
  try { n=JSON.parse(raw); } catch { return json({},400); }
  if (n?.transaction?.status!=='SUCCESS') return json({received:true});
  const invoice=n.order?.invoice_number, amount=n.order?.amount;
  const nominal=typeof amount==='string' && /^\d+(?:\.0+)?$/.test(amount) ? Number(amount) : amount;
  if (typeof invoice!=='string' || !/^DK[A-F0-9]{26}$/.test(invoice) ||
      (typeof nominal !== 'number' || !Number.isSafeInteger(nominal)) || nominal<=0 ||
      (n.order.currency && n.order.currency!=='IDR')) return json({},400);
  const result=await sb.rpcService('lunasi_doku',{invoice,nominal});
  return result.ok ? json({received:true}) : json({},500);
});
