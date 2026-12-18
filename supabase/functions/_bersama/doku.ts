const enc = new TextEncoder();
const base64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)));
export const client = Deno.env.get('DOKU_CLIENT_ID') || '';
const key = Deno.env.get('DOKU_SECRET_KEY') || '';
export const ready = !!client && !!key && Deno.env.get('DOKU_PRODUKSI') === 'true';
// Switch off new invoices independently from the webhook for in-flight payments.
export const checkoutEnabled = ready && Deno.env.get('DOKU_ENABLED') === 'true' && Deno.env.get('DOKU_QRIS_RELEASE_APPROVED') === 'true';
export function checkoutUrl(value: unknown): string | null {
  try {
    if (typeof value !== 'string') return null;
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.endsWith('.doku.com') &&
      !url.username && !url.password && !url.port ? url.href : null;
  } catch { return null; }
}
export async function sign(id: string, time: string, path: string, body: string) {
  const digest = base64(await crypto.subtle.digest('SHA-256', enc.encode(body)));
  const input = ['Client-Id:'+client,'Request-Id:'+id,'Request-Timestamp:'+time,
    'Request-Target:'+path,'Digest:'+digest].join('\n');
  const hmac = await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return 'HMACSHA256='+base64(await crypto.subtle.sign('HMAC',hmac,enc.encode(input)));
}
