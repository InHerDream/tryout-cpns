import { HankenGrotesk_400Regular, HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk';
import { Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Layar, Memuat, Pesan } from '@/komponen/ui';
import { PenyediaSesi, useSesi } from '@/lib/sesi';
import { SUPABASE_SIAP } from '@/lib/supabase';
import { nyalakanToko } from '@/lib/toko';
import { HURUF, useTema } from '@/lib/tema';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Navigasi() {
  const { w, gelap } = useTema();
  const { sesi, profil, memuat } = useSesi();
  const adaSesi = Boolean(sesi);
  // Toko aplikasi didengarkan selama pengguna masuk, agar pembayaran yang selesai belakangan tetap tercatat.
  useEffect(() => (adaSesi ? nyalakanToko() : undefined), [adaSesi]);
  if (!SUPABASE_SIAP) {
    return (
      <Layar>
        <Pesan>Aplikasi belum terhubung ke server. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di app/.env (lihat PANDUAN-SETUP.md).</Pesan>
      </Layar>
    );
  }
  if (memuat) return <Layar><Memuat /></Layar>;
  const masuk = Boolean(sesi);
  return (
    <>
      <StatusBar style={gelap ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: w.latar },
          headerTintColor: w.tinta,
          headerTransparent: false,
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: HURUF.judulSedang, color: w.tinta },
          contentStyle: { backgroundColor: w.latar },
          headerBackTitle: 'Kembali',
        }}
      >
        <Stack.Screen name="formasi" options={{ title: 'Cari formasi' }} />
        <Stack.Protected guard={!masuk}>
          <Stack.Screen name="masuk" options={{ headerShown: false, title: 'Masuk' }} />
          <Stack.Screen name="daftar" options={{ headerShown: false, title: 'Daftar' }} />
        </Stack.Protected>
        <Stack.Protected guard={masuk}>
          <Stack.Screen name="(tab)" options={{ headerShown: false, title: 'Beranda' }} />
          <Stack.Screen name="paket/[id]" options={{ title: 'Paket' }} />
          <Stack.Screen name="beli/[id]" options={{ title: 'Beli paket' }} />
          <Stack.Screen name="ujian/[pid]" options={{ title: 'Tryout', headerBackVisible: false, headerLeft: () => null, gestureEnabled: false }} />
          <Stack.Screen name="hasil/[pid]" options={{ title: 'Hasil tryout' }} />
          <Stack.Screen name="riwayat" options={{ title: 'Riwayat' }} />
          <Stack.Protected guard={profil?.peran === 'admin'}>
            <Stack.Screen name="admin" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function TataLetakAkar() {
  const [hurufSiap, hurufGagal] = useFonts({ Nunito_700Bold, Nunito_800ExtraBold, HankenGrotesk_400Regular, HankenGrotesk_600SemiBold });
  const siap = hurufSiap || hurufGagal;
  useEffect(() => { if (siap) SplashScreen.hideAsync().catch(() => {}); }, [siap]);
  if (!siap) return null;
  return (
    <SafeAreaProvider>
      <PenyediaSesi><Navigasi /></PenyediaSesi>
    </SafeAreaProvider>
  );
}
