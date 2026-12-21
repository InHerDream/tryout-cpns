import { Stack } from 'expo-router';
import { HURUF, useTema } from '@/lib/tema';

export default function TataLetakAdmin() {
  const { w } = useTema();
  return (
    <Stack screenOptions={{
      headerStyle: { backgroundColor: w.latar }, headerTintColor: w.tinta, headerShadowVisible: false, headerTransparent: false,
      headerTitleStyle: { fontFamily: HURUF.judulSedang, color: w.tinta }, contentStyle: { backgroundColor: w.latar }, headerBackTitle: 'Kembali',
    }}>
      <Stack.Screen name="index" options={{ title: 'Panel admin' }} />
      <Stack.Screen name="pembayaran" options={{ title: 'Konfirmasi pembayaran' }} />
      <Stack.Screen name="paket/index" options={{ title: 'Paket dan soal' }} />
      <Stack.Screen name="paket/[id]" options={{ title: 'Ubah paket' }} />
      <Stack.Screen name="pengaturan" options={{ title: 'Rekening transfer' }} />
    </Stack>
  );
}
