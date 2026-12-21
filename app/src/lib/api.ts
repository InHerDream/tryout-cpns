import type { Hasil, Soal } from '@siapasn/inti';
import { supabase } from './supabase';

export interface Paket {
  id: string; judul: string; deskripsi: string; catatan: string; durasi_detik: number;
  harga: number; terbit: boolean; urutan: number;
  /** ID produk non-consumable di App Store Connect dan Google Play Console. Kosong = tidak dijual di aplikasi. */
  produk_toko: string | null;
  /** Untuk bundel dan Intensif: ID paket yang ikut terbuka saat dibeli. Kosong = paket biasa. */
  isi: string[];
  /** reguler, bundel, intensif (bundel + masa member), atau harian (paket HOTS harian member Intensif). */
  jenis: 'reguler' | 'bundel' | 'intensif' | 'harian';
  /** false = tidak bisa dibeli lagi, tetapi tetap terbuka bagi pemiliknya. */
  dijual: boolean;
  masa_bulan: number | null;
  /** Khusus paket harian: tanggal terbit (YYYY-MM-DD, WIB). */
  tanggal_terbit: string | null;
}
/** Bundel atau Intensif: berisi paket lain dan tidak dikerjakan langsung. */
export const adalahBundel = (p: Pick<Paket, 'isi'>) => (p.isi?.length ?? 0) > 0;
/** Paket soal yang dikerjakan langsung dan dijual satuan (bukan bundel, Intensif, atau paket harian). */
export const adalahReguler = (p: Pick<Paket, 'jenis' | 'isi'>) => (p.jenis ?? 'reguler') === 'reguler' && !adalahBundel(p);
/** Harga yang berlaku untuk pengguna yang sedang masuk, dihitung di server. */
export interface HargaSaya { harga: number; normal: number; syarat: string | null; produk_toko: string | null }
export interface Keanggotaan { id: string; paket_id: string; mulai: string; berakhir: string }
/** Masa member Intensif yang masih berjalan (gabungan beberapa pembelian), atau null. */
export function masaAktif(daftar: Keanggotaan[], kini = new Date()) {
  const aktif = daftar.filter((k) => new Date(k.berakhir) > kini);
  if (!aktif.length) return null;
  const berakhir = new Date(Math.max(...aktif.map((k) => new Date(k.berakhir).getTime())));
  return { berakhir, sisaHari: Math.ceil((berakhir.getTime() - kini.getTime()) / 86400000) };
}
/** Selisih harga bundel dibanding membeli isinya satu per satu. */
export function hematBundel(b: Paket, semua: Paket[]) {
  const satuan = b.isi.reduce((n, id) => n + (semua.find((p) => p.id === id)?.harga ?? 0), 0);
  return Math.max(0, satuan - b.harga);
}
export interface Percobaan {
  id: string; paket_id: string; status: 'berjalan' | 'selesai'; mulai: string; batas: string;
  selesai: string | null; jawaban: Record<string, string>; ragu: Record<string, boolean>;
  waktu: Record<string, number>; hasil: Hasil | null;
}
export interface Pembelian {
  id: string; user_id: string; paket_id: string; jumlah: number; metode: 'doku' | 'midtrans' | 'transfer' | 'appstore' | 'playstore';
  status: 'menunggu' | 'menunggu_konfirmasi' | 'lunas' | 'ditolak' | 'kedaluwarsa' | 'gagal';
  order_id: string; bukti_path: string | null; catatan_admin: string | null; dibuat: string; diubah: string;
}
export interface IsiPercobaan {
  percobaan: Pick<Percobaan, 'id' | 'paket_id' | 'status' | 'mulai' | 'batas' | 'jawaban' | 'ragu' | 'waktu'> & { sekarang: string };
  paket: Pick<Paket, 'id' | 'judul' | 'catatan' | 'durasi_detik'>;
  soal: Soal[];
}
export interface HasilPromo {
  status: 'berhasil' | 'tidak_valid' | 'sudah_dipakai' | 'kedaluwarsa' | 'sudah_punya' | 'terlalu_banyak';
  pesan: string; paket_id?: string;
}
export interface Rekening { bank: string; nomor: string; atas_nama: string }

export const NAMA_METODE: Record<Pembelian['metode'], string> = {
  doku: 'DOKU', midtrans: 'Bayar online', transfer: 'Transfer manual', appstore: 'App Store', playstore: 'Google Play',
};

// Memanggil Edge Function dan mengubah respons galat menjadi pesan dari server.
async function fungsi<T>(nama: string, body: unknown, cadangan: string): Promise<T> {
  const { data, error } = await supabase.functions.invoke(nama, { body: body as Record<string, unknown> });
  if (error) {
    let isi: { pesan?: string } | null = null;
    try { isi = await (error as { context?: Response }).context?.clone().json(); } catch { /* bukan JSON */ }
    throw new Error(isi?.pesan ?? cadangan);
  }
  return data as T;
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw error;
  return data as T;
}

export interface Formasi {
  id: number; tahun: number; jenis_pengadaan: string; jenis_formasi: string; instansi: string;
  unit_kerja: string | null; lokasi: string | null; jabatan: string; jenjang: string[]; jurusan: string[];
  kuota: number; butuh_str: boolean; sumber: string | null; total: number;
}
export interface RingkasanFormasi {
  formasi: number; kuota: number; instansi: { nama: string; kuota: number }[];
  jenjang: Record<string, number>; jenis: string[]; diperbarui: string | null;
}
export interface SaringFormasi { q: string; instansi: string | null; jenjang: string | null; jenis: string | null; urut: 'kuota' | 'jabatan' }

export const api = {
  cariFormasi: (f: SaringFormasi, tahun: number, mulai = 0, batas = 24) => rpc<Formasi[]>('cari_formasi', {
    q: f.q, p_tahun: tahun, p_instansi: f.instansi, p_jenjang: f.jenjang, p_jenis: f.jenis, p_urut: f.urut, p_batas: batas, p_mulai: mulai,
  }),
  ringkasanFormasi: (tahun: number) => rpc<RingkasanFormasi>('ringkasan_formasi', { p_tahun: tahun }),

  daftarPaket: async () => {
    const { data, error } = await supabase.from('paket').select('*').eq('terbit', true).order('urutan');
    if (error) throw error;
    return data as Paket[];
  },
  paket: async (id: string) => {
    const { data, error } = await supabase.from('paket').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data as Paket | null;
  },
  hargaSaya: () => rpc<Record<string, HargaSaya>>('harga_saya'),
  keanggotaanSaya: async () => {
    const { data, error } = await supabase.from('keanggotaan').select('id,paket_id,mulai,berakhir').order('berakhir', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Keanggotaan[];
  },
  aksesSaya: async () => {
    const { data, error } = await supabase.from('akses_paket').select('paket_id');
    if (error) throw error;
    return new Set((data ?? []).map((a) => a.paket_id as string));
  },
  riwayat: async () => {
    const { data, error } = await supabase.from('percobaan')
      .select('id,paket_id,status,mulai,batas,selesai,hasil,paket(judul)').order('mulai', { ascending: false }).limit(50);
    if (error) throw error;
    return data as unknown as (Percobaan & { paket: { judul: string } | null })[];
  },
  percobaan: async (id: string) => {
    const { data, error } = await supabase.from('percobaan').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data as Percobaan | null;
  },
  mulai: (paket: string) => rpc<string>('mulai_percobaan', { p_paket: paket }),
  isi: (pid: string) => rpc<IsiPercobaan>('soal_percobaan', { p_percobaan: pid }),
  simpan: (pid: string, kode: string, huruf: string | null, ragu: boolean, detik: number) =>
    rpc<void>('simpan_jawaban', { p_percobaan: pid, p_kode: kode, p_huruf: huruf, p_ragu: ragu, p_detik: Math.round(detik) }),
  selesaikan: (pid: string) => rpc<Hasil>('selesaikan_percobaan', { p_percobaan: pid }),
  pembahasan: (pid: string) => rpc<Soal[]>('pembahasan_percobaan', { p_percobaan: pid }),

  pembelianSaya: async (paket?: string) => {
    let q = supabase.from('pembelian').select('*').order('dibuat', { ascending: false });
    if (paket) q = q.eq('paket_id', paket);
    const { data, error } = await q;
    if (error) throw error;
    return data as Pembelian[];
  },
  buatPembelian: (paket: string, metode: 'transfer' | 'midtrans') =>
    rpc<Pembelian>('buat_pembelian', { p_paket: paket, p_metode: metode }),
  kirimBukti: (id: string, path: string) => rpc<Pembelian>('kirim_bukti_transfer', { p_pembelian: id, p_path: path }),
  statusDoku: () => fungsi<{ enabled: boolean }>('doku-buat', { action: 'status' }, 'Pembayaran online belum tersedia.'),
  bayarDoku: (paket: string) => fungsi<{ order_id: string; redirect_url: string }>(
    'doku-buat', { paket_id: paket }, 'DOKU belum tersedia. Gunakan transfer manual.'),
  bayarMidtrans: (paket: string) => fungsi<{ order_id: string; token: string; redirect_url: string }>(
    'midtrans-buat', { paket_id: paket }, 'Pembayaran online sedang tidak tersedia. Gunakan transfer manual.'),
  verifikasiToko: (body: { platform: 'ios' | 'android'; paket_id: string; produk?: string; transaksi?: string; token?: string }) =>
    fungsi<{ hasil?: 'lunas' | 'sudah-tercatat'; alasan?: string; pesan?: string }>(
      'iap-verifikasi', body, 'Pembelian belum bisa diverifikasi. Coba Pulihkan pembelian beberapa saat lagi.'),
  rekening: async () => {
    const { data, error } = await supabase.from('pengaturan').select('nilai').eq('kunci', 'rekening_transfer').maybeSingle();
    if (error) throw error;
    return (data?.nilai ?? null) as Rekening | null;
  },
  /** Tukar kode promo sekali pakai. Kegagalan biasa (kode salah, sudah dipakai) datang sebagai status, bukan galat. */
  tukarKodePromo: (kode: string) => rpc<HasilPromo>('tukar_kode_promo', { p_kode: kode }),
  hapusAkun: () => rpc<void>('hapus_akun_saya'),
};

export const rupiah = (n: number) => (n === 0 ? 'Gratis' : `Rp${n.toLocaleString('id-ID')}`);
export const STATUS_BELI: Record<Pembelian['status'], string> = {
  menunggu: 'Menunggu pembayaran',
  menunggu_konfirmasi: 'Menunggu konfirmasi admin',
  lunas: 'Lunas',
  ditolak: 'Ditolak',
  kedaluwarsa: 'Kedaluwarsa',
  gagal: 'Gagal',
};
