// Pembelian di toko aplikasi: In-App Purchase (iOS) dan Google Play Billing (Android).
// Alur: toko memproses pembayaran -> aplikasi mengirim bukti transaksi ke Edge Function iap-verifikasi
// -> server mengecek langsung ke Apple/Google lalu membuka paket -> baru transaksi diselesaikan (finish).
// Transaksi yang belum terverifikasi tidak diselesaikan, sehingga toko mengirimnya lagi saat aplikasi dibuka.
import {
  ErrorCode, fetchProducts, finishTransaction, getAvailablePurchases, initConnection,
  purchaseErrorListener, purchaseUpdatedListener, requestPurchase, restorePurchases, type Purchase,
} from 'expo-iap';
import { Platform } from 'react-native';
import { api } from './api';
import { supabase } from './supabase';

export type HasilBeli = 'lunas' | 'tertunda' | 'batal';

let koneksi: Promise<boolean> | null = null;
const siapkan = () => (koneksi ??= initConnection().catch((e) => { koneksi = null; throw e; }));

// Pembelian yang sedang ditunggu layar paket, per ID produk.
const menunggu = new Map<string, { selesai: (h: HasilBeli) => void; gagal: (e: Error) => void }>();
const diproses = new Set<string>();

// Produk toko -> paket. Produk harga lanjutan (tabel harga_khusus) juga dikenali.
async function paketDariProduk(produk: string): Promise<{ paket: string; berulang: boolean }> {
  const { data, error } = await supabase.from('paket').select('id,jenis').eq('produk_toko', produk).maybeSingle();
  if (error) throw error;
  if (data) return { paket: data.id as string, berulang: data.jenis === 'intensif' };
  const k = await supabase.from('harga_khusus').select('paket_id').eq('produk_toko', produk).maybeSingle();
  if (k.error) throw k.error;
  if (!k.data) throw new Error('Produk ini tidak terhubung ke paket mana pun.');
  return { paket: k.data.paket_id as string, berulang: false };
}

async function proses(p: Purchase): Promise<HasilBeli> {
  if (p.purchaseState === 'pending') return 'tertunda';
  const { paket, berulang } = await paketDariProduk(p.productId);
  const r = await api.verifikasiToko(Platform.OS === 'ios'
    ? { platform: 'ios', paket_id: paket, produk: p.productId, transaksi: p.id }
    : { platform: 'android', paket_id: paket, produk: p.productId, token: p.purchaseToken ?? '' });
  if (r.alasan === 'tertunda') return 'tertunda';
  if (!r.hasil) throw new Error(r.pesan ?? 'Pembelian belum bisa diverifikasi.');
  // Intensif bisa dibeli lagi untuk memperpanjang masa member, jadi transaksinya dihabiskan (consumable).
  await finishTransaction({ purchase: p, isConsumable: berulang });
  return 'lunas';
}

async function prosesDariToko(p: Purchase) {
  const kunci = p.purchaseToken ?? p.id;
  if (diproses.has(kunci)) return;
  diproses.add(kunci);
  const tunggu = menunggu.get(p.productId);
  try {
    const h = await proses(p);
    tunggu?.selesai(h);
  } catch (e) {
    tunggu?.gagal(e instanceof Error ? e : new Error(String(e)));
  } finally {
    diproses.delete(kunci);
    if (tunggu) menunggu.delete(p.productId);
  }
}

// Dipanggil sekali setelah pengguna masuk. Menangkap juga pembayaran yang selesai belakangan
// (misalnya QRIS atau pembayaran tunai yang baru dibayar setelah aplikasi ditutup).
export function nyalakanToko(): () => void {
  siapkan().catch(() => {});
  const a = purchaseUpdatedListener((p) => { prosesDariToko(p); });
  const b = purchaseErrorListener((e) => {
    for (const [produk, t] of menunggu) {
      if (e.productId && e.productId !== produk) continue;
      if (e.code === ErrorCode.UserCancelled) t.selesai('batal');
      else t.gagal(new Error(e.message || 'Pembelian gagal.'));
      menunggu.delete(produk);
    }
  });
  return () => { a.remove(); b.remove(); };
}

export async function hargaToko(produk: string): Promise<string | null> {
  await siapkan();
  const daftar = await fetchProducts({ skus: [produk], type: 'in-app' });
  const p = (daftar ?? []).find((x) => x.id === produk);
  return p?.displayPrice ?? null;
}

export async function beliDiToko(_paket: string, produk: string, userId: string): Promise<HasilBeli> {
  await siapkan();
  const hasil = new Promise<HasilBeli>((selesai, gagal) => menunggu.set(produk, { selesai, gagal }));
  try {
    await requestPurchase({
      type: 'in-app',
      request: {
        // Mengikat transaksi ke akun, dicek ulang di server agar tidak bisa dipakai akun lain.
        apple: { sku: produk, appAccountToken: userId },
        google: { skus: [produk], obfuscatedAccountId: userId },
      },
    });
  } catch (e) {
    menunggu.delete(produk);
    const kode = (e as { code?: string }).code;
    if (kode === ErrorCode.UserCancelled) return 'batal';
    throw e instanceof Error ? e : new Error('Pembelian gagal.');
  }
  return hasil;
}

// Untuk tombol "Pulihkan pembelian": membuka lagi paket yang sudah dibeli di akun toko ini.
export async function pulihkanPembelian(): Promise<number> {
  await siapkan();
  if (Platform.OS === 'ios') await restorePurchases().catch(() => {});
  const daftar = await getAvailablePurchases();
  let terbuka = 0;
  let galat: unknown = null;
  for (const p of daftar) {
    try { if ((await proses(p)) === 'lunas') terbuka++; } catch (e) { galat ??= e; }
  }
  if (terbuka === 0 && galat) throw galat;
  return terbuka;
}
