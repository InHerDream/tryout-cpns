import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAKET } from '../data/paket-01.js';

const per = (s) => PAKET.soal.filter((q) => q.subtes === s);
const HURUF = ['A', 'B', 'C', 'D', 'E'];
const JEBAKAN = ['salah-hitung', 'salah-urutan', 'info-pengganggu', 'salah-tanda', 'generalisasi',
  'pola-sebagian', 'konsep-keliru', 'tampak-normatif', 'ejaan'];

test('komposisi paket', () => {
  assert.equal(PAKET.durasiDetik, 1800);
  const tiu = per('TIU');
  assert.equal(tiu.length, 10);
  assert.equal(tiu.filter((q) => q.aspek === 'Numerik').length, 4);
  assert.equal(tiu.filter((q) => q.aspek === 'Verbal').length, 3);
  assert.equal(tiu.filter((q) => q.aspek === 'Figural').length, 3);
  assert.equal(per('TWK').length, 8);
  assert.equal(per('TKP').length, 8);
  assert.equal(new Set(PAKET.soal.map((q) => q.id)).size, 26);
});

test('setiap soal punya 5 opsi A-E', () => {
  for (const q of PAKET.soal) assert.deepEqual(q.opsi.map((o) => o.huruf), HURUF, q.id);
});

test('TIU/TWK: kunci valid, pengecoh berlabel dan beralasan', () => {
  for (const q of [...per('TIU'), ...per('TWK')]) {
    assert.ok(HURUF.includes(q.kunci), q.id);
    for (const o of q.opsi) {
      if (o.huruf === q.kunci) continue;
      assert.ok(JEBAKAN.includes(o.jebakan), `${q.id}${o.huruf} jebakan`);
      assert.ok(o.alasan?.length > 10, `${q.id}${o.huruf} alasan`);
    }
  }
});

test('TIU: target waktu <= 90 detik dan pembahasan lengkap', () => {
  for (const q of per('TIU')) {
    assert.ok(q.targetDetik > 0 && q.targetDetik <= 90, q.id);
    for (const k of ['jalurLengkap', 'jalurCepat', 'pengecohUtama', 'kelemahan']) assert.ok(q.pembahasan[k], `${q.id} ${k}`);
  }
});

test('TWK: pembahasan lengkap', () => {
  for (const q of per('TWK')) {
    for (const k of ['dasar', 'kataKunci', 'ringkasan']) assert.ok(q.pembahasan[k], `${q.id} ${k}`);
    assert.equal(Object.keys(q.pembahasan.alasanSalah).length, 4, q.id);
  }
});

test('TKP: skor permutasi 1-5, enam aspek tercakup, pembahasan lengkap', () => {
  const tkp = per('TKP');
  for (const q of tkp) {
    assert.deepEqual(q.opsi.map((o) => o.skor).sort(), [1, 2, 3, 4, 5], q.id);
    assert.equal(Object.keys(q.pembahasan.alasanSkor).length, 5, q.id);
    assert.ok(q.pembahasan.polaSkor5 && q.pembahasan.rumus, q.id);
  }
  const aspek = new Set(tkp.map((q) => q.aspek));
  for (const a of ['Pelayanan publik', 'Jejaring kerja', 'Sosial budaya', 'Adaptasi TIK', 'Profesionalisme', 'Antiradikalisme'])
    assert.ok(aspek.has(a), a);
});

test('kunci TIU/TWK tidak menumpuk di satu huruf', () => {
  const hitung = {};
  for (const q of [...per('TIU'), ...per('TWK')]) hitung[q.kunci] = (hitung[q.kunci] || 0) + 1;
  for (const h of HURUF) assert.ok((hitung[h] || 0) <= 6, h);
});
