import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ASPEK_TKP, judulAspek } from '../src/index.js';
import { ASPEK_TKP as ASPEK_HARIAN } from '../../../harian/lib.mjs';

test('judul aspek TKP memakai huruf kapital tiap kata', () => {
  assert.equal(judulAspek('Pelayanan publik'), 'Pelayanan Publik');
  assert.equal(judulAspek('adaptasi terhadap perkembangan tik'), 'Adaptasi terhadap Perkembangan TIK');
  assert.equal(judulAspek('Antiradikalisme'), 'Antiradikalisme');
  assert.equal(judulAspek('Numerik'), 'Numerik');
  assert.equal(judulAspek(''), '');
});

test('daftar aspek sama dengan pemeriksa paket harian', () => {
  assert.deepEqual([...ASPEK_TKP].sort(), Object.keys(ASPEK_HARIAN).sort());
});
