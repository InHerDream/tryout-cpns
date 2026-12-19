// Versi web: pembelian di toko aplikasi tidak ada di web. Versi iOS dan Android ada di toko.native.ts.
export type HasilBeli = 'lunas' | 'tertunda' | 'batal';

export const nyalakanToko = (): (() => void) => () => {};
export const hargaToko = async (_produk: string): Promise<string | null> => null;
export const beliDiToko = async (_paket: string, _produk: string, _userId: string): Promise<HasilBeli> => {
  throw new Error('Pembelian di toko aplikasi hanya ada di aplikasi iOS dan Android.');
};
export const pulihkanPembelian = async (): Promise<number> => 0;
