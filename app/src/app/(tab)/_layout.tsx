import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { JudulMerek } from '@/komponen/Kepala';
import { Ikon, type NamaIkon } from '@/komponen/Ikon';
import { HURUF, useTema } from '@/lib/tema';

const TAB: { nama: string; judul: string; ikon: NamaIkon }[] = [
  { nama: 'index', judul: 'Beranda', ikon: 'beranda' },
  { nama: 'paket', judul: 'Paket', ikon: 'paket' },
  { nama: 'progres', judul: 'Progres', ikon: 'progres' },
  { nama: 'akun', judul: 'Akun', ikon: 'akun' },
];

// Di web, Netlify menempelkan label "Powered by Netlify" di pojok kanan bawah halaman.
// Menu bawah diberi ruang kosong setinggi label itu supaya ikon dan tulisannya tidak tertutup.
const RUANG_LABEL_WEB = 64;

// Empat tab utama. Layar ujian, hasil, dan pembelian tetap di tumpukan luar agar tab tidak mengganggu.
export default function TataLetakTab() {
  const { w } = useTema();
  const tepi = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: w.latar },
        headerShadowVisible: false,
        headerTintColor: w.tinta,
        headerTitleStyle: { fontFamily: HURUF.judulSedang, color: w.tinta },
        tabBarActiveTintColor: w.tinta,
        tabBarInactiveTintColor: w.redup,
        tabBarLabelStyle: { fontFamily: HURUF.teksTebal, fontSize: 12 },
        tabBarStyle: {
          backgroundColor: w.lembar, borderTopColor: w.garis, borderTopWidth: 1,
          ...(Platform.OS === 'web'
            ? { height: 70 + RUANG_LABEL_WEB, paddingTop: 6, paddingBottom: 12 + RUANG_LABEL_WEB }
            : { height: 70 + tepi.bottom, paddingTop: 6, paddingBottom: Math.max(tepi.bottom, 10) }),
        },
        sceneStyle: { backgroundColor: w.latar },
      }}
    >
      {TAB.map((t) => (
        <Tabs.Screen
          key={t.nama}
          name={t.nama}
          options={{
            title: t.judul,
            headerTitle: () => <JudulMerek />,
            tabBarIcon: ({ focused }) => <Ikon nama={t.ikon} warna={focused ? w.tinta : w.redup} />,
            tabBarAccessibilityLabel: t.judul,
          }}
        />
      ))}
    </Tabs>
  );
}
