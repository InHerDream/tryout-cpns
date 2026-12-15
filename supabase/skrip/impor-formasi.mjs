// Mengimpor data formasi ke tabel public.formasi dari berkas CSV atau JSON.
//
//   SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=... \
//     node supabase/skrip/impor-formasi.mjs formasi-2026.csv [--ganti-tahun]
//
// Kolom (baris pertama CSV, atau nama properti JSON):
//   tahun, jenis_pengadaan, jenis_formasi, instansi, unit_kerja, lokasi, jabatan,
//   jenjang, jurusan, kuota, gaji_min, gaji_max, butuh_str, sumber, kode_sumber
// jenjang dan jurusan boleh berisi beberapa nilai dipisah titik koma, misalnya "S-1;D-IV".
// Baris dengan tahun dan kode_sumber yang sama diperbarui, bukan digandakan.
// --ganti-tahun menghapus dulu semua formasi tahun yang ada di berkas, untuk impor ulang penuh.
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const [berkas, ...opsi] = process.argv.slice(2);
if (!berkas || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Pakai: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node supabase/skrip/impor-formasi.mjs <berkas.csv|json> [--ganti-tahun]');
  process.exit(1);
}

function bacaCsv(teks) {
  const baris = [];
  let sel = '', kini = [], kutip = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (kutip) {
      if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; }
      else if (c === '"') kutip = false;
      else sel += c;
    } else if (c === '"') kutip = true;
    else if (c === ',') { kini.push(sel); sel = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && teks[i + 1] === '\n') i++;
      kini.push(sel); sel = '';
      if (kini.some((x) => x.trim())) baris.push(kini);
      kini = [];
    } else sel += c;
  }
  kini.push(sel);
  if (kini.some((x) => x.trim())) baris.push(kini);
  const [kepala, ...isi] = baris;
  return isi.map((b) => Object.fromEntries(kepala.map((k, i) => [k.trim(), (b[i] ?? '').trim()])));
}

const daftar = (v) => (Array.isArray(v) ? v : String(v ?? '').split(';')).map((x) => String(x).trim()).filter(Boolean);
const angka = (v) => (v === '' || v == null ? null : Number(String(v).replace(/[^\d]/g, '')) || null);

const mentah = readFileSync(berkas, 'utf8');
const data = berkas.endsWith('.json') ? JSON.parse(mentah) : bacaCsv(mentah);
const baris = data.map((r, i) => {
  if (!r.instansi || !r.jabatan || !r.tahun) throw new Error(`Baris ${i + 2}: tahun, instansi, dan jabatan wajib diisi`);
  return {
    tahun: Number(r.tahun),
    jenis_pengadaan: r.jenis_pengadaan || 'CPNS',
    jenis_formasi: (r.jenis_formasi || 'UMUM').toUpperCase(),
    instansi: r.instansi,
    unit_kerja: r.unit_kerja || null,
    lokasi: r.lokasi || null,
    jabatan: r.jabatan,
    jenjang: daftar(r.jenjang),
    jurusan: daftar(r.jurusan),
    kuota: angka(r.kuota) || 1,
    gaji_min: angka(r.gaji_min),
    gaji_max: angka(r.gaji_max),
    butuh_str: ['ya', 'true', '1', 'y'].includes(String(r.butuh_str ?? '').toLowerCase()),
    sumber: r.sumber || null,
    kode_sumber: r.kode_sumber || `${r.instansi}|${r.unit_kerja ?? ''}|${r.jabatan}|${r.jenis_formasi ?? ''}|${i}`,
  };
});

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
if (opsi.includes('--ganti-tahun')) {
  for (const t of new Set(baris.map((b) => b.tahun))) {
    const { error } = await db.from('formasi').delete().eq('tahun', t);
    if (error) throw error;
    console.log(`Formasi tahun ${t} dihapus untuk impor ulang`);
  }
}
for (let i = 0; i < baris.length; i += 500) {
  const { error } = await db.from('formasi').upsert(baris.slice(i, i + 500), { onConflict: 'tahun,kode_sumber' });
  if (error) throw error;
}
console.log(`${baris.length} formasi diimpor dari ${berkas}`);
