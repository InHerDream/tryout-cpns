import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAKET } from '../data/paket-01.js';
import { hitungSkor, AMBANG_RESMI } from '../src/skor.js';

const benarSemua = () => Object.fromEntries(PAKET.soal.map((q) => [q.id,
  q.subtes === 'TKP' ? q.opsi.find((o) => o.skor === 5).huruf : q.kunci]));

test('semua benar', () => {
  const h = hitungSkor(PAKET.soal, benarSemua());
  assert.deepEqual([h.TIU.skor, h.TIU.maks, h.TWK.skor, h.TWK.maks, h.TKP.skor, h.TKP.maks], [50, 50, 40, 40, 40, 40]);
  assert.equal(h.total, 130); assert.equal(h.maksTotal, 130);
  assert.equal(h.lolosSemua, true); assert.deepEqual(h.salah, []);
});

test('semua kosong', () => {
  const h = hitungSkor(PAKET.soal, {});
  assert.equal(h.total, 0); assert.equal(h.lolosSemua, false);
  assert.equal(h.salah.length, 26);
  assert.ok(h.salah.every((s) => s.dipilih === null));
});

test('ambang mini proporsional ambang resmi', () => {
  assert.deepEqual(AMBANG_RESMI, { TWK: [65, 150], TIU: [80, 175], TKP: [166, 225] });
  const h = hitungSkor(PAKET.soal, {});
  assert.equal(h.TIU.ambang, 23); assert.equal(h.TWK.ambang, 18); assert.equal(h.TKP.ambang, 30);
  assert.equal(h.TIU.kurang, 23);
});

test('TKP skor 4 tercatat sebagai belum maksimal', () => {
  const j = benarSemua();
  const q = PAKET.soal.find((s) => s.id === 'TKP-01');
  j['TKP-01'] = q.opsi.find((o) => o.skor === 4).huruf;
  const h = hitungSkor(PAKET.soal, j);
  assert.equal(h.TKP.skor, 39);
  assert.deepEqual(h.salah, [{ id: 'TKP-01', subtes: 'TKP', dipilih: 'B', skorDidapat: 4, terbaik: 'E' }]);
});

test('TIU salah: skor 0 dan kunci tercatat', () => {
  const j = benarSemua(); j['TIU-01'] = 'B';
  const h = hitungSkor(PAKET.soal, j);
  assert.equal(h.TIU.skor, 45); assert.equal(h.TIU.lolos, true);
  assert.deepEqual(h.salah, [{ id: 'TIU-01', subtes: 'TIU', dipilih: 'B', kunci: 'D' }]);
});
