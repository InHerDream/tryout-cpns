// Spesifikasi gambar untuk soal TIU figural (dirender oleh src/figur.js).
const s = (lingkaran, segitiga, warna, panah) => ({ lingkaran, segitiga, warna, panah });
const a = (sisi, bentuk, jumlah, warna, garis) => ({ sisi, bentuk, jumlah, warna, garis });
const m = (bentuk, warna, titik) => ({ bentuk, warna, titik });

export const GAMBAR_FIGURAL = {
  'TIU-08': {
    soal: { jenis: 'serial', urutan: [
      { label: '1', sel: s('KiA', 'KiB', 'putih', 0) },
      { label: '2', sel: s('KaA', 'KaB', 'hitam', 45) },
      { label: '3', sel: s('KaB', 'KaA', 'putih', 90) },
      { pemisah: '…' },
      { label: '6', sel: null },
    ] },
    opsi: {
      A: s('KaA', 'KaB', 'hitam', 45),
      B: s('KaA', 'KaB', 'putih', 225),
      C: s('KaB', 'KaA', 'hitam', 225),
      D: s('KaA', 'KaB', 'hitam', 135),
      E: s('KaA', 'KaB', 'hitam', 225),
    },
  },
  'TIU-09': {
    soal: { jenis: 'analogi', urutan: [
      { label: 'P', sel: a(4, 'segitiga', 3, 'hitam', 'diag-turun') },
      { pemisah: ':' },
      { label: 'Q', sel: a(3, 'segitiga', 4, 'putih', 'diag-naik') },
      { pemisah: '=' },
      { label: 'R', sel: a(5, 'lingkaran', 2, 'putih', 'horizontal') },
      { pemisah: ':' },
      { label: '?', sel: null },
    ] },
    opsi: {
      A: a(6, 'lingkaran', 3, 'hitam', 'vertikal'),
      B: a(4, 'lingkaran', 3, 'putih', 'vertikal'),
      C: a(4, 'lingkaran', 3, 'hitam', 'vertikal'),
      D: a(4, 'lingkaran', 3, 'hitam', 'horizontal'),
      E: a(4, 'lingkaran', 1, 'hitam', 'vertikal'),
    },
  },
  'TIU-10': {
    soal: { jenis: 'matriks', sel: [
      m('lingkaran', 'hitam', 1), m('persegi', 'putih', 2), m('segitiga', 'putih', 3),
      m('persegi', 'putih', 2), m('segitiga', 'hitam', 3), m('lingkaran', 'putih', 5),
      m('segitiga', 'putih', 4), m('lingkaran', 'putih', 1), null,
    ] },
    opsi: {
      A: m('persegi', 'putih', 5),
      B: m('segitiga', 'hitam', 5),
      C: m('persegi', 'hitam', 3),
      D: m('persegi', 'hitam', 5),
      E: m('lingkaran', 'hitam', 5),
    },
  },
};
