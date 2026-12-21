import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

// Masuk atau daftar dengan akun Google lewat Supabase Auth (alur PKCE).
// Di web halaman dialihkan ke Google lalu kembali ke /app dengan ?code=..., yang ditukar
// menjadi sesi oleh tukarKodeDariUrl(). Di Android dan iOS login dibuka di browser sistem
// dan kembali ke aplikasi lewat skema pastiasn://.
export async function masukGoogle(): Promise<void> {
  if (Platform.OS === 'web') {
    const kembali = `${window.location.origin}/app/`;
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: kembali } });
    if (error) throw error;
    return;
  }
  const kembali = Linking.createURL('masuk-google');
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google', options: { redirectTo: kembali, skipBrowserRedirect: true },
  });
  if (error) throw error;
  const hasil = await WebBrowser.openAuthSessionAsync(data.url, kembali);
  if (hasil.type !== 'success') return; // dibatalkan peserta
  const url = new URL(hasil.url);
  const galat = pesanGalatOAuth(url);
  if (galat) throw new Error(galat);
  const kode = url.searchParams.get('code');
  if (!kode) throw new Error('Login Google tidak selesai. Coba lagi.');
  const { error: e2 } = await supabase.auth.exchangeCodeForSession(kode);
  if (e2) throw e2;
}

// Dipanggil sekali saat aplikasi web dibuka: menukar ?code= dari Google menjadi sesi, lalu membersihkan URL.
export async function tukarKodeDariUrl(): Promise<string | null> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const url = new URL(window.location.href);
  const kode = url.searchParams.get('code');
  const galat = pesanGalatOAuth(url);
  if (!kode && !galat) return null;
  url.searchParams.delete('code'); url.searchParams.delete('error'); url.searchParams.delete('error_code'); url.searchParams.delete('error_description');
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  if (galat) return galat;
  const { error } = await supabase.auth.exchangeCodeForSession(kode!);
  return error ? error.message : null;
}

// Pesan galat dari alamat kembali login Google, untuk web dan Android/iOS.
// Google/Supabase kadang hanya mengirim ?error=... tanpa error_description (mis. saat login dibatalkan).
function pesanGalatOAuth(url: URL): string | null {
  const kodeGalat = url.searchParams.get('error');
  return url.searchParams.get('error_description')
    || (kodeGalat === 'access_denied' ? 'Login Google dibatalkan. Coba lagi bila ingin masuk.' : null)
    || (kodeGalat ? `Login Google gagal (${kodeGalat}). Coba lagi.` : null);
}
