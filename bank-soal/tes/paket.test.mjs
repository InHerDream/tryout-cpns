import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { rakitPaket, periksa } from '../bangun.mjs';

for (let p = 1; p <= 15; p++) {
  const id = String(p).padStart(2, '0');
  if (!existsSync(new URL(`../tulis/p${id}.mjs`, import.meta.url))) continue;
  test(`paket ${id} sesuai kisi-kisi dan lolos pemeriksaan`, async () => {
    const pk = await rakitPaket(p);
    assert.deepEqual(periksa(pk), []);
    assert.equal(pk.soal.length, 110);
  });
}
