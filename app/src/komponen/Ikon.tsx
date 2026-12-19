import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Ikon garis sederhana untuk tab bawah. Tebal garis 2 agar tetap terbaca di layar kecil.
export type NamaIkon = 'beranda' | 'paket' | 'progres' | 'akun' | 'kalender' | 'lampu'
  | 'cari' | 'panah' | 'jam' | 'target' | 'piala' | 'centang' | 'kunci' | 'keluar' | 'palet' | 'perisai' | 'sampah' | 'dok' | 'bintang' | 'pulihkan' | 'pena';

export function Ikon({ nama, warna, ukuran = 24, tebal = 2 }: { nama: NamaIkon; warna: string; ukuran?: number; tebal?: number }) {
  const g = { stroke: warna, strokeWidth: tebal, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      {nama === 'beranda' && <><Path d="M3 10.5 12 3l9 7.5" {...g} /><Path d="M5 9.5V20h14V9.5" {...g} /><Path d="M10 20v-5h4v5" {...g} /></>}
      {nama === 'paket' && <><Rect x="4" y="3" width="16" height="18" rx="2" {...g} /><Path d="M8 8h8M8 12h8M8 16h5" {...g} /></>}
      {nama === 'progres' && <><Path d="M4 20h16" {...g} /><Path d="M6 16v-4M11 16V8M16 16v-6" {...g} /><Path d="M5 7l5-3 4 3 5-3" {...g} /></>}
      {nama === 'akun' && <><Circle cx="12" cy="8" r="4" {...g} /><Path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" {...g} /></>}
      {nama === 'kalender' && <><Rect x="3" y="5" width="18" height="16" rx="2" {...g} /><Path d="M3 10h18M8 3v4M16 3v4" {...g} /></>}
      {nama === 'lampu' && <><Path d="M9 18h6M10 21h4" {...g} /><Path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" {...g} /></>}
      {nama === 'cari' && <><Circle cx="11" cy="11" r="6.5" {...g} /><Path d="m20 20-4.3-4.3" {...g} /></>}
      {nama === 'panah' && <Path d="M5 12h14M13 6l6 6-6 6" {...g} />}
      {nama === 'jam' && <><Circle cx="12" cy="12" r="9" {...g} /><Path d="M12 7v5l3 2" {...g} /></>}
      {nama === 'target' && <><Circle cx="12" cy="12" r="8.5" {...g} /><Circle cx="12" cy="12" r="4.5" {...g} /><Circle cx="12" cy="12" r="0.8" {...g} /></>}
      {nama === 'piala' && <><Path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" {...g} /><Path d="M16 6h3v1.5A3.5 3.5 0 0 1 15.5 11M8 6H5v1.5A3.5 3.5 0 0 0 8.5 11M12 13v4M8.5 20h7M10 17h4" {...g} /></>}
      {nama === 'centang' && <><Circle cx="12" cy="12" r="9" {...g} /><Path d="m8 12.5 2.8 2.8L16.5 9.5" {...g} /></>}
      {nama === 'kunci' && <><Rect x="5" y="10.5" width="14" height="10" rx="2" {...g} /><Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" {...g} /></>}
      {nama === 'keluar' && <><Path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" {...g} /><Path d="M10 8l-4 4 4 4M6 12h10" {...g} /></>}
      {nama === 'palet' && <><Circle cx="12" cy="12" r="9" {...g} /><Path d="M12 3v18" {...g} /><Path d="M12 3a9 9 0 0 1 0 18Z" fill={warna} stroke="none" /></>}
      {nama === 'perisai' && <Path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Z" {...g} />}
      {nama === 'sampah' && <><Path d="M4 7h16M10 11v6M14 11v6" {...g} /><Path d="M6 7l1 13h10l1-13M9 7V4h6v3" {...g} /></>}
      {nama === 'dok' && <><Path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" {...g} /><Path d="M14 3v5h5M9 13h6M9 17h6" {...g} /></>}
      {nama === 'bintang' && <Path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" {...g} />}
      {nama === 'pulihkan' && <><Path d="M4 12a8 8 0 1 0 2.4-5.7" {...g} /><Path d="M4 4v4h4" {...g} /></>}
      {nama === 'pena' && <><Path d="M4 20h4L19 9l-4-4L4 16v4Z" {...g} /><Path d="m13.5 6.5 4 4" {...g} /></>}
    </Svg>
  );
}
