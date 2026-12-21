import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { MEREK } from './merek';

// Token warna mengikuti DESIGN.md (palet dari logo). Emas satu-satunya aksen,
// coral menandai "kurang dari ambang". Kontras teks sudah dicek WCAG AA.
// Gaya melayang (Des 2026): permukaan putih yang mengambang di atas latar abu kebiruan,
// dengan bayangan lembut bernuansa navy, bukan garis tepi tebal.
const terang = {
  latar: '#f3f5f9',
  tinta: MEREK.warna.tinta,
  redup: '#5a6472',
  bidang: '#e5eaf1',
  lembut: '#eef2f7',
  // Permukaan kartu yang melayang.
  lembar: '#ffffff',
  garis: '#d5dce5',
  emas: MEREK.warna.aksen,
  diEmas: MEREK.warna.diAksen,
  /** Latar lembut untuk sorotan emas (tips, pilihan aktif). Teks di atasnya tetap tinta. */
  emasMuda: '#fbf1de',
  /** Emas tua untuk ikon kecil di atas permukaan putih. */
  emasTua: '#b07a24',
  ok: '#1d7a4a',
  okMuda: '#e4f3ea',
  buruk: '#b4482f',
  burukMuda: '#fbe9e4',
  ragu: '#8a6508',
  /** Navy pekat untuk kartu sorotan (hitung mundur, menu samping). */
  navy: '#17304d',
  navy2: '#22466b',
  diNavy: '#ffffff',
  /** Permukaan bilah navigasi melayang, sedikit tembus pandang. */
  kaca: 'rgba(255,255,255,0.94)',
  bayangan1: '0px 1px 2px rgba(23,48,77,0.06), 0px 8px 24px -10px rgba(23,48,77,0.22)',
  bayangan2: '0px 2px 6px rgba(23,48,77,0.06), 0px 22px 44px -16px rgba(23,48,77,0.34)',
  cincin: 'rgba(23,48,77,0.07)',
};
const gelap: typeof terang = {
  latar: '#0b1524',
  tinta: MEREK.warna.tintaGelap,
  redup: '#a9b4c2',
  bidang: '#22344c',
  lembut: '#172840',
  lembar: '#13233a',
  garis: '#2c3d54',
  emas: MEREK.warna.aksen,
  diEmas: MEREK.warna.diAksen,
  emasMuda: '#3a2f1a',
  emasTua: '#f0c06b',
  ok: '#5fcf8f',
  okMuda: '#123527',
  buruk: '#ff8a73',
  burukMuda: '#3d1f1a',
  ragu: '#f2c14e',
  navy: '#1b3a5c',
  navy2: '#28527d',
  diNavy: '#ffffff',
  kaca: 'rgba(19,35,58,0.94)',
  bayangan1: '0px 1px 2px rgba(0,0,0,0.30), 0px 10px 26px -12px rgba(0,0,0,0.60)',
  bayangan2: '0px 2px 6px rgba(0,0,0,0.30), 0px 24px 48px -18px rgba(0,0,0,0.75)',
  cincin: 'rgba(255,255,255,0.06)',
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
export const LEBAR_MAKS = 880;
export const RADIUS = { kontrol: 12, kartu: 20, besar: 28, pil: 999 };
