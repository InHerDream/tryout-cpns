import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAKET } from '../data/paket-01.js';
import { hitungSkor } from '../src/skor.js';
import { diagnosis, rencanaLatihan } from '../src/diagnosis.js';

const benarSemua = () => Object.fromEntries(PAKET.soal.map((q) => [q.id,
  q.subtes === 'TKP' ? q.opsi.find((o) => o.skor === 5).huruf : q.kunci]));
const kat = (d, id) => d.butir.find((b) => b.id === id).kategori;

test('semua benar: tanpa kelemahan', () => {
  const d = diagnosis(PAKET.soal, benarSemua(), {});
  assert.deepEqual(d.polaTeratas, []);
  assert.deepEqual(d.kategori, { konsep: 0, ketelitian: 0, waktu: 0, pengecoh: 0 });
  assert.match(d.ringkasan, /Tidak ada kesalahan/);
});

test('semua kosong: kategori waktu', () => {
  const d = diagnosis(PAKET.soal, {}, {});
  assert.equal(d.kategori.waktu, 26);
});

test('aturan kategori', () => {
  const j = benarSemua();
  j['TIU-01'] = 'A'; // salah-hitung -> ketelitian
  j['TIU-02'] = 'D'; // konsep-keliru -> konsep
  j['TIU-03'] = 'B'; // salah-urutan, tapi lambat -> waktu
  j['TWK-01'] = 'A'; // tampak-normatif -> pengecoh
  j['TKP-02'] = 'A'; // skor 1 -> konsep
  j['TKP-01'] = 'B'; // skor 4 -> pengecoh
  const d = diagnosis(PAKET.soal, j, { 'TIU-03': 120, 'TIU-01': 30 });
  assert.equal(kat(d, 'TIU-01'), 'ketelitian');
  assert.equal(kat(d, 'TIU-02'), 'konsep');
  assert.equal(kat(d, 'TIU-03'), 'waktu');
  assert.equal(kat(d, 'TWK-01'), 'pengecoh');
  assert.equal(kat(d, 'TKP-02'), 'konsep');
  assert.equal(kat(d, 'TKP-01'), 'pengecoh');
  assert.match(d.butir.find((b) => b.id === 'TIU-01').penyimpangan, /30%/);
  assert.ok(d.polaTeratas.length >= 1 && d.polaTeratas.length <= 3);
});

test('rencana: validasi menit dan total per hari', () => {
  const j = benarSemua(); j['TIU-01'] = 'A';
  const d = diagnosis(PAKET.soal, j, {});
  const h = hitungSkor(PAKET.soal, j);
  assert.throws(() => rencanaLatihan(d, h, 0));
  assert.throws(() => rencanaLatihan(d, h, NaN));
  assert.throws(() => rencanaLatihan(d, h, 10));
  for (const m of [30, 60, 95, 180]) {
    const r = rencanaLatihan(d, h, m);
    assert.equal(r.length, 3);
    for (const hari of r) assert.equal(hari.blok.reduce((n, b) => n + b.menit, 0), m);
  }
});
