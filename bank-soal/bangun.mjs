// Merakit 15 paket tryout SKD (110 soal per paket) dari soal tulisan tangan (bank-soal/tulis)
// dan soal TIU hasil pembuat terverifikasi (bank-soal/gen), lalu menulis file SQL.
// Jalankan: node bank-soal/bangun.mjs [jumlahPaket]
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { rngDari } from './lib/alat.mjs';
import { TEMPLAT_CERITA, TEMPLAT_DERET, TEMPLAT_PK, buatCerita, buatDeret, buatPK } from './gen/numerik.mjs';
import { buatFigural } from './gen/figural.mjs';
import { buatAnalitis } from './gen/analitis.mjs';

const HURUF = ['A', 'B', 'C', 'D', 'E'];
export const ASPEK_TWK = { Nasionalisme: 6, Integritas: 6, 'Bela negara': 6, 'Empat konsensus kebangsaan': 6, 'Bahasa Indonesia': 6 };
export const ASPEK_TKP = { 'Pelayanan publik': 8, 'Jejaring kerja': 8, 'Sosial budaya': 8, 'Adaptasi terhadap perkembangan TIK': 7, Profesionalisme: 7, Antiradikalisme: 7 };
const ALIAS = { 'Sejarah kebangsaan': 'Bahasa Indonesia', 'Adaptasi TIK': 'Adaptasi terhadap perkembangan TIK', 'TIK': 'Adaptasi terhadap perkembangan TIK' };
const nm = (a) => ALIAS[a] ?? a;

const CERITA = TEMPLAT_CERITA.filter((t) => !['hitungCepat', 'jam'].includes(t));

// Taruh jawaban benar pada huruf target, pengecoh di sisanya, lalu ganti [[i]] dengan hurufnya.
function tempatkan(q, target, r) {
  const urut = r.acak([1, 2, 3, 4]);
  const posisi = {}; // indeks sumber -> huruf
  const opsi = [];
  let k = 0;
  for (const h of HURUF) {
    if (h === target) { posisi[0] = h; opsi.push({ huruf: h, sumber: 0 }); }
    else { posisi[urut[k]] = h; opsi.push({ huruf: h, sumber: urut[k] }); k++; }
  }
  const ganti = (t) => (t == null ? t : t.replace(/\[\[(\d)\]\]/g, (_, i) => posisi[i]));
  return { opsi, posisi, ganti };
}

function soalTiuGen(q, kode, target, r, aspek) {
  const { opsi, posisi, ganti } = tempatkan(q, target, r);
  return {
    kode, subtes: 'TIU', aspek, subaspek: q.subaspek, dilema: null, teks: q.teks, deskripsi: q.deskripsi ?? null,
    gambar: q.gambar ?? null, target_detik: q.w ?? 75, kunci: posisi[0],
    pembahasan: { jalurLengkap: ganti(q.jl), jalurCepat: ganti(q.jc), pengecohUtama: ganti(q.pu), kelemahan: ganti(q.kl) },
    opsi: opsi.map(({ huruf, sumber }) => {
      if (sumber === 0) return { huruf, teks: q.benar, gambar: q.benarG ?? null, skor: null, jebakan: null, alasan: null };
      const s = q.salah[sumber - 1];
      return { huruf, teks: s.t, gambar: s.g ?? null, skor: null, jebakan: s.j, alasan: ganti(s.a) };
    }),
  };
}

// Soal tulis TWK: { a, t, o:[benar, s1..s4], j:[[jebakan, alasan] x4], d, kk, r }
function soalTwk(q, kode, target, r) {
  const { opsi, posisi, ganti } = tempatkan(q, target, r);
  const alasanSalah = {};
  for (let i = 1; i <= 4; i++) alasanSalah[posisi[i]] = ganti(q.j[i - 1][1]);
  return {
    kode, subtes: 'TWK', aspek: nm(q.a), subaspek: q.s ?? null, dilema: null, teks: q.t, deskripsi: null, gambar: null, target_detik: null,
    kunci: posisi[0],
    pembahasan: { dasar: ganti(q.d), alasanSalah: Object.fromEntries(HURUF.filter((h) => alasanSalah[h]).map((h) => [h, alasanSalah[h]])), kataKunci: ganti(q.kk), ringkasan: ganti(q.r) },
    opsi: opsi.map(({ huruf, sumber }) => (sumber === 0
      ? { huruf, teks: q.o[0], gambar: null, skor: null, jebakan: null, alasan: null }
      : { huruf, teks: q.o[sumber], gambar: null, skor: null, jebakan: q.j[sumber - 1][0], alasan: ganti(q.j[sumber - 1][1]) })),
  };
}

// Soal tulis TIU verbal: { s, t, o:[benar, s1..s4], j:[[jebakan, alasan] x4], jl, jc, pu, kl, w }
const soalVerbal = (q, kode, target, r) => soalTiuGen({
  subaspek: q.s, teks: q.t, benar: q.o[0], salah: q.j.map(([j, a], i) => ({ t: q.o[i + 1], j, a })),
  jl: q.jl, jc: q.jc, pu: q.pu, kl: q.kl, w: q.w ?? 75,
}, kode, target, r, 'Verbal');

// Soal tulis TKP: { a, dl, t, o:[[teks, skor, alasan] x5], p, r }
function soalTkp(q, kode, r) {
  const o = r.acak(q.o);
  return {
    kode, subtes: 'TKP', aspek: nm(q.a), subaspek: null, dilema: q.dl ?? null, teks: q.t, deskripsi: null, gambar: null, target_detik: null, kunci: null,
    pembahasan: { alasanSkor: Object.fromEntries(o.map((x, i) => [HURUF[i], x[2]])), polaSkor5: q.p, rumus: q.r },
    opsi: o.map((x, i) => ({ huruf: HURUF[i], teks: x[0], gambar: null, skor: x[1], jebakan: null, alasan: null })),
  };
}

// Soal lengkap lama (format prototipe) dipakai apa adanya.
const dariPenuh = (q, kode) => ({
  kode, subtes: q.subtes, aspek: nm(q.aspek ?? ''), subaspek: q.subaspek ?? null, dilema: q.dilema ?? null, teks: q.teks, deskripsi: q.deskripsi ?? null,
  gambar: q.gambar ?? null, target_detik: q.targetDetik ?? null, kunci: q.subtes === 'TKP' ? null : q.kunci, pembahasan: q.pembahasan ?? {},
  opsi: q.opsi.map((o) => ({ huruf: o.huruf, teks: o.teks, gambar: o.gambar ?? null, skor: o.skor ?? null, jebakan: o.jebakan ?? null, alasan: o.alasan ?? null })),
});

function hurufSeimbang(n, terpakai, r) {
  const hitung = Object.fromEntries(HURUF.map((h) => [h, 0]));
  for (const h of terpakai) hitung[h]++;
  const out = [];
  for (let i = 0; i < n; i++) {
    const min = Math.min(...HURUF.map((h) => hitung[h]));
    const h = r.pilih(HURUF.filter((x) => hitung[x] === min));
    hitung[h]++; out.push(h);
  }
  return r.acak(out);
}

// Teks soal hasil generator dari paket-paket sebelumnya, agar soal angka/gambar tidak kembar antarpaket.
const cachePaket = new Map();
async function teksSebelum(p) {
  const s = new Set();
  for (let k = 1; k < p; k++) {
    if (!existsSync(new URL(`./tulis/p${String(k).padStart(2, '0')}.mjs`, import.meta.url))) continue;
    for (const q of (await rakitPaket(k)).soal) s.add(q.teks + (q.deskripsi ?? ''));
  }
  return s;
}

export async function rakitPaket(p) {
  if (cachePaket.has(p)) return cachePaket.get(p);
  const pk = await rakitPaketBaru(p);
  cachePaket.set(p, pk);
  return pk;
}

async function rakitPaketBaru(p) {
  const id = String(p).padStart(2, '0');
  const dipakai = await teksSebelum(p);
  const tulis = { ...(await import(`./tulis/p${id}.mjs`)).default };
  const urutAspek = (daftar, ASP) => { const k = Object.keys(ASP); return [...daftar].sort((x, y) => k.indexOf(nm(x.a ?? x.aspek)) - k.indexOf(nm(y.a ?? y.aspek))); };
  tulis.twk = urutAspek(tulis.twk ?? [], ASPEK_TWK);
  tulis.tkp = urutAspek(tulis.tkp ?? [], ASPEK_TKP);
  const r = rngDari(p * 1000003 + 17);

  // ---- TWK ----
  const twkPenuh = (tulis.twk ?? []).filter((q) => q.penuh);
  const twkTulis = (tulis.twk ?? []).filter((q) => !q.penuh);
  const keyTwk = hurufSeimbang(twkTulis.length, twkPenuh.map((q) => q.kunci), r);
  const twk = [...(tulis.twk ?? [])].map((q) => q);
  let iT = 0;
  const twkJadi = twk.map((q, i) => (q.penuh ? dariPenuh(q, `TWK-${String(i + 1).padStart(2, '0')}`) : soalTwk(q, `TWK-${String(i + 1).padStart(2, '0')}`, keyTwk[iT++], r)));

  // ---- TIU ----
  const tiuBahan = [];
  for (const q of tulis.silogisme ?? []) tiuBahan.push(q.penuh ? { penuh: q } : { verbal: q });
  for (const q of tulis.induktif ?? []) tiuBahan.push(q.penuh ? { penuh: q } : { verbal: q });
  for (const q of tulis.analitis ?? []) tiuBahan.push(q.penuh ? { penuh: q } : { verbal: q });
  const tipeAnalitis = r.acak(['mungkin', 'jika', 'pasti', r.pilih(['jika', 'pasti'])]);
  for (let i = 0; i < 4 - (tulis.analitis ?? []).length; i++) { const t = tipeAnalitis[i]; tiuBahan.push({ gen: () => ({ ...buatAnalitis(r, t), aspek: 'Verbal' }) }); }
  tiuBahan.push({ gen: () => ({ ...buatCerita('hitungCepat', r), aspek: 'Numerik' }) });
  tiuBahan.push({ gen: () => ({ ...buatCerita('jam', r), aspek: 'Numerik', subaspek: 'Berhitung sederhana' }) });
  for (let i = 0; i < 6; i++) { const t = CERITA[(p * 6 + i) % CERITA.length]; tiuBahan.push({ gen: () => ({ ...buatCerita(t, r), aspek: 'Numerik' }) }); }
  for (let i = 0; i < 4; i++) { const t = TEMPLAT_DERET[(p * 4 + i) % TEMPLAT_DERET.length]; tiuBahan.push({ gen: () => ({ ...buatDeret(t, r), aspek: 'Numerik' }) }); }
  for (const t of TEMPLAT_PK) tiuBahan.push({ gen: () => ({ ...buatPK(t, r), aspek: 'Numerik' }) });
  for (const j of ['serial', 'serial', 'serial', 'serial', 'analogi', 'analogi', 'analogi', 'matriks', 'matriks', 'matriks']) tiuBahan.push({ gen: () => ({ ...buatFigural(j, r), aspek: 'Figural' }) });
  const keyTiu = hurufSeimbang(tiuBahan.filter((b) => !b.penuh).length, tiuBahan.filter((b) => b.penuh).map((b) => b.penuh.kunci), r);
  let iK = 0;
  const tiuJadi = tiuBahan.map((b, i) => {
    const kode = `TIU-${String(i + 1).padStart(2, '0')}`;
    if (b.penuh) return dariPenuh(b.penuh, kode);
    if (b.verbal) return soalVerbal(b.verbal, kode, keyTiu[iK++], r);
    const huruf = keyTiu[iK++];
    let jadi;
    for (let coba = 0; coba < 20; coba++) {
      const q = b.gen();
      jadi = soalTiuGen(q, kode, huruf, r, q.aspek);
      if (!dipakai.has(jadi.teks + (jadi.deskripsi ?? ''))) break;
    }
    return jadi;
  });

  // ---- TKP ----
  const tkpJadi = (tulis.tkp ?? []).map((q, i) => (q.penuh ? dariPenuh(q, `TKP-${String(i + 1).padStart(2, '0')}`) : soalTkp(q, `TKP-${String(i + 1).padStart(2, '0')}`, r)));

  const soal = [...twkJadi, ...tiuJadi, ...tkpJadi].map((q, i) => ({ ...q, urutan: i + 1 }));
  const pengenalan = p === PAKET_PENGENALAN;
  return {
    id: pengenalan ? 'pengenalan' : `paket-${id}`,
    judul: pengenalan ? 'Tryout Gratis: Pengenalan SKD' : `Tryout SKD HOTS Paket ${id}`,
    deskripsi: pengenalan
      ? 'Paket gratis dengan format SKD asli: 30 TWK, 35 TIU, 45 TKP. Durasi 100 menit, lengkap dengan pembahasan dan diagnosis.'
      : '110 soal sesuai kisi-kisi SKD 2026: 30 TWK, 35 TIU, 45 TKP. Durasi 100 menit, lengkap dengan pembahasan dan diagnosis.',
    catatan: 'Soal latihan buatan, bukan soal asli ujian.',
    durasi_detik: 6000, harga: 0, urutan: pengenalan ? 0 : p,
    soal,
  };
}

// Paket ke-16 dirakit sebagai paket gratis 'pengenalan' (soalnya di tulis/p16.mjs).
export const PAKET_PENGENALAN = 16;

// ---------- Pemeriksaan ----------
export function periksa(paket) {
  const e = [];
  const n = (s) => paket.soal.filter((q) => q.subtes === s).length;
  if (n('TWK') !== 30) e.push(`TWK ${n('TWK')} soal`);
  if (n('TIU') !== 35) e.push(`TIU ${n('TIU')} soal`);
  if (n('TKP') !== 45) e.push(`TKP ${n('TKP')} soal`);
  for (const [a, k] of Object.entries(ASPEK_TWK)) { const c = paket.soal.filter((q) => q.subtes === 'TWK' && q.aspek === a).length; if (c !== k) e.push(`TWK aspek ${a}: ${c}`); }
  for (const [a, k] of Object.entries(ASPEK_TKP)) { const c = paket.soal.filter((q) => q.subtes === 'TKP' && q.aspek === a).length; if (c !== k) e.push(`TKP aspek ${a}: ${c}`); }
  const sub = (s) => paket.soal.filter((q) => q.subtes === 'TIU' && (q.subaspek ?? '').startsWith(s)).length;
  if (sub('Silogisme') !== 3) e.push(`silogisme ${sub('Silogisme')}`);
  if (sub('Penalaran induktif') !== 3) e.push(`induktif ${sub('Penalaran induktif')}`);
  if (sub('Penalaran analitis') !== 4) e.push(`analitis ${sub('Penalaran analitis')}`);
  for (const q of paket.soal) {
    const t = q.opsi.map((o) => o.teks);
    if (q.opsi.length !== 5 || new Set(t).size !== 5) e.push(`${q.kode}: opsi tidak 5 atau kembar`);
    if (t.some((x) => !x || /undefined|NaN|\[\[/.test(x))) e.push(`${q.kode}: opsi rusak`);
    if (/undefined|NaN|\[\[/.test(JSON.stringify(q.pembahasan) + q.teks)) e.push(`${q.kode}: teks rusak`);
    if (q.subtes === 'TKP') {
      if (q.opsi.map((o) => o.skor).sort().join('') !== '12345') e.push(`${q.kode}: skor TKP bukan 1-5`);
    } else {
      if (!HURUF.includes(q.kunci)) e.push(`${q.kode}: kunci`);
      for (const o of q.opsi) if (o.huruf !== q.kunci && (!o.jebakan || !o.alasan)) e.push(`${q.kode}: pengecoh ${o.huruf} tanpa label`);
      if (q.opsi.find((o) => o.huruf === q.kunci).jebakan) e.push(`${q.kode}: kunci berlabel jebakan`);
    }
  }
  // Jawaban terbaik tidak boleh mudah ditebak dari panjang teksnya.
  for (const s of ['TWK', 'TKP']) {
    const qs = paket.soal.filter((q) => q.subtes === s);
    let panjang = 0, pendek = 0;
    for (const q of qs) {
      const L = q.opsi.map((o) => o.teks.length);
      const b = s === 'TKP' ? q.opsi.findIndex((o) => o.skor === 5) : q.opsi.findIndex((o) => o.huruf === q.kunci);
      if (L.filter((x) => x >= L[b]).length === 1) panjang++;
      if (L.filter((x) => x <= L[b]).length === 1) pendek++;
    }
    if (panjang > qs.length * BATAS_PANJANG) e.push(`${s}: jawaban terbaik paling panjang di ${panjang}/${qs.length} soal`);
    if (pendek > qs.length * BATAS_PANJANG) e.push(`${s}: jawaban terbaik paling pendek di ${pendek}/${qs.length} soal`);
    // Kebalikannya juga tidak boleh: opsi terpanjang jangan hampir selalu pengecoh.
    if (panjang < qs.length * BATAS_MIN_PANJANG) e.push(`${s}: jawaban terbaik hanya ${panjang}/${qs.length} kali paling panjang`);
  }
  // TKP: opsi terpanjang jangan didominasi skor menengah (2-3), agar tidak menjadi pola tebakan baru.
  const tkpQ = paket.soal.filter((q) => q.subtes === 'TKP');
  const tengah = tkpQ.filter((q) => { const L = q.opsi.map((o) => o.teks.length); return [2, 3].includes(q.opsi[L.indexOf(Math.max(...L))].skor); }).length;
  if (tkpQ.length && tengah > tkpQ.length * BATAS_TENGAH) e.push(`TKP: opsi terpanjang berskor 2-3 di ${tengah}/${tkpQ.length} soal`);
  return e;
}
export const BATAS_PANJANG = 0.4;
export const BATAS_MIN_PANJANG = 0.15;
export const BATAS_TENGAH = 0.6;

// ---------- SQL ----------
const lit = (v) => `'${JSON.stringify(v).replaceAll("'", "''")}'::jsonb`;
const str = (s) => `'${String(s).replaceAll("'", "''")}'`;
export function sqlPaket(pk) {
  const soal = pk.soal.map(({ kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan, opsi }) =>
    ({ kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan, opsi }));
  return `-- ${pk.judul}: ${pk.soal.length} soal. Dibuat otomatis oleh bank-soal/bangun.mjs. Jangan diubah manual.
insert into public.paket (id, judul, deskripsi, catatan, durasi_detik, harga, terbit, urutan)
values (${str(pk.id)}, ${str(pk.judul)}, ${str(pk.deskripsi)}, ${str(pk.catatan)}, ${pk.durasi_detik}, ${pk.harga}, true, ${pk.urutan})
on conflict (id) do update set judul = excluded.judul, deskripsi = excluded.deskripsi, catatan = excluded.catatan,
  durasi_detik = excluded.durasi_detik, terbit = true, urutan = excluded.urutan, diubah = now();

delete from public.soal where paket_id = ${str(pk.id)};

with data as (select ${lit(soal)} as j),
baris as (select x.* from data, jsonb_to_recordset(data.j) as x(
  kode text, urutan int, subtes text, aspek text, subaspek text, dilema text, teks text, deskripsi text,
  gambar jsonb, target_detik int, kunci text, pembahasan jsonb, opsi jsonb)),
s as (
  insert into public.soal (paket_id, kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan)
  select ${str(pk.id)}, kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan from baris
  returning id, kode)
insert into public.opsi (soal_id, huruf, teks, gambar, skor, jebakan, alasan)
select s.id, o.huruf, o.teks, o.gambar, o.skor, o.jebakan, o.alasan
from s join baris b on b.kode = s.kode,
  jsonb_to_recordset(b.opsi) as o(huruf text, teks text, gambar jsonb, skor int, jebakan text, alasan text);
`;
}

// ---------- Utama ----------
if (import.meta.url === `file://${process.argv[1]}`) {
  const sampai = Number(process.argv[2] ?? 16);
  const keluar = new URL('../supabase/bank-soal/', import.meta.url);
  mkdirSync(keluar, { recursive: true });
  const semua = [];
  const teksTerpakai = new Map();
  let salah = 0;
  for (let p = 1; p <= sampai; p++) {
    if (!existsSync(new URL(`./tulis/p${String(p).padStart(2, '0')}.mjs`, import.meta.url))) { console.log(`p${p}: belum ada soal tulisan`); continue; }
    const pk = await rakitPaket(p);
    const e = periksa(pk);
    for (const q of pk.soal) {
      const kunci = q.teks + (q.deskripsi ?? '');
      if (teksTerpakai.has(kunci)) e.push(`${pk.id} ${q.kode} kembar dengan ${teksTerpakai.get(kunci)}`);
      else teksTerpakai.set(kunci, `${pk.id} ${q.kode}`);
    }
    if (e.length) { salah += e.length; console.log(`${pk.id}: ${e.length} masalah\n  ${e.join('\n  ')}`); }
    else console.log(`${pk.id}: ${pk.soal.length} soal, lolos pemeriksaan`);
    writeFileSync(new URL(`${pk.id}.sql`, keluar), sqlPaket(pk));
    writeFileSync(new URL(`../bank-soal/hasil/${pk.id}.json`, import.meta.url), JSON.stringify(pk, null, 1));
    semua.push(pk);
  }
  // Paket berbayar (paket-01 .. paket-15) digabung; paket gratis Pengenalan menjadi seed.sql.
  const berbayar = semua.filter((pk) => pk.id !== 'pengenalan');
  const gabung = '-- Pasti ASN: bank soal tryout. Tempel di Supabase > SQL Editor, lalu Run.\nbegin;\n' + berbayar.map(sqlPaket).join('\n') + 'commit;\n';
  writeFileSync(new URL('semua-paket.sql', keluar), gabung);
  writeFileSync(new URL('../supabase/data/paket-01-15.sql', import.meta.url), '-- 15 paket SKD dari bank soal (id paket-01 .. paket-15).\n' + gabung);
  const pengenalan = semua.find((pk) => pk.id === 'pengenalan');
  if (pengenalan) writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sqlPaket(pengenalan));
  console.log(`${semua.length} paket, ${semua.reduce((n, p) => n + p.soal.length, 0)} soal, ${salah} masalah`);
  if (salah) process.exitCode = 1;
}
