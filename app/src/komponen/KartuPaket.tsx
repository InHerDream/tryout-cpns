import { Children } from 'react';
import { Link } from 'expo-router';
import { Platform, Pressable, View, type ViewStyle } from 'react-native';
import { Judul, Kartu, Lencana, Teks } from '@/komponen/ui';
import { adalahBundel, rupiah, type Paket } from '@/lib/api';
import { JARAK } from '@/lib/tema';

export function KartuPaket({ p, dimiliki, hemat, style, harga, keterangan }: {
  p: Paket; dimiliki: boolean; hemat?: number; style?: ViewStyle;
  /** Harga yang berlaku untuk pengguna ini (misalnya harga lanjutan bundel). Kosong = harga paket. */
  harga?: number;
  /** Baris kecil di kaki kartu, menggantikan keterangan bawaan. */
  keterangan?: string;
}) {
  const bundel = adalahBundel(p);
  const nominal = harga ?? p.harga;
  const lanjutan = nominal < p.harga;
  return (
    <Link href={{ pathname: '/paket/[id]', params: { id: p.id } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${p.judul}, ${dimiliki ? (p.harga === 0 ? 'gratis' : 'sudah dimiliki') : rupiah(nominal)}`}
        style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }, Platform.OS === 'web' && ({ cursor: 'pointer' } as ViewStyle), style]}
      >
        <Kartu aksen={p.harga === 0 || p.jenis === 'intensif'} style={{ flexGrow: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: JARAK.s, alignItems: 'flex-start' }}>
            <Judul tingkat={3} style={{ flex: 1 }}>{p.judul}</Judul>
            <Lencana teks={p.jenis === 'harian' ? 'Harian' : p.harga === 0 ? 'Gratis' : dimiliki ? 'Dimiliki' : rupiah(nominal)}
              nada={p.harga === 0 || lanjutan ? 'emas' : dimiliki ? 'ok' : 'netral'} />
          </View>
          {!!p.deskripsi && <Teks redup style={{ flexGrow: 1 }}>{p.deskripsi}</Teks>}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: JARAK.s }}>
            {keterangan
              ? <Teks kecil redup>{keterangan}</Teks>
              : bundel
                ? <Teks kecil redup>{p.isi.length} paket{lanjutan ? `, harga lanjutan (normal ${rupiah(p.harga)})` : hemat ? `, hemat ${rupiah(hemat)}` : ''}</Teks>
                : <Teks kecil redup>{Math.round(p.durasi_detik / 60)} menit · TWK, TIU, TKP</Teks>}
            <Teks kecil tebal>{dimiliki && !bundel ? 'Kerjakan' : 'Lihat paket'}</Teks>
          </View>
        </Kartu>
      </Pressable>
    </Link>
  );
}

/** Grid kartu: satu kolom di HP, dua kolom sama lebar di layar lebar. */
export function GridPaket({ children, lebar }: { children: React.ReactNode; lebar: boolean }) {
  const isi = Children.toArray(children);
  if (!lebar) return <View style={{ gap: JARAK.m }}>{isi}</View>;
  const baris: React.ReactNode[][] = [];
  for (let i = 0; i < isi.length; i += 2) baris.push(isi.slice(i, i + 2));
  return (
    <View style={{ gap: JARAK.m }}>
      {baris.map((b, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: JARAK.m, alignItems: 'stretch' }}>
          {b.map((x, j) => <View key={j} style={{ flex: 1 }}>{x}</View>)}
          {b.length === 1 && <View style={{ flex: 1 }} />}
        </View>
      ))}
    </View>
  );
}
export const gayaSel = (lebar: boolean): ViewStyle => (lebar ? { flexGrow: 1 } : {});
