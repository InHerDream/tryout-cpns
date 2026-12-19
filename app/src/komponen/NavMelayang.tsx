import { useEffect, useState, type ComponentProps } from 'react';
import { AccessibilityInfo, Animated, Image, Platform, Pressable, Text, View, type ViewStyle } from 'react-native';
import type { Tabs } from 'expo-router';
import { Ikon, type NamaIkon } from '@/komponen/Ikon';
import { bayangan, gradasi } from '@/komponen/ui';
import { LOGO, MEREK } from '@/lib/merek';
import { SKD_MULAI_WIB, sisaWaktu } from '@/lib/target';
import { HURUF, RADIUS, useTema } from '@/lib/tema';

type PropsBilah = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export const IKON_TAB: Record<string, NamaIkon> = { index: 'beranda', paket: 'paket', progres: 'progres', akun: 'akun' };
/** Tinggi bilah bawah yang melayang, tanpa jarak aman perangkat. */
export const TINGGI_BILAH = 64;
export const JARAK_BILAH = 12;

const kursor = Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null;

// Gerak geser penanda tab; langsung lompat bila pengguna memilih kurangi gerakan.
function useKurangiGerak() {
  const [kurangi, setKurangi] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setKurangi).catch(() => {});
    const l = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setKurangi);
    return () => l?.remove();
  }, []);
  return kurangi;
}

function useTekanTab({ state, descriptors, emitter, navigateToTab }: PropsBilah) {
  return state.routes.map((route, i) => {
    const fokus = i === state.index;
    const opsi = descriptors[route.key].options;
    const tekan = () => {
      const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!fokus && !e.defaultPrevented) navigateToTab(route.key);
    };
    return { route, fokus, judul: String(opsi.title ?? route.name), ikon: IKON_TAB[route.name] ?? 'beranda', tekan };
  });
}

/** Bilah tab bawah berbentuk pil yang melayang di atas isi (HP dan tablet sempit). */
export function BilahBawah(props: PropsBilah) {
  const { w, gelap } = useTema();
  const kurangi = useKurangiGerak();
  const tab = useTekanTab(props);
  const [lebar, setLebar] = useState(0);
  const [posisi] = useState(() => new Animated.Value(props.state.index));
  useEffect(() => {
    if (kurangi) posisi.setValue(props.state.index);
    else Animated.spring(posisi, { toValue: props.state.index, useNativeDriver: Platform.OS !== 'web', speed: 18, bounciness: 6 }).start();
  }, [props.state.index, kurangi, posisi]);
  const satu = lebar / Math.max(1, tab.length);
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: props.insets.bottom + JARAK_BILAH, alignItems: 'center', paddingHorizontal: 14 }}>
      <View
        role="tablist"
        onLayout={(e) => setLebar(e.nativeEvent.layout.width - 12)}
        style={[{
          width: '100%', maxWidth: 520, height: TINGGI_BILAH, borderRadius: RADIUS.pil, backgroundColor: w.kaca,
          flexDirection: 'row', padding: 6,
        }, bayangan(`0px 0px 0px 1px ${w.cincin}, ${w.bayangan2}`),
        Platform.OS === 'web' && ({ backdropFilter: 'blur(14px) saturate(1.4)', WebkitBackdropFilter: 'blur(14px) saturate(1.4)' } as ViewStyle)]}
      >
        {lebar > 0 && (
          <Animated.View pointerEvents="none" style={[{
            position: 'absolute', top: 6, bottom: 6, left: 6, width: satu, borderRadius: RADIUS.pil,
            transform: [{ translateX: posisi.interpolate({ inputRange: [0, Math.max(1, tab.length - 1)], outputRange: [0, satu * Math.max(1, tab.length - 1)] }) }],
          }, gradasi('#efc06a', '#dca244'), bayangan('0px 8px 18px -10px rgba(176,122,36,0.9)')]} />
        )}
        {tab.map((t) => (
          <Pressable
            key={t.route.key}
            role="tab"
            accessibilityRole="tab"
            accessibilityLabel={t.judul}
            accessibilityState={{ selected: t.fokus }}
            aria-selected={t.fokus}
            onPress={t.tekan}
            style={({ pressed }) => [{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: RADIUS.pil }, pressed && { opacity: 0.7 }, kursor]}
          >
            <Ikon nama={t.ikon} warna={t.fokus ? w.diEmas : w.redup} ukuran={22} />
            <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 11.5, color: t.fokus ? w.diEmas : (gelap ? w.redup : w.redup) }}>{t.judul}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Menu samping navy yang melayang di layar lebar (laptop, desktop, tablet mendatar). */
export function MenuSamping(props: PropsBilah) {
  const { w } = useTema();
  const tab = useTekanTab(props);
  const hari = sisaWaktu(SKD_MULAI_WIB).hari;
  return (
    <View style={{ width: 256, padding: 16, paddingRight: 0, backgroundColor: w.latar }}>
      <View style={[{ flex: 1, borderRadius: RADIUS.besar, paddingVertical: 22, paddingHorizontal: 14, gap: 26 }, gradasi(w.navy, '#0f2238'), bayangan(w.bayangan2)]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6 }}>
          <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
            <Image source={LOGO} style={{ width: 34, height: 34 }} accessibilityElementsHidden importantForAccessibility="no" alt="" />
          </View>
          <Text style={{ fontFamily: HURUF.judul, fontSize: 20, color: '#ffffff' }}>{MEREK.nama}</Text>
        </View>
        <View role="tablist" style={{ gap: 6 }}>
          {tab.map((t) => (
            <Pressable
              key={t.route.key}
              role="tab"
              accessibilityRole="tab"
              accessibilityLabel={t.judul}
              accessibilityState={{ selected: t.fokus }}
              aria-selected={t.fokus}
              onPress={t.tekan}
              style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
                { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 14, borderRadius: 14 },
                t.fokus && [gradasi('#efc06a', '#dca244'), bayangan('0px 10px 20px -10px rgba(0,0,0,0.55)')],
                !t.fokus && hovered && { backgroundColor: 'rgba(255,255,255,0.08)' },
                pressed && { opacity: 0.8 },
                kursor,
              ]}
            >
              <Ikon nama={t.ikon} warna={t.fokus ? w.diEmas : '#dbe4ee'} ukuran={22} />
              <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 15.5, color: t.fokus ? w.diEmas : '#dbe4ee' }}>{t.judul}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ marginTop: 'auto', borderRadius: 18, padding: 14, gap: 4, backgroundColor: 'rgba(255,255,255,0.08)' }}>
          <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 12.5, color: '#b8c6d6' }}>Menuju SKD CPNS 2026</Text>
          <Text style={{ fontFamily: HURUF.judul, fontSize: 26, lineHeight: 30, color: '#ffffff' }}>
            {hari} <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 14, color: '#f0c06b' }}>hari lagi</Text>
          </Text>
          <Text style={{ fontFamily: HURUF.teks, fontSize: 12.5, lineHeight: 17, color: '#b8c6d6' }}>Mulai Selasa, 2 Februari 2027</Text>
        </View>
      </View>
    </View>
  );
}
