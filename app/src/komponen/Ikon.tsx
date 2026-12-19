import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Ikon garis sederhana untuk tab bawah. Tebal garis 2 agar tetap terbaca di layar kecil.
export type NamaIkon = 'beranda' | 'paket' | 'progres' | 'akun' | 'kalender' | 'lampu';

export function Ikon({ nama, warna, ukuran = 24 }: { nama: NamaIkon; warna: string; ukuran?: number }) {
  const g = { stroke: warna, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      {nama === 'beranda' && <><Path d="M3 10.5 12 3l9 7.5" {...g} /><Path d="M5 9.5V20h14V9.5" {...g} /><Path d="M10 20v-5h4v5" {...g} /></>}
      {nama === 'paket' && <><Rect x="4" y="3" width="16" height="18" rx="2" {...g} /><Path d="M8 8h8M8 12h8M8 16h5" {...g} /></>}
      {nama === 'progres' && <><Path d="M4 20h16" {...g} /><Path d="M6 16v-4M11 16V8M16 16v-6" {...g} /><Path d="M5 7l5-3 4 3 5-3" {...g} /></>}
      {nama === 'akun' && <><Circle cx="12" cy="8" r="4" {...g} /><Path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" {...g} /></>}
      {nama === 'kalender' && <><Rect x="3" y="5" width="18" height="16" rx="2" {...g} /><Path d="M3 10h18M8 3v4M16 3v4" {...g} /></>}
      {nama === 'lampu' && <><Path d="M9 18h6M10 21h4" {...g} /><Path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" {...g} /></>}
    </Svg>
  );
}
