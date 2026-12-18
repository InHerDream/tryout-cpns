export type Subtes = 'TWK' | 'TIU' | 'TKP';
export type Huruf = 'A' | 'B' | 'C' | 'D' | 'E';

export interface Opsi {
  huruf: Huruf;
  teks: string;
  gambar?: Record<string, unknown> | null;
  skor?: number;
  jebakan?: string;
  alasan?: string;
}

export interface Soal {
  id: string;
  subtes: Subtes;
  aspek: string;
  subaspek?: string;
  dilema?: string;
  teks: string;
  deskripsi?: string | null;
  gambar?: GambarSoal | null;
  targetDetik?: number;
  kunci?: Huruf;
  opsi: Opsi[];
  pembahasan?: any;
}

export type GambarSoal =
  | { jenis: 'matriks'; sel: (Record<string, unknown> | null)[] }
  | { jenis: 'serial' | 'analogi'; urutan: { label?: string; sel?: Record<string, unknown> | null; pemisah?: string }[] };

export interface HasilSubtes { skor: number; maks: number; ambang: number; lolos: boolean; kurang: number }
export interface ButirSalah { id: string; subtes: Subtes; dipilih: Huruf | null; kunci?: Huruf; skorDidapat?: number; terbaik?: Huruf }
export type Hasil = Record<Subtes, HasilSubtes> & {
  salah: ButirSalah[]; total: number; maksTotal: number; lolosSemua: boolean;
};

export const AMBANG_RESMI: Record<Subtes, [number, number]>;
export const SUBTES: Subtes[];
export function skorSoal(q: Soal, dipilih: string | null | undefined): number;
export function hitungSkor(soal: Soal[], jawaban: Record<string, string>): Hasil;

export type Kategori = 'konsep' | 'ketelitian' | 'waktu' | 'pengecoh';
export interface Diagnosis {
  kategori: Record<Kategori, number>;
  butir: { id: string; subtes: Subtes; aspek: string; dipilih: Huruf | null; detik: number; kategori: Kategori; pola: string; penyimpangan: string }[];
  polaTeratas: { kode: string; jumlah: number; label: string }[];
  ringkasan: string;
}
export const LABEL_POLA: Record<string, string>;
export const LABEL_KATEGORI: Record<Kategori, string>;
export function diagnosis(soal: Soal[], jawaban: Record<string, string>, waktu: Record<string, number>): Diagnosis;
export interface HariLatihan { hari: number; fokus: string; catatan: string; blok: { menit: number; kegiatan: string }[] }
export function rencanaLatihan(diag: Diagnosis, hasil: Hasil, menitPerHari: number | string): HariLatihan[];

export interface Warna { tinta?: string; latar?: string }
export function aturWarna(w?: Warna): void;
export function gambarSel(jenis: string, c: Record<string, unknown>, label?: string, warna?: Warna): string;
export function kotakTanya(warna?: Warna): string;
export type BagianGambar = { jenis: 'sel'; label: string; svg: string } | { jenis: 'pemisah'; teks: string };
export function bagianSoal(g: GambarSoal, warna?: Warna): BagianGambar[];

export const ASPEK_TKP: string[];
export const JUDUL_ASPEK: Record<string, string>;
export function judulAspek(aspek: string | null | undefined): string;
