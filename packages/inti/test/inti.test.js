import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAKET } from '../../../prototipe/data/paket-01.js';
import { hitungSkor, diagnosis, rencanaLatihan, gambarSel, bagianSoal, kotakTanya } from '../src/index.js';

const soal = PAKET.soal;
const kunci = Object.fromEntries(soal.map((q) => [q.id, q.subtes === 'TKP' ? q.opsi.find((o) => o.skor === 5).huruf : q.kunci]));

test('jawaban sempurna lolos semua subtes dengan ambang mini', () => {
  const h = hitungSkor(soal, kunci);
  assert.deepEqual([h.TWK.ambang, h.TIU.ambang, h.TKP.ambang], [18, 23, 30]);
  assert.equal(h.total, h.maksTotal);
  assert.equal(h.salah.length, 0);
  assert.ok(h.lolosSemua);
});

test('diagnosis dan rencana 3 hari untuk jawaban kosong', () => {
  const h = hitungSkor(soal, {});
  const d = diagnosis(soal, {}, {});
  assert.equal(d.kategori.waktu, soal.length);
  const r = rencanaLatihan(d, h, 60);
  assert.equal(r.length, 3);
  for (const hari of r) assert.equal(hari.blok.reduce((n, b) => n + b.menit, 0), 60);
  assert.throws(() => rencanaLatihan(d, h, 5));
});

test('SVG figural memakai atribut, tanpa CSS, dengan warna dari pemanggil', () => {
  const figural = soal.filter((q) => q.gambar);
  assert.equal(figural.length, 3);
  for (const q of figural) {
    const bagian = bagianSoal(q.gambar, { tinta: '#111111', latar: '#eeeeee' });
    assert.ok(bagian.some((b) => b.jenis === 'sel'));
    const semua = bagian.map((b) => b.svg ?? '').join('') + q.opsi.map((o) => gambarSel(q.gambar.jenis, o.gambar)).join('');
    assert.doesNotMatch(semua, /style=|currentColor|var\(|NaN|undefined/, q.id);
    assert.match(semua, /#111111/);
    assert.match(semua, /xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  }
  assert.match(kotakTanya({ tinta: '#222222' }), /#222222/);
});
