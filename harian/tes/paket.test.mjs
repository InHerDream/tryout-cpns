// Tes pemeriksa paket harian. Jalankan: node --test harian/tes/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { periksa, rakit, sql, HURUF, ASPEK_TKP, ATURAN_TKP, RUMUS_TKP } from '../lib.mjs';
import paket001 from '../paket/001.mjs';

const pk = rakit(paket001, '2026-12-20');

test('paket 001 lolos pemeriksaan dan cek fakta', () => {
  assert.deepEqual(periksa(pk), []);
  assert.equal(pk.lolos_cek, true);
  assert.equal(pk.id, 'harian-001');
});

test('susunan 14 TWK, 16 TIU, 20 TKP dan semua soal punya cara tercepat', () => {
  const n = (s) => pk.soal.filter((q) => q.subtes === s).length;
  assert.deepEqual([n('TWK'), n('TIU'), n('TKP')], [14, 16, 20]);
  for (const q of pk.soal) assert.ok(q.pembahasan.caraCepat || q.pembahasan.jalurCepat, q.id);
});

test('perakitan deterministik dan kunci tersebar seimbang', () => {
  assert.deepEqual(rakit(paket001, '2026-12-20'), pk);
  const hitung = HURUF.map((h) => pk.soal.filter((q) => q.kunci === h).length);
  assert.ok(Math.max(...hitung) - Math.min(...hitung) <= 1, hitung.join(','));
});

test('pemeriksa menangkap paket yang rusak', () => {
  const rusak = structuredClone(pk);
  rusak.soal[0].opsi[1].teks = rusak.soal[0].opsi[0].teks;               // opsi kembar
  rusak.soal[20].opsi.find((o) => o.huruf !== rusak.soal[20].kunci).jebakan = 'asal';  // label tak dikenal
  rusak.soal[40].opsi[0].skor = rusak.soal[40].opsi[1].skor;             // skor TKP ganda
  delete rusak.soal[45].pembahasan.caraCepat;                           // tanpa cara tercepat
  rusak.soal.pop();                                                     // 49 soal
  const m = periksa(rusak).join('\n');
  for (const kata of ['opsi tidak 5 atau kembar', 'tidak dikenal', 'skor TKP', 'caraCepat kosong', 'jumlah soal 49']) assert.match(m, new RegExp(kata));
});

test('rujukan yang belum terverifikasi membuat paket tidak lolos cek fakta', () => {
  const salinan = structuredClone(paket001);
  salinan.twk = salinan.twk.map((q) => (q.ruj ? { ...q, ruj: q.ruj.map((x) => ({ ...x, status: 'belum' })) } : q));
  assert.equal(rakit(salinan, '2026-12-20').lolos_cek, false);
});

test('SQL memanggil impor_paket_harian dengan kutip yang aman', () => {
  const s = sql(pk);
  assert.match(s, /select public\.impor_paket_harian\('/);
  assert.equal((s.match(/(?<!')'(?!')/g) ?? []).length, 2, 'hanya kutip pembuka dan penutup');
});

test('setiap soal TKP wajib punya aspek kisi-kisi 2026 dengan sebaran tetap', () => {
  const salah = structuredClone(pk);
  const tkp = salah.soal.filter((q) => q.subtes === 'TKP');
  tkp[0].aspek = 'Integritas';
  tkp[1].aspek = '';
  const m = periksa(salah).join('\n');
  assert.match(m, /aspek TKP "Integritas" tidak dikenal/);
  assert.match(m, /aspek TKP "" tidak dikenal/);
  assert.match(m, /TKP aspek Pelayanan publik: \d+, harus 4/);
});

test('mulai paket #2 rumus TKP wajib mengikuti aturan-tkp.mjs', () => {
  const p2 = structuredClone(paket001);
  p2.nomor = 2;
  const lama = rakit(p2, '2026-12-21');
  assert.match(periksa(lama).join('\n'), /rumus TKP harus RUMUS_TKP/);
  p2.tkp = p2.tkp.map((q) => ({ ...q, r: RUMUS_TKP[q.a] }));
  assert.doesNotMatch(periksa(rakit(p2, '2026-12-21')).join('\n'), /rumus TKP/);
  for (const a of Object.keys(ASPEK_TKP)) assert.ok(ATURAN_TKP[a]?.skor5 && ATURAN_TKP[a]?.skor4 && ATURAN_TKP[a]?.kunci, a);
});

test('mulai paket #2 TIU wajib memakai komposisi materi baru', () => {
  const p2 = structuredClone(paket001);
  p2.nomor = 2;
  const m = periksa(rakit(p2, '2026-12-21')).join('\n');
  assert.match(m, /TIU Kecukupan data: 0, minimal 2/);
  assert.match(m, /TIU Deret tabel: 0, minimal 1/);
  assert.match(m, /TIU materi baru .*: \d+, minimal 10/);
  // Komposisi yang sesuai aturan lolos bagian komposisi.
  const pk2 = rakit(p2, '2026-12-21');
  const label = ['Penalaran induktif', 'Penalaran induktif', 'Penalaran induktif', 'Penalaran induktif', 'Silogisme bertingkat', 'Penalaran induktif',
    'Perbandingan kuantitatif', 'Perbandingan kuantitatif', 'Kecukupan data', 'Kecukupan data', 'Deret tabel', 'Soal cerita paling ekonomis', 'Deret', 'Soal cerita'];
  const tiu = pk2.soal.filter((q) => q.subtes === 'TIU');
  tiu.filter((q) => q.aspek !== 'Figural').forEach((q, i) => { q.subaspek = label[i]; });
  tiu.filter((q) => q.aspek === 'Figural').forEach((q) => { q.subaspek = q.gambar.jenis === 'matriks' ? 'Penalaran matriks' : 'Serial'; });
  assert.doesNotMatch(periksa(pk2).join('\n'), /minimal|subjenis TIU/);
});

test('subjenis yang dihapus, klaim mutlak di jawaban induktif, dan matriks rusak ditolak', () => {
  const r = structuredClone(pk);
  const tiu = r.soal.filter((q) => q.subtes === 'TIU');
  tiu[0].subaspek = 'Analogi kata';
  const induktif = tiu.find((q) => q.subaspek === 'Penalaran induktif');
  induktif.opsi.find((o) => o.huruf === induktif.kunci).teks = 'Program itu pasti menurunkan angka banjir di semua daerah';
  const mat = tiu.find((q) => q.gambar?.jenis === 'matriks');
  mat.gambar.sel[0] = null;
  mat.opsi[1].gambar = { ...mat.opsi[0].gambar };
  const m = periksa(r).join('\n');
  for (const kata of ['sudah dihapus dari kisi-kisi', 'klaim mutlak', 'tepat satu tanda tanya', 'gambar opsi matriks kembar']) assert.match(m, new RegExp(kata));
});
