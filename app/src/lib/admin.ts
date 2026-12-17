import type { Paket, Pembelian, Rekening } from './api';
import { supabase } from './supabase';

export interface SoalAdmin {
  id: string; paket_id: string; kode: string; urutan: number; subtes: 'TWK' | 'TIU' | 'TKP'; aspek: string;
  teks: string; kunci: string | null; pembahasan: Record<string, unknown>; gambar: unknown;
  opsi: { huruf: string; teks: string; skor: number | null; jebakan: string | null; alasan: string | null }[];
}

export interface StokHarian { tanggal: string; paket_id: string; soal: number; lolos_cek: boolean; terbit: boolean }

const cek = <T,>(r: { data: unknown; error: unknown }) => { if (r.error) throw r.error; return r.data as T; };

export const admin = {
  ringkasan: async () => {
    const [m, p, h, a] = await Promise.all([
      supabase.from('pembelian').select('id', { count: 'exact', head: true }).eq('status', 'menunggu_konfirmasi'),
      supabase.from('paket').select('id', { count: 'exact', head: true }),
      supabase.rpc('stok_harian'),
      supabase.from('keanggotaan').select('user_id').gt('berakhir', new Date().toISOString()),
    ]);
    const stok = (h.data ?? []) as StokHarian[];
    const hariIni = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10); // tanggal WIB
    const siap = stok.filter((x) => x.tanggal >= hariIni && x.lolos_cek && x.soal === 50);
    return {
      menunggu: m.count ?? 0, paket: p.count ?? 0,
      harian: { siap: siap.length, terakhir: siap.at(-1)?.tanggal ?? null, belumCek: stok.filter((x) => x.tanggal >= hariIni && !x.lolos_cek).length },
      memberAktif: new Set((a.data ?? []).map((x) => x.user_id as string)).size,
    };
  },
  pembelian: async (status: string) => cek<(Pembelian & { paket: { judul: string } | null })[]>(
    await supabase.from('pembelian').select('*, paket(judul)').eq('status', status).order('dibuat', { ascending: false }).limit(100)),
  urlBukti: async (path: string) => {
    const { data, error } = await supabase.storage.from('bukti-transfer').createSignedUrl(path, 600);
    if (error) throw error;
    return data.signedUrl;
  },
  konfirmasi: async (id: string, setuju: boolean, catatan?: string) =>
    cek<Pembelian>(await supabase.rpc('konfirmasi_pembelian', { p_pembelian: id, p_setuju: setuju, p_catatan: catatan ?? null })),
  semuaPaket: async () => cek<Paket[]>(await supabase.from('paket').select('*').order('urutan')),
  paket: async (id: string) => cek<Paket>(await supabase.from('paket').select('*').eq('id', id).single()),
  simpanPaket: async (p: Partial<Paket> & { id: string }, baru = false) =>
    cek<Paket>(baru ? await supabase.from('paket').insert(p).select().single() : await supabase.from('paket').update({ ...p, diubah: new Date().toISOString() }).eq('id', p.id).select().single()),
  soal: async (paket: string) => cek<SoalAdmin[]>(
    await supabase.from('soal').select('id,paket_id,kode,urutan,subtes,aspek,teks,kunci,pembahasan,gambar,opsi(huruf,teks,skor,jebakan,alasan)').eq('paket_id', paket).order('urutan')),
  simpanSoal: async (s: SoalAdmin) => {
    cek(await supabase.from('soal').update({ teks: s.teks, aspek: s.aspek, kunci: s.subtes === 'TKP' ? null : s.kunci, pembahasan: s.pembahasan }).eq('id', s.id));
    for (const o of s.opsi) {
      cek(await supabase.from('opsi').update({ teks: o.teks, skor: s.subtes === 'TKP' ? o.skor : null, alasan: o.alasan }).eq('soal_id', s.id).eq('huruf', o.huruf));
    }
  },
  impor: async (paket: string, soal: unknown) => cek<number>(await supabase.rpc('admin_impor_soal', { p_paket: paket, p_soal: soal })),
  simpanRekening: async (r: Rekening) => cek(await supabase.from('pengaturan').upsert({ kunci: 'rekening_transfer', nilai: r, diubah: new Date().toISOString() })),
};
