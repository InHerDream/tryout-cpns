// Perakit dan pemeriksa paket HOTS harian (50 soal) untuk member Intensif.
// Tidak memakai paket npm apa pun, jadi bisa dijalankan dengan Node saja.
import { RUMUS_TKP } from './aturan-tkp.mjs';
import { KATA_MUTLAK, MINIMUM_BARU, MINIMUM_BARU_TOTAL, MINIMUM_VARIASI, SEL_MATRIKS, SUBJENIS_DIHAPUS, SUBJENIS_TIU } from './aturan-tiu.mjs';
export { ATURAN_TKP, PRINSIP_TKP, RUMUS_TKP } from './aturan-tkp.mjs';
export { MINIMUM_BARU, MINIMUM_BARU_TOTAL, MINIMUM_VARIASI, PRINSIP_TIU, SUBJENIS_TIU } from './aturan-tiu.mjs';

export const HURUF = ['A', 'B', 'C', 'D', 'E'];
export const KOMPOSISI = { TWK: 14, TIU: 16, TKP: 20 };
export const ASPEK_TWK = { Nasionalisme: 3, Integritas: 3, 'Bela negara': 3, 'Empat konsensus kebangsaan': 3, 'Bahasa Indonesia': 2 };
export const ASPEK_TIU = { Verbal: 6, Numerik: 8, Figural: 2 };
export const ASPEK_TKP = { 'Pelayanan publik': 4, 'Jejaring kerja': 3, 'Sosial budaya': 3, 'Adaptasi terhadap perkembangan TIK': 3, Profesionalisme: 4, Antiradikalisme: 3 };
// Label jebakan harus salah satu kode yang dikenal diagnosis() di packages/inti.
export const LABEL_JEBAKAN = {
  'salah-hitung': 'Salah hitung atau penaksiran terlalu kasar',
  'salah-tanda': 'Arah operasi terbalik',
  'salah-urutan': 'Urutan langkah tertukar',
  ejaan: 'Kurang teliti pada kaidah bahasa',
  'info-pengganggu': 'Terpancing informasi pengganggu atau salah membaca yang ditanya',
  'tampak-normatif': 'Terdengar baik, tetapi bukan yang paling tepat',
  'pola-sebagian': 'Berhenti setelah menemukan sebagian aturan atau solusi',
  'konsep-keliru': 'Konsep atau kaidah dasar keliru',
  generalisasi: 'Menarik kesimpulan terlalu luas',
};
export const CATATAN = 'Soal latihan buatan, bukan soal asli ujian. Disusun mengikuti kisi-kisi SKD.';
const BATAS_PANJANG = 0.4, BATAS_MIN_PANJANG = 0.15, BATAS_TENGAH = 0.6;

// Pengacak deterministik: paket yang sama selalu menghasilkan urutan yang sama.
export function rng(benih) {
  let a = benih >>> 0;
  const acak = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return {
    acak,
    kocok: (xs) => { const b = [...xs]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
  };
}

// Huruf kunci seimbang: setiap huruf dipakai hampir sama sering.
function hurufSeimbang(n, r) {
  const isi = Array.from({ length: n }, (_, i) => HURUF[i % 5]);
  return r.kocok(isi);
}

// Tempatkan jawaban benar (o[0]) di huruf target dan pengecoh di huruf lain. [[i]] di teks diganti hurufnya.
function tempatkan(n, target, r) {
  const urut = r.kocok([1, 2, 3, 4]);
  const posisi = {}; let k = 0;
  const opsi = HURUF.map((h) => { if (h === target) { posisi[0] = h; return { huruf: h, sumber: 0 }; } posisi[urut[k]] = h; return { huruf: h, sumber: urut[k++] }; });
  const ganti = (t) => (t == null ? t : String(t).replace(/\[\[(\d)\]\]/g, (_, i) => posisi[i]));
  return { opsi, posisi, ganti };
}

function soalPilihan(q, subtes, kode, target, r) {
  const { opsi, posisi, ganti } = tempatkan(5, target, r);
  const baris = opsi.map(({ huruf, sumber }) => sumber === 0
    ? { huruf, teks: q.o[0], gambar: q.og?.[0] ?? null, skor: null, jebakan: null, alasan: null }
    : { huruf, teks: q.o[sumber], gambar: q.og?.[sumber] ?? null, skor: null, jebakan: q.j[sumber - 1][0], alasan: ganti(q.j[sumber - 1][1]) });
  let pembahasan;
  if (subtes === 'TWK') {
    const alasanSalah = {};
    for (const o of baris) if (o.huruf !== posisi[0]) alasanSalah[o.huruf] = `${LABEL_JEBAKAN[o.jebakan] ?? o.jebakan}.`;
    pembahasan = { dasar: ganti(q.d), alasanSalah, kataKunci: ganti(q.kk), ringkasan: ganti(q.r), caraCepat: ganti(q.cc), ...(q.ruj ? { rujukan: q.ruj } : {}) };
  } else {
    pembahasan = { jalurLengkap: ganti(q.jl), jalurCepat: ganti(q.jc), pengecohUtama: ganti(q.pu), kelemahan: ganti(q.kl), ...(q.sumber ? { sumber: q.sumber } : {}) };
  }
  return {
    id: kode, subtes, aspek: q.a, subaspek: q.s ?? null, dilema: null, teks: q.t, deskripsi: q.deskripsi ?? null,
    gambar: q.gambar ?? null, targetDetik: q.w ?? null, kunci: posisi[0], pembahasan, opsi: baris,
  };
}

function soalTkp(q, kode, r) {
  const o = r.kocok(q.o);
  return {
    id: kode, subtes: 'TKP', aspek: q.a, subaspek: null, dilema: q.dl ?? null, teks: q.t, deskripsi: null, gambar: null, targetDetik: null, kunci: null,
    pembahasan: { alasanSkor: Object.fromEntries(o.map((x, i) => [HURUF[i], x[2]])), polaSkor5: q.p, rumus: q.r, caraCepat: q.cc },
    opsi: o.map((x, i) => ({ huruf: HURUF[i], teks: x[0], gambar: null, skor: x[1], jebakan: null, alasan: null })),
  };
}

export function idPaket(nomor) { return `harian-${String(nomor).padStart(3, '0')}`; }
const nomorPaket = (id) => Number(String(id ?? '').replace(/^harian-/, '')) || 0;

// Merakit satu paket tulis menjadi format impor (sama dengan admin_impor_soal / impor_paket_harian).
export function rakit(paket, tanggal) {
  const r = rng(paket.nomor * 7919 + 2027);
  const kunci = hurufSeimbang(paket.twk.length + paket.tiu.length, r);
  let k = 0;
  const no = (s, i) => `${s}-${String(i + 1).padStart(2, '0')}`;
  const soal = [
    ...paket.twk.map((q, i) => soalPilihan(q, 'TWK', no('TWK', i), kunci[k++], r)),
    ...paket.tiu.map((q, i) => soalPilihan(q, 'TIU', no('TIU', i), kunci[k++], r)),
    ...paket.tkp.map((q, i) => soalTkp(q, no('TKP', i), r)),
  ];
  const rujukan = soal.flatMap((q) => q.pembahasan.rujukan ?? []);
  return {
    id: idPaket(paket.nomor), judul: paket.judul, deskripsi: paket.deskripsi, catatan: CATATAN,
    tanggal_terbit: tanggal ?? null, durasi_detik: paket.durasi_detik ?? 2700,
    // Lolos cek fakta hanya bila semua rujukan resmi yang dikutip sudah diverifikasi.
    lolos_cek: rujukan.every((x) => x.status === 'terverifikasi'),
    soal,
  };
}

// Matriks 3 × 3 harus bisa digambar aplikasi: 9 sel, tepat satu tanda tanya, gambar opsi berbeda semua, atribut sel sesuai
// selMatriks di packages/inti/src/figur.js. Keunikan jawaban dibuktikan di cek/NNN.mjs.
function cekMatriks(q) {
  const e = [];
  const sah = (c) => c && SEL_MATRIKS.bentuk.includes(c.bentuk) && SEL_MATRIKS.warna.includes(c.warna) && Number.isInteger(c.titik) && c.titik >= 1 && c.titik <= SEL_MATRIKS.titikMaks;
  const sel = q.gambar.sel ?? [];
  if (sel.length !== 9 || sel.filter((c) => c == null).length !== 1) e.push(`${q.id}: matriks harus 9 sel dengan tepat satu tanda tanya`);
  if (sel.some((c) => c != null && !sah(c))) e.push(`${q.id}: sel matriks tidak bisa digambar (bentuk ${SEL_MATRIKS.bentuk.join('/')}, warna ${SEL_MATRIKS.warna.join('/')}, titik 1–${SEL_MATRIKS.titikMaks})`);
  if (q.opsi.some((o) => !sah(o.gambar))) e.push(`${q.id}: gambar opsi matriks tidak bisa digambar`);
  const kunciSel = (c) => c && `${c.bentuk}|${c.warna}|${c.titik}`;
  if (new Set(q.opsi.map((o) => kunciSel(o.gambar))).size !== q.opsi.length) e.push(`${q.id}: gambar opsi matriks kembar`);
  return e;
}

const rusak = (t) => t == null || t === '' || /undefined|NaN|\[\[/.test(String(t));

// Mengembalikan daftar masalah. Kosong = lolos.
export function periksa(pk, { teksLain = [] } = {}) {
  const e = [];
  const per = (s) => pk.soal.filter((q) => q.subtes === s);
  if (pk.soal.length !== 50) e.push(`jumlah soal ${pk.soal.length}, harus 50`);
  for (const [s, n] of Object.entries(KOMPOSISI)) if (per(s).length !== n) e.push(`${s} ${per(s).length} soal, harus ${n}`);
  const cekAspek = (s, peta) => { for (const [a, n] of Object.entries(peta)) { const c = per(s).filter((q) => q.aspek === a).length; if (c !== n) e.push(`${s} aspek ${a}: ${c}, harus ${n}`); } };
  cekAspek('TWK', ASPEK_TWK); cekAspek('TIU', ASPEK_TIU); cekAspek('TKP', ASPEK_TKP);
  if (!/latihan buatan/i.test(pk.catatan ?? '')) e.push('catatan paket harus menyebut soal latihan buatan');
  const baru = nomorPaket(pk.id) >= 2;
  // Mulai paket #2: komposisi TIU mengikuti aturan 19 Desember 2026 (aturan-tiu.mjs).
  if (baru) {
    const jumlah = (sub) => per('TIU').filter((q) => q.subaspek === sub).length;
    for (const [sub, n] of Object.entries({ ...MINIMUM_BARU, ...MINIMUM_VARIASI })) if (jumlah(sub) < n) e.push(`TIU ${sub}: ${jumlah(sub)}, minimal ${n}`);
    const totalBaru = Object.keys(MINIMUM_BARU).reduce((t, sub) => t + jumlah(sub), 0);
    if (totalBaru < MINIMUM_BARU_TOTAL) e.push(`TIU materi baru (induktif, matriks, perbandingan kuantitatif, kecukupan data): ${totalBaru}, minimal ${MINIMUM_BARU_TOTAL}`);
  }
  const kodeSet = new Set();
  for (const q of pk.soal) {
    if (kodeSet.has(q.id)) e.push(`${q.id}: kode kembar`); kodeSet.add(q.id);
    const t = q.opsi.map((o) => o.teks);
    if (q.opsi.length !== 5 || new Set(t).size !== 5) e.push(`${q.id}: opsi tidak 5 atau kembar`);
    if (t.some(rusak) || rusak(q.teks)) e.push(`${q.id}: teks atau opsi rusak`);
    if (/undefined|NaN|\[\[/.test(JSON.stringify(q.pembahasan))) e.push(`${q.id}: pembahasan rusak`);
    const p = q.pembahasan ?? {};
    if (q.subtes === 'TKP') {
      // Aspek wajib salah satu dari enam aspek kisi-kisi 2026; aplikasi menampilkannya sebagai judul di atas soal.
      if (!(q.aspek in ASPEK_TKP)) e.push(`${q.id}: aspek TKP "${q.aspek}" tidak dikenal (pilih salah satu: ${Object.keys(ASPEK_TKP).join(', ')})`);
      // Mulai paket #2 rumus pembahasan wajib mengikuti aturan TKP 18 Desember 2026 (harian/aturan-tkp.mjs).
      else if (nomorPaket(pk.id) >= 2 && p.rumus !== RUMUS_TKP[q.aspek]) e.push(`${q.id}: rumus TKP harus RUMUS_TKP['${q.aspek}'] dari aturan-tkp.mjs`);
      if (q.opsi.map((o) => o.skor).sort().join('') !== '12345') e.push(`${q.id}: skor TKP bukan 1–5`);
      for (const h of HURUF) if (rusak(p.alasanSkor?.[h])) e.push(`${q.id}: alasan skor ${h} kosong`);
      for (const f of ['polaSkor5', 'rumus', 'caraCepat']) if (rusak(p[f])) e.push(`${q.id}: ${f} kosong`);
    } else {
      if (!HURUF.includes(q.kunci)) e.push(`${q.id}: kunci tidak sah`);
      for (const o of q.opsi) {
        if (o.huruf === q.kunci) { if (o.jebakan) e.push(`${q.id}: kunci berlabel jebakan`); continue; }
        if (!LABEL_JEBAKAN[o.jebakan]) e.push(`${q.id}: label jebakan ${o.huruf} "${o.jebakan}" tidak dikenal`);
        if (rusak(o.alasan)) e.push(`${q.id}: alasan pengecoh ${o.huruf} kosong`);
      }
      const wajib = q.subtes === 'TWK' ? ['dasar', 'kataKunci', 'ringkasan', 'caraCepat'] : ['jalurLengkap', 'jalurCepat', 'pengecohUtama', 'kelemahan'];
      for (const f of wajib) if (rusak(p[f])) e.push(`${q.id}: ${f} kosong`);
      if (q.gambar && q.opsi.some((o) => !o.gambar)) e.push(`${q.id}: soal bergambar tetapi ada opsi tanpa gambar`);
      if (q.gambar?.jenis === 'matriks') e.push(...cekMatriks(q));
      if (q.subtes === 'TIU') {
        if (q.subaspek && SUBJENIS_DIHAPUS.test(q.subaspek)) e.push(`${q.id}: subjenis "${q.subaspek}" sudah dihapus dari kisi-kisi TIU 2026`);
        if (baru && !(SUBJENIS_TIU[q.aspek] ?? []).includes(q.subaspek)) e.push(`${q.id}: subjenis TIU "${q.subaspek}" tidak dikenal untuk aspek ${q.aspek} (lihat SUBJENIS_TIU di aturan-tiu.mjs)`);
        if (baru && q.subaspek === 'Penalaran matriks' && q.gambar?.jenis !== 'matriks') e.push(`${q.id}: penalaran matriks wajib memakai gambar jenis matriks`);
        const benar = q.opsi.find((o) => o.huruf === q.kunci)?.teks ?? '';
        if (q.subaspek === 'Penalaran induktif' && KATA_MUTLAK.test(benar)) e.push(`${q.id}: jawaban penalaran induktif memakai klaim mutlak ("${benar.match(KATA_MUTLAK)[0]}"); pakai bahasa peluang`);
      }
      // Rujukan resmi: setiap pasal yang disebut di dasar wajib tercatat di rujukan.
      if (q.subtes === 'TWK' && /Pasal\s+\d/.test(p.dasar ?? '') && !(p.rujukan?.length)) e.push(`${q.id}: menyebut pasal tanpa rujukan`);
      for (const x of p.rujukan ?? []) if (!['terverifikasi', 'belum'].includes(x.status) || rusak(x.sumber)) e.push(`${q.id}: rujukan tidak lengkap`);
    }
    if (teksLain.some((t) => t && t === q.teks + (q.deskripsi ?? ''))) e.push(`${q.id}: soal kembar dengan paket lain`);
  }
  // Kunci TWK + TIU tersebar seimbang.
  const hitung = Object.fromEntries(HURUF.map((h) => [h, 0]));
  for (const q of pk.soal) if (q.kunci) hitung[q.kunci]++;
  if (Math.max(...Object.values(hitung)) - Math.min(...Object.values(hitung)) > 2) e.push(`sebaran kunci tidak seimbang: ${JSON.stringify(hitung)}`);
  // Jawaban terbaik tidak boleh mudah ditebak dari panjang teks.
  for (const s of ['TWK', 'TKP']) {
    const qs = per(s); let panjang = 0, pendek = 0;
    for (const q of qs) {
      const L = q.opsi.map((o) => o.teks.length);
      const b = s === 'TKP' ? q.opsi.findIndex((o) => o.skor === 5) : q.opsi.findIndex((o) => o.huruf === q.kunci);
      if (L.filter((x) => x >= L[b]).length === 1) panjang++;
      if (L.filter((x) => x <= L[b]).length === 1) pendek++;
    }
    if (panjang > qs.length * BATAS_PANJANG) e.push(`${s}: jawaban terbaik paling panjang di ${panjang}/${qs.length} soal`);
    if (pendek > qs.length * BATAS_PANJANG) e.push(`${s}: jawaban terbaik paling pendek di ${pendek}/${qs.length} soal`);
    if (panjang < qs.length * BATAS_MIN_PANJANG) e.push(`${s}: jawaban terbaik hanya ${panjang}/${qs.length} kali paling panjang`);
  }
  const tkpQ = per('TKP');
  const tengah = tkpQ.filter((q) => { const L = q.opsi.map((o) => o.teks.length); return [2, 3].includes(q.opsi[L.indexOf(Math.max(...L))].skor); }).length;
  if (tkpQ.length && tengah > tkpQ.length * BATAS_TENGAH) e.push(`TKP: opsi terpanjang berskor 2–3 di ${tengah}/${tkpQ.length} soal`);
  return e;
}

const lit = (v) => `'${JSON.stringify(v).replaceAll("'", "''")}'::jsonb`;
export function sql(pk) {
  return `-- ${pk.judul} (${pk.id}), terbit ${pk.tanggal_terbit}. Dibuat otomatis oleh harian/bangun.mjs. Jangan diubah manual.
-- Jalankan di Supabase SQL Editor (peran postgres) atau lewat node harian/masukkan.mjs.
select public.impor_paket_harian(${lit(pk)});
`;
}
