// Membangun situs pastiasn.id ke folder dist/:
//   dist/        halaman depan statis dari folder web/
//   dist/app/    versi web aplikasi Expo (peserta dan panel admin), dipasang di /app
// Dipakai oleh Netlify (netlify.toml) dan Cloudflare Pages (dist/_redirects, dist/_headers).
// Bisa juga dijalankan lokal: npm run build:situs
import { execSync } from 'node:child_process';
import { copyFileSync, cpSync, renameSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

// Syarat dan Ketentuan diterbitkan di /terms/. Sumber tetap satu berkas di web/syarat.
renameSync(path.join(dist, 'syarat'), path.join(dist, 'terms'));
function perbaruiTautan(folder) {
  for (const entri of readdirSync(folder, { withFileTypes: true })) {
    if (entri.name === 'app') continue;
    const berkas = path.join(folder, entri.name);
    if (entri.isDirectory()) perbaruiTautan(berkas);
    else if (/\.(html|xml)$/.test(entri.name)) {
      const lama = readFileSync(berkas, 'utf8');
      const baru = lama.replace(/((?:href=["']|<loc>)(?:https:\/\/pastiasn\.id)?)\/syarat\/?(?=["'<#?])/g, '$1/terms/');
      if (baru !== lama) writeFileSync(berkas, baru);
    }
  }
}
perbaruiTautan(dist);

// Aturan alamat untuk Cloudflare Pages (Netlify juga membacanya). Di Cloudflare, aturan selalu
// dijalankan walau berkasnya ada, jadi /app/* tidak bisa diarahkan semua ke index.html: berkas JS
// ikut tertimpa. Karena itu setiap halaman aplikasi didaftarkan satu per satu dari folder src/app.
const folderRute = path.join(akar, 'app', 'src', 'app');
const rute = new Set();
for (const e of readdirSync(folderRute, { withFileTypes: true })) {
  const isi = /^\(.*\)$/.test(e.name) ? readdirSync(path.join(folderRute, e.name), { withFileTypes: true }) : [e];
  for (const f of isi) {
    const nama = f.name.replace(/\.tsx?$/, '');
    if (!nama.startsWith('_') && !nama.startsWith('+') && nama !== 'index' && !nama.startsWith('[')) rute.add(nama);
  }
}
const aturan = ['# Dibuat otomatis oleh skrip/bangun-situs.mjs', '/syarat /terms/ 301', '/syarat/ /terms/ 301', '/app /app/ 301'];
// Tujuannya /app/ (bukan /app/index.html): Cloudflare mengalihkan /index.html ke / sehingga alamat asli hilang.
for (const r of [...rute].sort()) aturan.push(`/app/${r} /app/ 200`, `/app/${r}/* /app/ 200`);
writeFileSync(path.join(dist, '_redirects'), aturan.join('\n') + '\n');
writeFileSync(path.join(dist, '_headers'), '/app/_expo/static/*\n  Cache-Control: public, max-age=31536000, immutable\n');
// Alamat aplikasi lain yang tidak dikenal tetap membuka aplikasi (Cloudflare memakai 404.html terdekat).
copyFileSync(path.join(dist, 'app', 'index.html'), path.join(dist, 'app', '404.html'));
console.log('Situs siap di dist/ (halaman depan di /, aplikasi di /app)');
