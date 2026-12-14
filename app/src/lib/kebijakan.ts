import { Platform } from 'react-native';

// Platform tempat tombol beli tampil. Bawaan: hanya web, sesuai rekomendasi
// "bayar di web, aplikasi hanya membuka paket". Aturan toko: Apple mewajibkan
// In-App Purchase untuk konten digital, Google Play mewajibkan Play Billing kecuali
// aplikasi terdaftar di program alternative/user choice billing.
// Ubah daftar ini hanya setelah keputusan metode pembayaran final.
export const BELI_DI: string[] = ['web'];
export const bisaBeliDiSini = () => BELI_DI.includes(Platform.OS);
