import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAKET } from '../data/paket-01.js';
import { gambarSoal, gambarSel } from '../src/figur.js';

const figural = PAKET.soal.filter((q) => q.aspek === 'Figural');

test('semua soal figural bergambar, termasuk kelima opsinya', () => {
  assert.equal(figural.length, 3);
  for (const q of figural) {
    assert.ok(q.gambar && q.deskripsi, q.id);
    for (const o of q.opsi) assert.ok(o.gambar, `${q.id}${o.huruf}`);
  }
});

test('opsi gambar saling berbeda', () => {
  for (const q of figural) {
    const unik = new Set(q.opsi.map((o) => JSON.stringify(o.gambar)));
    assert.equal(unik.size, 5, q.id);
  }
});

test('render menghasilkan SVG tanpa NaN', () => {
  for (const q of figural) {
    const html = gambarSoal(q.gambar) + q.opsi.map((o) => gambarSel(q.gambar.jenis, o.gambar)).join('');
    assert.match(html, /<svg/);
    assert.doesNotMatch(html, /NaN|undefined/, q.id);
  }
});

test('gambar soal serial konsisten dengan aturan kunci', () => {
  const q = figural.find((x) => x.id === 'TIU-08');
  const cw = ['KiA', 'KaA', 'KaB', 'KiB'], ccw = ['KiB', 'KaB', 'KaA', 'KiA'];
  const sel = (g) => ({ lingkaran: cw[(g - 1) % 4], segitiga: ccw[(g - 1) % 4], warna: g % 2 ? 'putih' : 'hitam', panah: ((g - 1) * 45) % 360 });
  const tampil = q.gambar.urutan.filter((u) => u.sel);
  tampil.forEach((u, i) => assert.deepEqual(u.sel, sel(i + 1)));
  assert.deepEqual(q.opsi.find((o) => o.huruf === q.kunci).gambar, sel(6));
});
