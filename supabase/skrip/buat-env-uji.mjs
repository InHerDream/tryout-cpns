// Menulis supabase/functions/.env.uji untuk tes lokal Edge Function.
// Kunci Apple dan Google di sini dibuat acak dan hanya dipakai server tiruan di tes (supabase/tests/toko.test.mjs).
import { generateKeyPairSync } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const satuBaris = (pem) => pem.trim().replaceAll('\n', '\\n');
const ec = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ type: 'pkcs8', format: 'pem' });
const rsa = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' });
const TIRUAN = 'http://host.docker.internal:54399';

writeFileSync(new URL('../functions/.env.uji', import.meta.url), [
  'MIDTRANS_SERVER_KEY=SB-Mid-server-UJI-LOKAL',
  'APP_URL=http://localhost:8081',
  `APPLE_API_PROD=${TIRUAN}/apple-prod`,
  `APPLE_API_SANDBOX=${TIRUAN}/apple-sandbox`,
  'APPLE_ISSUER_ID=uji-issuer',
  'APPLE_KEY_ID=UJIKEY123',
  'APPLE_BUNDLE_ID=id.pastiasn.app',
  `APPLE_PRIVATE_KEY="${satuBaris(ec)}"`,
  `GOOGLE_API=${TIRUAN}/google`,
  `GOOGLE_TOKEN_URL=${TIRUAN}/google-token`,
  'GOOGLE_PACKAGE_NAME=id.pastiasn.app',
  `GOOGLE_SERVICE_ACCOUNT_JSON=${JSON.stringify({ client_email: 'uji@contoh.iam.gserviceaccount.com', private_key: rsa })}`,
  '',
].join('\n'));
console.log('supabase/functions/.env.uji ditulis');
