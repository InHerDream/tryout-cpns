import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo, ActivityIndicator, Animated, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HURUF, JARAK, LEBAR_MAKS, RADIUS, useTema } from '@/lib/tema';

/** Ruang kosong di bawah isi layar agar tidak tertutup bilah navigasi yang melayang (diisi oleh tata letak tab). */
export const RuangBawah = createContext(0);

/** Gradasi linear yang dipahami web (CSS) dan React Native (backgroundImage). Warna latar tetap jadi cadangan. */
export function gradasi(dari: string, ke: string, sudut = 180): ViewStyle {
  return { backgroundColor: ke, backgroundImage: `linear-gradient(${sudut}deg, ${dari}, ${ke})` } as ViewStyle;
}

/** Bayangan melayang. boxShadow dipakai di web, iOS, dan Android (arsitektur baru). */
export function bayangan(nilai: string): ViewStyle {
  return { boxShadow: nilai } as ViewStyle;
}

// Gerak muncul yang lembut saat layar dibuka; mati bila pengguna memilih kurangi gerakan.
function useMuncul() {
  const [nilai] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let batal = false;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((kurangi) => {
      if (batal) return;
      if (kurangi) { nilai.setValue(1); return; }
      Animated.timing(nilai, { toValue: 1, duration: 320, useNativeDriver: Platform.OS !== 'web' }).start();
    });
    return () => { batal = true; };
  }, [nilai]);
  return { opacity: nilai, transform: [{ translateY: nilai.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] };
}

export function Layar({ children, gulir = true, bawah }: { children: ReactNode; gulir?: boolean; bawah?: ReactNode }) {
  const { w } = useTema();
  const ruang = useContext(RuangBawah);
  const muncul = useMuncul();
  const isi = <Animated.View style={[gaya.kolom, muncul]}>{children}</Animated.View>;
  return (
    <SafeAreaView edges={ruang ? ['left', 'right'] : ['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: w.latar }}>
      {gulir ? (
        <ScrollView contentContainerStyle={[gaya.gulir, { paddingBottom: JARAK.xxl + ruang }]} keyboardShouldPersistTaps="handled">{isi}</ScrollView>
      ) : <View style={[gaya.gulir, { flex: 1, paddingBottom: JARAK.xxl + ruang }]}>{isi}</View>}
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
export function Tombol({ label, onPress, jenis = 'utama', nonaktif, memuat, style, aksesLabel, tekan, ikon }:
  { label: string; onPress?: () => void; jenis?: JenisTombol; nonaktif?: boolean; memuat?: boolean; style?: ViewStyle; aksesLabel?: string; tekan?: boolean; ikon?: ReactNode }) {
  const { w, gelap } = useTema();
  const latar = jenis === 'utama' ? w.emas : jenis === 'bahaya' ? w.buruk : jenis === 'kedua' ? (tekan ? w.emasMuda : w.lembar) : 'transparent';
  const tinta = jenis === 'utama' ? w.diEmas : jenis === 'bahaya' ? (gelap ? w.latar : '#ffffff') : w.tinta;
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
        { backgroundColor: latar },
        jenis === 'utama' && [gradasi('#efc06a', '#dca244'), bayangan('0px 10px 22px -12px rgba(176,122,36,0.95)')],
        jenis === 'bahaya' && bayangan('0px 10px 22px -12px rgba(180,72,47,0.8)'),
        jenis === 'kedua' && bayangan(tekan ? `0px 0px 0px 2px ${w.emas}` : `0px 0px 0px 1px ${w.cincin}, ${w.bayangan1}`),
        jenis === 'teks' && { paddingHorizontal: JARAK.s },
        hovered && !mati && jenis !== 'teks' && { transform: [{ translateY: -1 }], opacity: 0.95 },
        hovered && !mati && jenis === 'teks' && { opacity: 0.75 },
        pressed && !mati && { transform: [{ scale: 0.97 }], opacity: 0.85 },
        mati && { opacity: 0.5 },
        Platform.OS === 'web' && ({ cursor: mati ? 'not-allowed' : 'pointer' } as ViewStyle),
        style,
      ]}
    >
      {memuat ? <ActivityIndicator color={tinta} /> : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.s }}>
        {ikon}
        <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 16, color: tinta, textDecorationLine: jenis === 'teks' && tekan === undefined ? 'underline' : 'none', textAlign: 'center' }}>
          {label}
        </Text>
        </View>
      )}
    </Pressable>
  );
}

/** Kartu melayang: permukaan putih bersudut bulat dengan bayangan lembut. `aksen` memberi cincin emas,
 *  `nada="emas"` memberi latar emas muda tanpa bayangan (untuk sorotan seperti tips). */
export function Kartu({ children, style, aksen, nada }: { children: ReactNode; style?: ViewStyle; aksen?: boolean; nada?: 'emas' | 'lembut' }) {
  const { w } = useTema();
  const latar = nada === 'emas' ? w.emasMuda : nada === 'lembut' ? w.lembut : w.lembar;
  return (
    <View style={[
      gaya.kartu, { backgroundColor: latar },
      nada ? null : bayangan(aksen ? `0px 0px 0px 2px ${w.emas}, ${w.bayangan1}` : `0px 0px 0px 1px ${w.cincin}, ${w.bayangan1}`),
      style,
    ]}>
      {children}
    </View>
  );
}

/** Ubin ikon: kotak bulat kecil berwarna lembut di depan judul kartu. */
export function UbinIkon({ children, nada = 'emas', ukuran = 40 }: { children: ReactNode; nada?: 'emas' | 'navy' | 'ok' | 'buruk' | 'lembut'; ukuran?: number }) {
  const { w } = useTema();
  const bg = nada === 'emas' ? w.emasMuda : nada === 'navy' ? w.navy : nada === 'ok' ? w.okMuda : nada === 'buruk' ? w.burukMuda : w.lembut;
  return (
    <View style={{ width: ukuran, height: ukuran, borderRadius: ukuran * 0.32, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {children}
    </View>
  );
}

/** Avatar bulat berisi inisial nama. */
export function Avatar({ nama, ukuran = 40 }: { nama?: string | null; ukuran?: number }) {
  const { w } = useTema();
  const inisial = (nama ?? '').trim().split(/\s+/).slice(0, 2).map((k) => k[0]?.toUpperCase() ?? '').join('') || 'P';
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[{ width: ukuran, height: ukuran, borderRadius: ukuran / 2, alignItems: 'center', justifyContent: 'center' }, gradasi(w.navy2, w.navy, 145)]}>
      <Text style={{ fontFamily: HURUF.judul, fontSize: ukuran * 0.38, color: w.diNavy }}>{inisial}</Text>
    </View>
  );
}

export function Pesan({ jenis = 'galat', children, ulangi }: { jenis?: 'galat' | 'info' | 'ok'; children: ReactNode; ulangi?: () => void }) {
  const { w } = useTema();
  const warna = jenis === 'galat' ? w.buruk : jenis === 'ok' ? w.ok : w.navy2;
  const judul = jenis === 'galat' ? 'Ada kendala' : jenis === 'ok' ? 'Berhasil' : null;
  return (
    <View role={jenis === 'galat' ? 'alert' : 'status'} style={[gaya.pesan, {
      borderLeftColor: warna, backgroundColor: jenis === 'galat' ? w.burukMuda : jenis === 'ok' ? w.okMuda : w.lembut,
    }]}>
      {judul && <Text style={{ fontFamily: HURUF.judulSedang, fontSize: 15, color: warna, marginBottom: 2 }}>{judul}</Text>}
      <Teks>{children}</Teks>
      {ulangi && <Tombol label="Coba lagi" jenis="kedua" onPress={ulangi} style={{ alignSelf: 'flex-start', marginTop: JARAK.s }} />}
    </View>
  );
}

// Lembar: kartu melayang dengan kepala navy, seperti sampul lembar jawaban ujian. Motif utama Pasti ASN,
// dipakai hanya untuk ringkasan skor (beranda, hasil) supaya tetap jadi titik fokus.
export function Lembar({ judul, keterangan, children, kaki }: { judul: string; keterangan?: string; children: ReactNode; kaki?: ReactNode }) {
  const { w } = useTema();
  return (
    <View style={[gaya.lembar, { backgroundColor: w.lembar }, bayangan(`0px 0px 0px 1px ${w.cincin}, ${w.bayangan2}`)]}>
      <View style={[gaya.lembarKepala, gradasi(w.navy2, w.navy, 120)]}>
        <Judul tingkat={2} style={{ fontSize: 18, lineHeight: 24, flexShrink: 1, color: w.diNavy }}>{judul}</Judul>
        {keterangan && <Teks kecil warna="rgba(255,255,255,0.82)" style={{ flexShrink: 1, textAlign: 'right' }}>{keterangan}</Teks>}
      </View>
      <View style={{ padding: JARAK.l, gap: JARAK.l }}>{children}</View>
      {kaki && <View style={[gaya.lembarKaki, { backgroundColor: w.lembut }]}>{kaki}</View>}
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
  const bg = nada === 'ok' ? w.okMuda : nada === 'buruk' ? w.burukMuda : nada === 'emas' ? w.emas : w.bidang;
  const fg = nada === 'ok' ? w.ok : nada === 'buruk' ? w.buruk : nada === 'emas' ? w.diEmas : w.tinta;
  return (
    <View style={{ backgroundColor: bg, borderRadius: RADIUS.pil, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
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
          style={[gaya.isian, { color: w.tinta, borderColor: galat ? w.buruk : w.garis, backgroundColor: w.lembar }, p.multiline && { minHeight: 120, textAlignVertical: 'top' }, kanan ? { paddingRight: 76 } : null, p.style]}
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
  return <View style={{ height: 1, backgroundColor: w.bidang, marginVertical: JARAK.s }} />;
}

const gaya = StyleSheet.create({
  gulir: { padding: JARAK.l, paddingTop: JARAK.l, alignItems: 'center' },
  kolom: { width: '100%', maxWidth: LEBAR_MAKS, gap: JARAK.l },
  tombol: { minHeight: 48, borderRadius: RADIUS.pil, paddingHorizontal: JARAK.xl, alignItems: 'center', justifyContent: 'center' },
  kartu: { borderRadius: RADIUS.kartu, padding: JARAK.l + 2, gap: JARAK.s },
  pesan: { borderLeftWidth: 4, borderRadius: 14, padding: JARAK.m, paddingLeft: JARAK.m + 2 },
  lembar: { borderRadius: RADIUS.kartu, overflow: 'hidden' },
  lembarKepala: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: JARAK.m, paddingHorizontal: JARAK.l + 2, paddingVertical: JARAK.m + 2 },
  lembarKaki: { paddingHorizontal: JARAK.l, paddingVertical: JARAK.m, gap: JARAK.s },
  isian: { minHeight: 48, borderWidth: 1.5, borderRadius: RADIUS.kontrol, paddingHorizontal: JARAK.m + 2, fontSize: 16, fontFamily: HURUF.teks },
});
