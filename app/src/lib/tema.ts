import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { MEREK } from './merek';

// Token warna mengikuti DESIGN.md (palet dari logo). Emas satu-satunya aksen,
// coral menandai "kurang dari ambang". Kontras teks sudah dicek WCAG AA.
const terang = {
  latar: MEREK.warna.latar,
  tinta: MEREK.warna.tinta,
  redup: '#5a6472',
  bidang: '#e3e8ee',
  lembut: '#f1f3f5',
  // Permukaan lembar jawaban (motif utama): kertas sedikit lebih terang dari latar.
  lembar: '#fffdf8',
  garis: '#c9d1da',
  emas: MEREK.warna.aksen,
  diEmas: MEREK.warna.diAksen,
  ok: '#1d7a4a',
  buruk: '#b4482f',
  ragu: '#8a6508',
};
const gelap: typeof terang = {
  latar: MEREK.warna.latarGelap,
  tinta: MEREK.warna.tintaGelap,
  redup: '#a9b4c2',
  bidang: '#1a2a3e',
  lembut: '#15233a',
  lembar: '#132238',
  garis: '#2c3d54',
  emas: MEREK.warna.aksen,
  diEmas: MEREK.warna.diAksen,
  ok: '#5fcf8f',
  buruk: '#ff8a73',
  ragu: '#f2c14e',
};

export type Warna = typeof terang;

// Tema bawaan terang. Peserta bisa memilih gelap di menu Akun; pilihan disimpan di perangkat.
// Kunci yang sama dipakai halaman depan pastiasn.id, jadi pilihan di web ikut terbawa.
export type PilihanTema = 'terang' | 'gelap';
const KUNCI_TEMA = 'pasti-asn:tema';
let temaKini: PilihanTema = 'terang';
const pendengar = new Set<() => void>();
AsyncStorage.getItem(KUNCI_TEMA)
  .then((v) => { if (v === 'gelap' || v === 'terang') { temaKini = v; pendengar.forEach((f) => f()); } })
  .catch(() => {});

export function aturTema(t: PilihanTema) {
  temaKini = t;
  pendengar.forEach((f) => f());
  AsyncStorage.setItem(KUNCI_TEMA, t).catch(() => {});
}

function langgan(f: () => void) { pendengar.add(f); return () => { pendengar.delete(f); }; }

export function useTema() {
  const t = useSyncExternalStore(langgan, () => temaKini, () => temaKini);
  return { w: t === 'gelap' ? gelap : terang, gelap: t === 'gelap', tema: t };
}

export const HURUF = {
  judul: 'Nunito_800ExtraBold',
  judulSedang: 'Nunito_700Bold',
  teks: 'HankenGrotesk_400Regular',
  teksTebal: 'HankenGrotesk_600SemiBold',
};

export const JARAK = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };
export const LEBAR_MAKS = 760;
