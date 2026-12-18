import { Platform } from 'react-native';
import type { Paket } from './api';

// Cara membeli paket per platform, mengikuti aturan toko:
// - iOS: In-App Purchase (wajib Apple untuk konten digital).
// - Android: Google Play Billing (wajib Google; di Indonesia sudah menerima QRIS, GoPay, DANA, OVO, ShopeePay, pulsa, kartu).
// - Web: DOKU Checkout atau transfer manual.
// Pembelian dari platform mana pun membuka paket di semua platform untuk akun yang sama.
export type CaraBeli = 'web' | 'toko' | 'tidak-tersedia';

export function caraBeli(p: Pick<Paket, 'produk_toko'>): CaraBeli {
  if (Platform.OS === 'web') return 'web';
  return p.produk_toko ? 'toko' : 'tidak-tersedia';
}
