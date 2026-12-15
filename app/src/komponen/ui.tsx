import { type ReactNode } from 'react';
import {
  ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HURUF, JARAK, LEBAR_MAKS, useTema } from '@/lib/tema';

export function Layar({ children, gulir = true, bawah }: { children: ReactNode; gulir?: boolean; bawah?: ReactNode }) {
  const { w } = useTema();
  const isi = <View style={gaya.kolom}>{children}</View>;
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: w.latar }}>
      {gulir ? (
        <ScrollView contentContainerStyle={gaya.gulir} keyboardShouldPersistTaps="handled">{isi}</ScrollView>
      ) : <View style={[gaya.gulir, { flex: 1 }]}>{isi}</View>}
      {bawah}
    </SafeAreaView>
  );
}

export function Judul({ children, tingkat = 1, style }: { children: ReactNode; tingkat?: 1 | 2 | 3; style?: TextStyle }) {
  const { w } = useTema();
  const ukuran = tingkat === 1 ? 26 : tingkat === 2 ? 20 : 17;
  return (
    <Text
      role="heading"
      aria-level={tingkat}
      style={[{ fontFamily: tingkat === 1 ? HURUF.judul : HURUF.judulSedang, fontSize: ukuran, lineHeight: ukuran * 1.25, color: w.tinta }, style]}
    >
      {children}
    </Text>
  );
}

export function Teks({ children, redup, kecil, tebal, warna, style, ...p }:
  { children: ReactNode; redup?: boolean; kecil?: boolean; tebal?: boolean; warna?: string; style?: TextStyle; selectable?: boolean; numberOfLines?: number }) {
  const { w } = useTema();
  return (
    <Text
      {...p}
      style={[{
        fontFamily: tebal ? HURUF.teksTebal : HURUF.teks, fontSize: kecil ? 14 : 16, lineHeight: kecil ? 20 : 24,
        color: warna ?? (redup ? w.redup : w.tinta),
      }, style]}
    >
      {children}
    </Text>
  );
}

type JenisTombol = 'utama' | 'kedua' | 'teks' | 'bahaya';
export function Tombol({ label, onPress, jenis = 'utama', nonaktif, memuat, style, aksesLabel, tekan }:
  { label: string; onPress?: () => void; jenis?: JenisTombol; nonaktif?: boolean; memuat?: boolean; style?: ViewStyle; aksesLabel?: string; tekan?: boolean }) {
  const { w } = useTema();
  const latar = jenis === 'utama' ? w.emas : jenis === 'bahaya' ? w.buruk : 'transparent';
  const tinta = jenis === 'utama' ? w.diEmas : jenis === 'bahaya' ? w.latar : w.tinta;
  const mati = nonaktif || memuat;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={aksesLabel ?? label}
      accessibilityState={{ disabled: !!mati, busy: !!memuat, selected: tekan }}
      disabled={mati}
      onPress={onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        gaya.tombol,
        { backgroundColor: latar, borderColor: jenis === 'kedua' ? w.garis : latar },
        jenis === 'teks' && { paddingHorizontal: JARAK.s, borderColor: 'transparent' },
        tekan && { borderColor: w.tinta, borderWidth: 2 },
        hovered && !mati && { opacity: 0.88 },
        pressed && !mati && { transform: [{ scale: 0.98 }], opacity: 0.8 },
        mati && { opacity: 0.5 },
        Platform.OS === 'web' && ({ cursor: mati ? 'not-allowed' : 'pointer' } as ViewStyle),
        style,
      ]}
    >
      {memuat ? <ActivityIndicator color={tinta} /> : (
        <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 16, color: tinta, textDecorationLine: jenis === 'teks' ? 'underline' : 'none', textAlign: 'center' }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function Kartu({ children, style, aksen }: { children: ReactNode; style?: ViewStyle; aksen?: boolean }) {
  const { w } = useTema();
  return (
    <View style={[gaya.kartu, { backgroundColor: w.lembar, borderColor: aksen ? w.emas : w.garis }, aksen && { borderWidth: 2 }, style]}>
      {children}
    </View>
  );
}

export function Pesan({ jenis = 'galat', children, ulangi }: { jenis?: 'galat' | 'info' | 'ok'; children: ReactNode; ulangi?: () => void }) {
  const { w } = useTema();
  const warna = jenis === 'galat' ? w.buruk : jenis === 'ok' ? w.ok : w.garis;
  const judul = jenis === 'galat' ? 'Ada kendala' : jenis === 'ok' ? 'Berhasil' : null;
  return (
    <View role={jenis === 'galat' ? 'alert' : 'status'} style={[gaya.pesan, { borderColor: warna, backgroundColor: jenis === 'info' ? w.lembut : w.lembar }]}>
      {judul && <Text style={{ fontFamily: HURUF.judulSedang, fontSize: 15, color: warna, marginBottom: 2 }}>{judul}</Text>}
      <Teks>{children}</Teks>
      {ulangi && <Tombol label="Coba lagi" jenis="kedua" onPress={ulangi} style={{ alignSelf: 'flex-start', marginTop: JARAK.s }} />}
    </View>
  );
}

// Lembar: panel bergaris tinta tebal seperti lembar jawaban ujian. Motif utama Pasti ASN,
// dipakai hanya untuk ringkasan skor (beranda, hasil) supaya tetap jadi titik fokus.
export function Lembar({ judul, keterangan, children, kaki }: { judul: string; keterangan?: string; children: ReactNode; kaki?: ReactNode }) {
  const { w } = useTema();
  return (
    <View style={[gaya.lembar, { borderColor: w.tinta, backgroundColor: w.lembar }]}>
      <View style={[gaya.lembarKepala, { borderColor: w.tinta }]}>
        <Judul tingkat={2} style={{ fontSize: 18, lineHeight: 24, flexShrink: 1 }}>{judul}</Judul>
        {keterangan && <Teks kecil redup style={{ flexShrink: 1, textAlign: 'right' }}>{keterangan}</Teks>}
      </View>
      <View style={{ padding: JARAK.l, gap: JARAK.l }}>{children}</View>
      {kaki && <View style={[gaya.lembarKaki, { borderColor: w.tinta, backgroundColor: w.latar }]}>{kaki}</View>}
    </View>
  );
}

// Batang skor dengan garis ambang batas. Hijau bila lolos, koral bila kurang.
export function BatangAmbang({ label, skor, maks, ambang, lolos, kurang, ringkas }:
  { label: string; skor: number; maks: number; ambang: number; lolos: boolean; kurang: number; ringkas?: boolean }) {
  const { w } = useTema();
  const tinggi = ringkas ? 10 : 14;
  return (
    <View style={{ gap: 6 }} accessible accessibilityLabel={`${label}: skor ${skor} dari ${maks}, ambang ${ambang}, ${lolos ? 'lolos' : `kurang ${kurang}`}`}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: JARAK.s }}>
        <Text style={{ fontFamily: HURUF.judul, fontSize: ringkas ? 15 : 17, color: w.tinta }}>
          {label} <Text style={{ fontFamily: HURUF.teksTebal, fontSize: ringkas ? 14 : 15 }}>{skor}</Text>
          <Text style={{ fontFamily: HURUF.teks, fontSize: 13, color: w.redup }}> / {maks}</Text>
        </Text>
        <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 13, color: lolos ? w.ok : w.buruk }}>{lolos ? 'Lolos' : `Kurang ${kurang}`}</Text>
      </View>
      <View style={{ height: tinggi, borderRadius: tinggi / 2, backgroundColor: w.bidang }}>
        <View style={{ width: `${Math.min(100, (skor / maks) * 100)}%`, height: tinggi, borderRadius: tinggi / 2, backgroundColor: lolos ? w.ok : w.buruk }} />
        <View style={{ position: 'absolute', left: `${(ambang / maks) * 100}%`, top: -4, width: 3, height: tinggi + 8, marginLeft: -1.5, borderRadius: 1, backgroundColor: w.tinta }} />
      </View>
      {!ringkas && <Teks kecil redup>Ambang batas {ambang}</Teks>}
    </View>
  );
}

export function Memuat({ teks = 'Memuat…' }: { teks?: string }) {
  const { w } = useTema();
  return (
    <View role="status" style={{ alignItems: 'center', paddingVertical: JARAK.xxl, gap: JARAK.m }}>
      <ActivityIndicator color={w.tinta} size="large" />
      <Teks redup>{teks}</Teks>
    </View>
  );
}

export function Lencana({ teks, nada = 'netral' }: { teks: string; nada?: 'ok' | 'buruk' | 'netral' | 'emas' }) {
  const { w } = useTema();
  const bg = nada === 'ok' ? w.ok : nada === 'buruk' ? w.buruk : nada === 'emas' ? w.emas : w.bidang;
  const fg = nada === 'netral' ? w.tinta : nada === 'emas' ? w.diEmas : w.latar;
  return (
    <View style={{ backgroundColor: bg, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' }}>
      <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 13, lineHeight: 18, color: fg }}>{teks}</Text>
    </View>
  );
}

export function Isian({ label, petunjuk, galat, kanan, ...p }: TextInputProps & { label: string; petunjuk?: string; galat?: string; kanan?: ReactNode }) {
  const { w } = useTema();
  return (
    <View style={{ gap: JARAK.xs }}>
      <Text nativeID={`lbl-${label}`} style={{ fontFamily: HURUF.teksTebal, fontSize: 15, color: w.tinta }}>{label}</Text>
      <View style={{ justifyContent: 'center' }}>
        <TextInput
          accessibilityLabel={label}
          aria-labelledby={`lbl-${label}`}
          placeholderTextColor={w.redup}
          {...p}
          style={[gaya.isian, { color: w.tinta, borderColor: galat ? w.buruk : w.garis, backgroundColor: w.latar }, p.multiline && { minHeight: 120, textAlignVertical: 'top' }, kanan ? { paddingRight: 76 } : null, p.style]}
        />
        {kanan && <View style={{ position: 'absolute', right: 4 }}>{kanan}</View>}
      </View>
      {petunjuk && !galat && <Teks kecil redup>{petunjuk}</Teks>}
      {galat && <Teks kecil warna={w.buruk}>{galat}</Teks>}
    </View>
  );
}

export function Garis() {
  const { w } = useTema();
  return <View style={{ height: 1, backgroundColor: w.garis, marginVertical: JARAK.s }} />;
}

const gaya = StyleSheet.create({
  gulir: { padding: JARAK.l, paddingBottom: JARAK.xxl, alignItems: 'center' },
  kolom: { width: '100%', maxWidth: LEBAR_MAKS, gap: JARAK.l },
  tombol: { minHeight: 48, borderRadius: 6, borderWidth: 1, paddingHorizontal: JARAK.l, alignItems: 'center', justifyContent: 'center' },
  kartu: { borderRadius: 8, borderWidth: 1, padding: JARAK.l, gap: JARAK.s },
  pesan: { borderWidth: 1.5, borderRadius: 8, padding: JARAK.m },
  lembar: { borderWidth: 2, borderRadius: 8, overflow: 'hidden' },
  lembarKepala: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: JARAK.m, paddingHorizontal: JARAK.l, paddingVertical: JARAK.m, borderBottomWidth: 2 },
  lembarKaki: { borderTopWidth: 2, paddingHorizontal: JARAK.l, paddingVertical: JARAK.m, gap: JARAK.s },
  isian: { minHeight: 48, borderWidth: 1.5, borderRadius: 6, paddingHorizontal: JARAK.m, fontSize: 16, fontFamily: HURUF.teks },
});
