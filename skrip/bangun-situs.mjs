// Membangun situs pastiasn.id ke folder dist/:
//   dist/        halaman depan statis dari folder web/
//   dist/app/    versi web aplikasi Expo (peserta dan panel admin), dipasang di /app
// Dipakai oleh Netlify (lihat netlify.toml). Bisa juga dijalankan lokal: npm run build:situs
import { execSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(akar, 'dist');

// Alamat dan kunci publik Supabase sama dengan build produksi di app/eas.json, kecuali diisi dari luar.
const eas = JSON.parse(readFileSync(path.join(akar, 'app', 'eas.json'), 'utf8'));
const envProduksi = eas.build.production.env;
const env = {
  ...process.env,
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || envProduksi.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || envProduksi.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  EXPO_WEB_BASE_URL: '/app',
};

rmSync(dist, { recursive: true, force: true });
execSync(`npx expo export --platform web --output-dir ${JSON.stringify(path.join(dist, 'app'))}`, {
  cwd: path.join(akar, 'app'),
  env,
  stdio: 'inherit',
});
cpSync(path.join(akar, 'web'), dist, { recursive: true });
console.log('Situs siap di dist/ (halaman depan di /, aplikasi di /app)');
