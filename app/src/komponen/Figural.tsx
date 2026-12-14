import { bagianSoal, gambarSel, type GambarSoal } from '@siapasn/inti';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { JARAK, useTema } from '@/lib/tema';
import { Teks } from './ui';

// Gambar soal TIU figural. Lebar matriks = 3 sel + 2px garis tepi, supaya tetap 3 kolom.
// Deskripsi teks tetap ditampilkan untuk pembaca layar.
export function GambarSoalFigural({ gambar }: { gambar: GambarSoal }) {
  const { w } = useTema();
  const bagian = bagianSoal(gambar, { tinta: w.tinta, latar: w.latar });
  if (gambar.jenis === 'matriks') {
    return (
      <View accessibilityLabel="Matriks gambar 3 kali 3" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 3 * 88 + 2, alignSelf: 'center', borderWidth: 1, borderColor: w.garis }}>
        {bagian.map((b, i) => (
          <View key={i} style={{ width: 88, height: 88, padding: 6, borderWidth: 0.5, borderColor: w.garis }} accessibilityLabel={b.jenis === 'sel' ? b.label : undefined}>
            {b.jenis === 'sel' && <SvgXml xml={b.svg} width="100%" height="100%" />}
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: JARAK.s }}>
      {bagian.map((b, i) => b.jenis === 'pemisah'
        ? <Teks key={i} tebal style={{ fontSize: 22 }}>{b.teks}</Teks>
        : (
          <View key={i} style={{ alignItems: 'center' }} accessibilityLabel={`Gambar ${b.label}`}>
            <View style={{ width: 72, height: 72 }}><SvgXml xml={b.svg} width="100%" height="100%" /></View>
            <Teks kecil redup>{b.label}</Teks>
          </View>
        ))}
    </View>
  );
}

export function GambarOpsi({ jenis, sel, label, ukuran = 64 }: { jenis: string; sel: Record<string, unknown>; label: string; ukuran?: number }) {
  const { w } = useTema();
  return (
    <View style={{ width: ukuran, height: ukuran }} accessibilityLabel={label}>
      <SvgXml xml={gambarSel(jenis, sel, label, { tinta: w.tinta, latar: w.latar })} width="100%" height="100%" />
    </View>
  );
}
