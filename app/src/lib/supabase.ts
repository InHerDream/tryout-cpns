import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const extra = (Constants.expoConfig?.extra ?? {}) as { supabaseUrl?: string; supabaseAnonKey?: string };
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? extra.supabaseUrl ?? '';
const KUNCI = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? extra.supabaseAnonKey ?? '';
export const SUPABASE_SIAP = Boolean(SUPABASE_URL && KUNCI);

// Setiap permintaan ke server dibatasi 20 detik agar jaringan yang macet tidak membuat layar memuat selamanya.
const fetchBerbatas: typeof fetch = (input, init) => {
  const kendali = new AbortController();
  const t = setTimeout(() => kendali.abort(), 20000);
  init?.signal?.addEventListener?.('abort', () => kendali.abort());
  return fetch(input, { ...init, signal: kendali.signal }).finally(() => clearTimeout(t));
};

export const supabase = createClient(SUPABASE_URL || 'http://belum-diatur.invalid', KUNCI || 'belum-diatur', {
  global: { fetch: fetchBerbatas },
  auth: {
    storage: Platform.OS === 'web' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // PKCE dipakai login Google: kode dari URL ditukar sesi di lib/google.ts.
    flowType: 'pkce',
  },
});

// Pesan galat yang ramah. Pesan dari fungsi database sudah berbahasa Indonesia.
export function pesanGalat(e: unknown): string {
  const m = (e as { message?: string })?.message ?? '';
  if (/Failed to fetch|Network request failed|fetch failed|Aborted|AbortError/i.test(m)) return 'Tidak ada koneksi ke server. Periksa internet Anda lalu coba lagi.';
  if (/JWT|session/i.test(m)) return 'Sesi Anda berakhir. Silakan masuk kembali.';
  if (/Token has expired or is invalid/i.test(m)) return 'Kode salah atau sudah kedaluwarsa. Minta kode baru.';
  if (/provider is not enabled|Unsupported provider/i.test(m)) return 'Masuk dengan Google belum aktif. Untuk sementara, masuk atau daftar dengan email.';
  if (/rate limit|too many/i.test(m)) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  if (/Error sending .*email/i.test(m)) return 'Email kode masuk gagal terkirim dari server kami. Coba lagi beberapa menit lagi, atau masuk dengan password jika sudah membuatnya.';
  return m || 'Terjadi kesalahan. Coba lagi.';
}
