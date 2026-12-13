import { TIU } from './tiu.js';
import { TWK } from './twk.js';
import { TKP } from './tkp.js';

export const PAKET = {
  id: 'paket-01',
  judul: 'Tryout SKD HOTS Paket 01',
  catatan: 'Soal latihan buatan, bukan soal asli ujian.',
  durasiDetik: 1800,
  soal: [...TWK, ...TIU, ...TKP],
};
