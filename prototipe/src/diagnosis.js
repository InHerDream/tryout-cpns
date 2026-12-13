// Diagnosis kesalahan dan rencana latihan 3 hari. Fungsi murni, tanpa DOM.
import { skorSoal, SUBTES } from './skor.js';

const KATEGORI_JEBAKAN = {
  'salah-hitung': 'ketelitian', 'salah-tanda': 'ketelitian', 'salah-urutan': 'ketelitian', ejaan: 'ketelitian',
  'info-pengganggu': 'pengecoh', 'tampak-normatif': 'pengecoh', 'pola-sebagian': 'pengecoh',
  'konsep-keliru': 'konsep', generalisasi: 'konsep',
};

export const LABEL_POLA = {
  'salah-hitung': 'Salah hitung atau penaksiran terlalu kasar',
  'salah-tanda': 'Arah operasi terbalik (tanda, putaran, tambah/kurang)',
  'salah-urutan': 'Urutan langkah atau jawaban tertukar',
  ejaan: 'Kurang teliti pada ejaan dan bentuk baku',
  'info-pengganggu': 'Terpancing informasi pengganggu atau salah membaca yang ditanya',
  'tampak-normatif': 'Memilih jawaban yang terdengar baik tetapi tidak paling tepat',
  'pola-sebagian': 'Berhenti setelah menemukan sebagian aturan atau solusi',
  'konsep-keliru': 'Konsep atau kaidah dasar belum kuat',
  generalisasi: 'Menarik kesimpulan terlalu luas (semua, pasti)',
  kosong: 'Soal tidak terjawab (kehabisan waktu atau ragu)',
  'tkp-pasif': 'TKP: memilih respons pasif, menghindar, atau melanggar aturan',
  'tkp-nyaris': 'TKP: memilih respons baik tetapi kurang lengkap (skor 3 atau 4)',
};

export const LABEL_KATEGORI = {
  konsep: 'Konsep', ketelitian: 'Ketelitian', waktu: 'Manajemen waktu', pengecoh: 'Terjebak pengecoh',
};

const TARGET_DEFAULT = { TIU: 75, TWK: 60, TKP: 45 };

function klasifikasi(q, dipilih, detik) {
  if (!dipilih) return { kategori: 'waktu', pola: 'kosong', penyimpangan: 'Soal tidak dijawab.' };
  const target = q.targetDetik ?? TARGET_DEFAULT[q.subtes];
  const lambat = detik > target * 1.5;
  if (q.subtes === 'TKP') {
    const opsi = q.opsi.find((o) => o.huruf === dipilih);
    const penyimpangan = q.pembahasan.alasanSkor[dipilih];
    const pola = opsi.skor <= 2 ? 'tkp-pasif' : 'tkp-nyaris';
    return { kategori: lambat ? 'waktu' : opsi.skor <= 2 ? 'konsep' : 'pengecoh', pola, penyimpangan };
  }
  const opsi = q.opsi.find((o) => o.huruf === dipilih);
  return { kategori: lambat ? 'waktu' : KATEGORI_JEBAKAN[opsi.jebakan], pola: opsi.jebakan, penyimpangan: opsi.alasan };
}

export function diagnosis(soal, jawaban, waktu) {
  const kategori = { konsep: 0, ketelitian: 0, waktu: 0, pengecoh: 0 };
  const hitungPola = {};
  const butir = [];
  for (const q of soal) {
    const dipilih = jawaban[q.id] ?? null;
    if (skorSoal(q, dipilih) === 5) continue;
    const detik = Math.round(waktu[q.id] ?? 0);
    const k = klasifikasi(q, dipilih, detik);
    kategori[k.kategori] += 1;
    hitungPola[k.pola] = (hitungPola[k.pola] || 0) + 1;
    butir.push({ id: q.id, subtes: q.subtes, aspek: q.aspek, dipilih, detik, ...k });
  }
  const polaTeratas = Object.entries(hitungPola)
    .sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([kode, jumlah]) => ({ kode, jumlah, label: LABEL_POLA[kode] }));

  let ringkasan;
  if (butir.length === 0) {
    ringkasan = 'Tidak ada kesalahan pada paket ini. Pertahankan ritme dan coba paket dengan waktu lebih ketat.';
  } else {
    const [dominan, n] = Object.entries(kategori).sort((a, b) => b[1] - a[1])[0];
    ringkasan = `Kesalahan terbanyak berasal dari ${LABEL_KATEGORI[dominan].toLowerCase()} (${n} dari ${butir.length} soal yang belum maksimal).`;
  }
  return { kategori, butir, polaTeratas, ringkasan };
}

const MATERI = {
  TIU: 'TIU: ulangi soal yang salah tanpa melihat pembahasan, lalu 10 soal sejenis (numerik, silogisme, figural)',
  TWK: 'TWK: baca ulang dasar pasal dan konsep pada pembahasan, lalu 10 soal studi kasus sejenis',
  TKP: 'TKP: hafalkan rumus pola skor 5 per aspek, lalu 10 soal dilema dan nilai sendiri',
};

function bagi(menit, porsi) {
  const blok = porsi.map(([p, kegiatan]) => ({ menit: Math.floor(menit * p), kegiatan }));
  const sisa = menit - blok.reduce((n, b) => n + b.menit, 0);
  blok[blok.length - 1].menit += sisa;
  return blok.filter((b) => b.menit > 0);
}

export function rencanaLatihan(diag, hasil, menitPerHari) {
  const menit = Number(menitPerHari);
  if (!Number.isFinite(menit) || menit < 15 || menit > 480) {
    throw new Error('Durasi latihan per hari harus angka antara 15 dan 480 menit.');
  }
  const urut = [...SUBTES].sort((a, b) => (hasil[a].skor / hasil[a].maks) - (hasil[b].skor / hasil[b].maks));
  const [lemah1, lemah2] = urut;
  const pola = diag.polaTeratas.map((p) => p.label.toLowerCase());
  const fokusPola = pola.length ? `Fokus pola: ${pola.join('; ')}.` : 'Pertahankan akurasi dengan soal yang lebih sulit.';
  const kat = diag.kategori;
  const latihWaktu = kat.waktu > 0
    ? 'Latihan kecepatan: 10 soal dengan batas 60 detik per soal, lewati soal yang macet'
    : 'Latihan kecepatan: 10 soal campuran dengan batas waktu ketat';

  return [
    { hari: 1, fokus: `Perbaiki konsep ${lemah1}`, catatan: fokusPola, blok: bagi(menit, [
      [0.25, `Tinjau ulang pembahasan semua soal ${lemah1} yang salah dan tulis rumus/aturan dengan kata sendiri`],
      [0.55, MATERI[lemah1]],
      [0.2, 'Catat ulang setiap kesalahan baru: jenis jebakan dan langkah yang terlewat'],
    ]) },
    { hari: 2, fokus: `Perkuat ${lemah2} dan latihan anti-pengecoh`, catatan: fokusPola, blok: bagi(menit, [
      [0.45, MATERI[lemah2]],
      [0.3, 'Latihan eliminasi: sebelum memilih, coret dua pilihan dan tulis alasan singkatnya'],
      [0.25, latihWaktu],
    ]) },
    { hari: 3, fokus: 'Simulasi berwaktu dan evaluasi', catatan: 'Kerjakan ulang paket ini atau paket baru dengan waktu penuh, lalu bandingkan skornya.', blok: bagi(menit, [
      [0.6, 'Simulasi campuran TWK, TIU, TKP dengan waktu dibatasi (±55 detik per soal)'],
      [0.4, 'Evaluasi: bandingkan pola kesalahan dengan hari 1, lalu tentukan fokus minggu depan'],
    ]) },
  ];
}
