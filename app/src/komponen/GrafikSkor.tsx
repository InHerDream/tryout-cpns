import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import type { Hasil, Subtes } from '@siapasn/inti';
import { Teks } from '@/komponen/ui';
import { HURUF, JARAK, useTema } from '@/lib/tema';

// Satu grafik kecil per subtes: batang = skor tiap tryout (persen dari skor maksimal paketnya,
// supaya paket pendek dan paket lengkap bisa dibandingkan), garis putus = ambang batas.
// Warna batang mengikuti status lolos/kurang dan selalu disertai label teks.
export function GrafikSubtes({ subtes, hasil }: { subtes: Subtes; hasil: Hasil[] }) {
  const { w } = useTema();
  const [lebar, setLebar] = useState(0);
  const tinggi = 120;
  const atas = 8; const bawah = 4;
  const ruang = tinggi - atas - bawah;
  const n = hasil.length;
  const persen = hasil.map((h) => (h[subtes].skor / h[subtes].maks) * 100);
  const ambang = n ? (hasil[n - 1][subtes].ambang / hasil[n - 1][subtes].maks) * 100 : 0;
  const y = (p: number) => atas + ruang * (1 - p / 100);
  const celah = 6;
  const lebarBatang = n ? Math.min(28, (lebar - celah * (n - 1)) / n) : 0;
  const terakhir = n ? hasil[n - 1][subtes] : null;
  const ringkas = persen.map((p, i) => `tryout ${i + 1}: ${hasil[i][subtes].skor} dari ${hasil[i][subtes].maks}`).join(', ');
  return (
    <View style={{ gap: JARAK.s, flex: 1, minWidth: 220 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: JARAK.s }}>
        <Teks tebal>{subtes}</Teks>
        {terakhir && <Teks kecil tebal warna={terakhir.lolos ? w.ok : w.buruk}>{terakhir.lolos ? 'Terakhir lolos' : `Terakhir kurang ${terakhir.kurang}`}</Teks>}
      </View>
      <View
        onLayout={(e) => setLebar(e.nativeEvent.layout.width)}
        accessible
        accessibilityLabel={`Grafik ${subtes}, ${n} tryout. ${ringkas}. Ambang batas ${Math.round(ambang)} persen.`}
        style={{ height: tinggi }}
      >
        {lebar > 0 && (
          <Svg width={lebar} height={tinggi}>
            <Line x1={0} x2={lebar} y1={y(0)} y2={y(0)} stroke={w.garis} strokeWidth={1} />
            {persen.map((p, i) => {
              const x = i * (lebarBatang + celah);
              const h = Math.max(2, y(0) - y(p));
              return <Rect key={i} x={x} y={y(0) - h} width={lebarBatang} height={h} rx={4} fill={hasil[i][subtes].lolos ? w.ok : w.buruk} />;
            })}
            <Line x1={0} x2={lebar} y1={y(ambang)} y2={y(ambang)} stroke={w.tinta} strokeWidth={2} strokeDasharray="5 4" />
            <SvgText x={lebar - 2} y={y(ambang) - 5} fill={w.redup} fontSize={11} fontFamily={HURUF.teksTebal} textAnchor="end">ambang</SvgText>
          </Svg>
        )}
      </View>
      {terakhir && <Teks kecil redup>Terakhir {terakhir.skor} dari {terakhir.maks}, ambang {terakhir.ambang}</Teks>}
    </View>
  );
}
