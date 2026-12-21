// Mengimpor data formasi ke tabel public.formasi dari berkas CSV atau JSON.
//
//   SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=... \
//     node supabase/skrip/impor-formasi.mjs formasi-2026.csv [--ganti-tahun]
//
// Kolom (baris pertama CSV, atau nama properti JSON):
//   tahun, jenis_pengadaan, jenis_formasi, instansi, unit_kerja, lokasi, jabatan,
//   jenjang, jurusan, kuota, butuh_str, sumber, kode_sumber
// jenjang dan jurusan boleh berisi beberapa nilai dipisah titik koma, misalnya "S-1;D-IV".
// Baris dengan tahun dan kode_sumber yang sama diperbarui, bukan digandakan.
// --ganti-tahun menghapus dulu semua formasi tahun yang ada di berkas, untuk impor ulang penuh.
//
// Berkas JSON yang disimpan langsung dari SSCASN juga diterima, yaitu jawaban
// https://api-rekrutmen.bkn.go.id/portal/api/spf/<event_id> yang dibuka di peramban
// ({"status":200,"error":false,"data":[...]}). Kolomnya diubah otomatis.
// --uji hanya menampilkan ringkasan tanpa menulis ke basis data.
// Tambahkan --tahun=2026 bila perlu (bawaan: tahun dari nama seleksi, atau tahun ini).
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const [berkas, ...opsi] = process.argv.slice(2);
const uji = opsi.includes('--uji');
if (!berkas || (!uji && !process.env.SUPABASE_URL) || (!uji && !process.env.SUPABASE_SERVICE_ROLE_KEY)) {
  console.error('Pakai: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node supabase/skrip/impor-formasi.mjs <berkas.csv|json> [--ganti-tahun] [--tahun=2026] [--uji]');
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

// Menyamakan jenjang SSCASN dengan pilihan di aplikasi: S-3, S-2, S-1, D-IV, D-III, Profesi, SLTA.
function normalJenjang(j) {
  if (/^(S-[123]|D-(I|II|III|IV))$/.test(j)) return j;
  if (j === 'AKADEMI') return 'D-III';
  if (/^(PROFESI|NERS|DOKTER|SPESIALIS(-I+)?|SUBSPESIALIS)$/.test(j)) return 'Profesi';
  if (/^(SLTA|SMA|SMK|SMU|SLTA\/SMA|SUPM|SPP|MADRASAH)$/.test(j)) return 'SLTA';
  return null;
}

// Lokasi SSCASN berbentuk "Instansi | Satuan | ... | Unit". Unit terakhir jadi unit_kerja,
// dan satuan yang paling mirip tempat (kota, rumah sakit, kantor wilayah, kampus) jadi lokasi.
const MIRIP_TEMPAT = /\b(KOTA|KAB\.?|KABUPATEN|PROVINSI|RUMAH SAKIT|RSUP|RS|POLDA|POLRES|KANWIL|KANTOR|UNIVERSITAS|INSTITUT|POLITEKNIK|BALAI|KPPG|LAPAS|RUTAN|IMIGRASI|MADRASAH|SEKOLAH|TAMAN NASIONAL|KEJATI|KEJARI|PENGADILAN|PERWAKILAN)\b/i;
function pecahLokasi(teks, instansi) {
  const bagian = String(teks ?? '').split('|').map((x) => x.trim()).filter(Boolean);
  if (bagian[0] && instansi && bagian[0].toLowerCase() === String(instansi).toLowerCase()) bagian.shift();
  if (!bagian.length) return { unit_kerja: null, lokasi: null };
  if (bagian.length === 1) return { unit_kerja: bagian[0], lokasi: null };
  const tempat = bagian.slice(0, -1).find((b) => MIRIP_TEMPAT.test(b)) ?? bagian[0];
  return { unit_kerja: bagian[bagian.length - 1], lokasi: tempat };
}

// Memecah "S-1 KEDOKTERAN | S-1 PENDIDIKAN DOKTER / D-IV ..." menjadi jenjang dan jurusan,
// tanpa memotong tanda | atau / yang ada di dalam kurung.
function pecahPendidikan(teks) {
  const bagian = [];
  let kini = '', dalam = 0;
  for (const c of String(teks ?? '')) {
    if (c === '(') dalam++;
    else if (c === ')') dalam = Math.max(0, dalam - 1);
    if ((c === '|' || c === '/') && dalam === 0) { bagian.push(kini); kini = ''; } else kini += c;
  }
  bagian.push(kini);
  const jenjang = new Set(), jurusan = new Set();
  for (const b of bagian.map((x) => x.trim().toUpperCase().replace(/\s+/g, ' ')).filter(Boolean)) {
    const sela = b.indexOf(' ');
    const j = normalJenjang(sela === -1 ? b : b.slice(0, sela));
    if (j) {
      jenjang.add(j);
      if (sela !== -1) jurusan.add(b.slice(sela + 1));
    } else jurusan.add(b);
  }
  return { jenjang: [...jenjang], jurusan: [...jurusan] };
}

function dariSscasn(rows) {
  const tahunOpsi = opsi.find((o) => o.startsWith('--tahun='))?.split('=')[1];
  return rows.map((r, i) => {
    const tahun = Number(tahunOpsi || String(r.nama_event ?? '').match(/20\d\d/)?.[0] || new Date().getFullYear());
    const { jenjang, jurusan } = pecahPendidikan(r.nama_pendidikan ?? r.group_pendidikan);
    const kode = r.id ?? `${r.event_id}|${r.rekrutmen_id}|${r.nama_jabatan}|${r.lokasi_formasi}|${r.jenis_formasi}|${i}`;
    if (!r.nama_jabatan) return null;
    return {
      tahun,
      jenis_pengadaan: r.jenis_pengadaan || 'CPNS',
      jenis_formasi: r.jenis_formasi || 'UMUM',
      instansi: r.instansi,
      ...pecahLokasi(r.lokasi_formasi, r.instansi),
      jabatan: r.nama_jabatan,
      jenjang,
      jurusan,
      kuota: r.jumlah,
      butuh_str: ['1', 'true'].includes(String(r.is_butuh_str).toLowerCase()),
      sumber: 'https://sscasn.bkn.go.id/daftar-formasi',
      kode_sumber: `sscasn:${kode}`,
    };
  }).filter(Boolean);
}

const mentah = readFileSync(berkas, 'utf8');
const json = berkas.endsWith('.json') ? JSON.parse(mentah) : null;
const data = !json ? bacaCsv(mentah)
  : Array.isArray(json?.data) ? dariSscasn(json.data)
  : Array.isArray(json) && json[0]?.nama_jabatan ? dariSscasn(json)
  : json;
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
    butuh_str: r.butuh_str === true || ['ya', 'true', '1', 'y'].includes(String(r.butuh_str ?? '').toLowerCase()),
    sumber: r.sumber || null,
    kode_sumber: r.kode_sumber || `${r.instansi}|${r.unit_kerja ?? ''}|${r.jabatan}|${r.jenis_formasi ?? ''}|${i}`,
  };
});

if (uji) {
  const kuota = baris.reduce((a, b) => a + b.kuota, 0);
  console.log(`Uji saja, tidak ada yang ditulis: ${baris.length} formasi, ${kuota} kursi, ${new Set(baris.map((b) => b.instansi)).size} instansi`);
  console.log(JSON.stringify(baris.slice(0, 3), null, 2));
  process.exit(0);
}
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
