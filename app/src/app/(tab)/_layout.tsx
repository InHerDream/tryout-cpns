import { Tabs, useRouter } from 'expo-router';
import { Platform, Pressable, useWindowDimensions, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { JudulMerek } from '@/komponen/Kepala';
import { BilahBawah, JARAK_BILAH, MenuSamping, TINGGI_BILAH } from '@/komponen/NavMelayang';
import { Avatar, RuangBawah } from '@/komponen/ui';
import { useSesi } from '@/lib/sesi';
import { HURUF, useTema } from '@/lib/tema';

const TAB: { nama: string; judul: string }[] = [
  { nama: 'index', judul: 'Beranda' },
  { nama: 'paket', judul: 'Paket' },
  { nama: 'progres', judul: 'Progres' },
  { nama: 'akun', judul: 'Akun' },
];

/** Lebar layar mulai memakai menu samping, bukan bilah bawah. */
const BATAS_LEBAR = 960;

// Empat tab utama dengan navigasi melayang: pil di bawah untuk HP, menu samping navy di layar lebar.
// Layar ujian, hasil, dan pembelian tetap di tumpukan luar agar tab tidak mengganggu.
export default function TataLetakTab() {
  const { w } = useTema();
  const router = useRouter();
  const { profil } = useSesi();
  const tepi = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const lebar = width >= BATAS_LEBAR;
  const ruang = lebar ? 0 : TINGGI_BILAH + JARAK_BILAH + tepi.bottom + 8;
  return (
    <RuangBawah.Provider value={ruang}>
      <Tabs
        tabBar={(p) => (lebar ? <MenuSamping {...p} /> : <BilahBawah {...p} />)}
        screenOptions={{
          tabBarPosition: lebar ? 'left' : 'bottom',
          headerShown: !lebar,
          headerStyle: { backgroundColor: w.latar },
          headerShadowVisible: false,
          headerTintColor: w.tinta,
          headerTitleAlign: 'left',
          headerTitleStyle: { fontFamily: HURUF.judulSedang, color: w.tinta },
          headerTitle: () => <JudulMerek />,
          headerRight: () => (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Buka akun"
              onPress={() => router.navigate('/akun')}
              style={[{ marginRight: 16 }, Platform.OS === 'web' && ({ cursor: 'pointer' } as ViewStyle)]}
            >
              <Avatar nama={profil?.nama} ukuran={36} />
            </Pressable>
          ),
          sceneStyle: { backgroundColor: w.latar },
        }}
      >
        {TAB.map((t) => (
          <Tabs.Screen key={t.nama} name={t.nama} options={{ title: t.judul, tabBarAccessibilityLabel: t.judul }} />
        ))}
      </Tabs>
    </RuangBawah.Provider>
  );
}
