import { useColorScheme } from 'react-native';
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

export function useTema() {
  const skema = useColorScheme();
  return { w: skema === 'dark' ? gelap : terang, gelap: skema === 'dark' };
}

export const HURUF = {
  judul: 'Nunito_800ExtraBold',
  judulSedang: 'Nunito_700Bold',
  teks: 'HankenGrotesk_400Regular',
  teksTebal: 'HankenGrotesk_600SemiBold',
};

export const JARAK = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };
export const LEBAR_MAKS = 760;
