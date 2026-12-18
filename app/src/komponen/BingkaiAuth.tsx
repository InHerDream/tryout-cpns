import { type ReactNode, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Isian, Judul, Teks, Tombol } from '@/komponen/ui';
import { masukGoogle } from '@/lib/google';
import { LOGO, MEREK } from '@/lib/merek';
import { useSesi } from '@/lib/sesi';
import { pesanGalat } from '@/lib/supabase';
import { HURUF, JARAK, useTema } from '@/lib/tema';

const POIN = [
  'Tryout SKD 110 soal sesuai kisi-kisi 2026',
  'Skor per subtes dibandingkan dengan ambang batas',
  'Pembahasan tiap pilihan dan diagnosis kelemahan',
];

// Bingkai layar masuk dan daftar: panel merek di kiri pada layar lebar, form di kanan.
// Di HP panel merek diringkas menjadi logo dan nama di atas form.
export function BingkaiAuth({ judul, sub, children, lebarForm = 460 }: { judul: string; sub?: ReactNode; children: ReactNode; lebarForm?: number }) {
  const { w, gelap } = useTema();
  const { width } = useWindowDimensions();
  const lebar = width >= 900;
  const panel = gelap ? w.bidang : MEREK.warna.tinta;
  const diPanel = gelap ? w.tinta : MEREK.warna.latar;

  const form = (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: JARAK.xl, alignItems: 'center' }} keyboardShouldPersistTaps="handled">
      <View style={{ width: '100%', maxWidth: lebarForm, gap: JARAK.l }}>
        {!lebar && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.s, marginBottom: JARAK.s }}>
            <Image source={LOGO} style={{ width: 40, height: 40 }} accessibilityElementsHidden importantForAccessibility="no" alt="" />
            <Text style={{ fontFamily: HURUF.judul, fontSize: 20, color: w.tinta }}>{MEREK.nama}</Text>
          </View>
        )}
        <View style={{ gap: JARAK.xs }}>
          <Judul style={{ fontSize: 30, lineHeight: 36 }}>{judul}</Judul>
          {sub}
        </View>
        {children}
        <Teks kecil redup style={{ marginTop: JARAK.l }}>{MEREK.disclaimer}</Teks>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: w.latar }}>
      <View style={{ flex: 1, flexDirection: 'row', padding: lebar ? JARAK.l : 0, gap: lebar ? JARAK.l : 0 }}>
        {lebar && (
          <View style={{ flex: 1, maxWidth: 620, backgroundColor: panel, borderRadius: 16, overflow: 'hidden', padding: 48, justifyContent: 'center', gap: JARAK.xl }}>
            <View style={{ position: 'absolute', width: 360, height: 360, borderRadius: 180, backgroundColor: 'rgba(255,255,255,0.06)', top: -120, right: -100 }} />
            <View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(226,174,86,0.14)', bottom: -90, left: -70 }} />
            <View style={{ width: 76, height: 76, borderRadius: 16, backgroundColor: MEREK.warna.latar, alignItems: 'center', justifyContent: 'center' }}>
              <Image source={LOGO} style={{ width: 56, height: 56 }} accessibilityElementsHidden importantForAccessibility="no" alt="" />
            </View>
            <Text style={{ fontFamily: HURUF.judul, fontSize: 38, lineHeight: 46, color: diPanel }}>
              Setiap latihan membuatmu selangkah lebih <Text style={{ color: MEREK.warna.aksen }}>pasti</Text> menuju <Text style={{ color: MEREK.warna.aksen }}>ASN</Text>.
            </Text>
            <Text style={{ fontFamily: HURUF.teks, fontSize: 17, lineHeight: 26, color: diPanel, opacity: 0.85 }}>
              Tryout, pembahasan, dan rencana latihan dalam satu tempat.
            </Text>
            <View style={{ gap: JARAK.m }}>
              {POIN.map((p) => (
                <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.m }}>
                  <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: MEREK.warna.aksen, fontFamily: HURUF.judul, fontSize: 16 }}>✓</Text>
                  </View>
                  <Text style={{ flex: 1, fontFamily: HURUF.teksTebal, fontSize: 16, color: diPanel }}>{p}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>{form}</KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

/** Judul bagian form bergaris, seperti "DATA DIRI". */
export function JudulBagian({ teks }: { teks: string }) {
  const { w } = useTema();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.m, marginTop: JARAK.s }}>
      <Text role="heading" aria-level={2} style={{ fontFamily: HURUF.judul, fontSize: 13, letterSpacing: 1.2, color: w.tinta }}>{teks.toUpperCase()}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: w.garis }} />
    </View>
  );
}

/** Isian password dengan tombol Lihat/Sembunyikan. */
export function IsianSandi(p: Omit<React.ComponentProps<typeof Isian>, 'secureTextEntry' | 'kanan'>) {
  const [lihat, setLihat] = useState(false);
  return (
    <Isian {...p} secureTextEntry={!lihat} autoCapitalize="none"
      kanan={<Tombol label={lihat ? 'Sembunyikan' : 'Lihat'} jenis="teks" onPress={() => setLihat(!lihat)}
        aksesLabel={lihat ? 'Sembunyikan password' : 'Lihat password'} style={{ minHeight: 40, paddingHorizontal: 8 }} />} />
  );
}

// Tombol "Lanjutkan dengan Google" mengikuti panduan merek Google: latar putih, logo G berwarna.
export function TombolGoogle({ label = 'Lanjutkan dengan Google' }: { label?: string }) {
  const { w } = useTema();
  const { galatGoogle } = useSesi();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  async function tekan() {
    setSibuk(true); setGalat('');
    try { await masukGoogle(); } catch (e) { setGalat(pesanGalat(e)); }
    setSibuk(false);
  }
  const pesan = galat || galatGoogle;
  return (
    <View style={{ gap: JARAK.s }}>
      <Pressable onPress={tekan} disabled={sibuk} accessibilityRole="button" accessibilityLabel={label}
        style={({ pressed }) => ({
          minHeight: 48, borderRadius: 6, borderWidth: 1.5, borderColor: w.garis, backgroundColor: pressed ? '#f1f3f4' : '#ffffff',
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: JARAK.m, paddingHorizontal: JARAK.l, opacity: sibuk ? 0.7 : 1,
        })}>
        {sibuk ? <ActivityIndicator color="#1f1f1f" /> : (
          <Svg width={20} height={20} viewBox="0 0 48 48" accessibilityElementsHidden importantForAccessibility="no">
            <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </Svg>
        )}
        <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 16, color: '#1f1f1f' }}>{label}</Text>
      </Pressable>
      {!!pesan && <Teks kecil warna={w.buruk}>{pesan}</Teks>}
    </View>
  );
}

// Garis pemisah "atau" di antara login Google dan form email.
export function Atau() {
  const { w } = useTema();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.m }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ flex: 1, height: 1, backgroundColor: w.garis }} />
      <Text style={{ fontFamily: HURUF.teks, fontSize: 14, color: w.redup }}>atau dengan email</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: w.garis }} />
    </View>
  );
}
