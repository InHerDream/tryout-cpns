import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { pesanGalat } from './supabase';

const BATAS_TUNGGU_MS = 20000;

// Permintaan yang tidak pernah dijawab berubah menjadi galat yang bisa diulang, bukan memuat selamanya.
function denganBatasWaktu<T>(janji: Promise<T>): Promise<T> {
  return new Promise<T>((selesai, gagal) => {
    const t = setTimeout(() => gagal(new Error('Server tidak menjawab. Periksa internet Anda lalu coba lagi.')), BATAS_TUNGGU_MS);
    janji.then((v) => { clearTimeout(t); selesai(v); }, (e) => { clearTimeout(t); gagal(e); });
  });
}

// Memuat data saat layar dibuka, lalu memuat ulang setiap kali layar kembali tampil.
export function useMuat<T>(muat: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [galat, setGalat] = useState('');
  const [memuat, setMemuat] = useState(true);
  const muatTerbaru = useRef(muat);
  useEffect(() => { muatTerbaru.current = muat; });
  const nomor = useRef(0);
  // Dimuat ulang hanya bila nilai deps berubah, bukan setiap kali fungsi muat dibuat ulang.
  const kunci = JSON.stringify(deps);
  const jalankan = useCallback(async () => {
    const ini = ++nomor.current;
    jumlahPanggil.current += 1;
    setMemuat(true); setGalat('');
    try {
      const hasil = await denganBatasWaktu(muatTerbaru.current());
      if (ini === nomor.current) setData(hasil);
    } catch (e) {
      if (ini === nomor.current) setGalat(pesanGalat(e));
    } finally {
      if (ini === nomor.current) setMemuat(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);
  // Muat pertama tidak bergantung pada event fokus, yang di Android bisa terlewat saat layar dipasang.
  useEffect(() => { void Promise.resolve().then(jalankan); }, [jalankan]);
  // Penjaga terakhir: apa pun yang terjadi, layar tidak boleh memuat lebih dari batas waktu.
  const jumlahPanggil = useRef(0);
  useEffect(() => {
    if (!memuat) return;
    const t = setTimeout(() => {
      setGalat(`Server tidak menjawab. Periksa internet Anda lalu coba lagi. (kode M${jumlahPanggil.current})`);
      setMemuat(false);
    }, BATAS_TUNGGU_MS + 2000);
    return () => clearTimeout(t);
  }, [memuat]);
  const pernahFokus = useRef(false);
  useFocusEffect(useCallback(() => {
    if (pernahFokus.current) void jalankan();
    pernahFokus.current = true;
  }, [jalankan]));
  return { data, galat, memuat, ulangi: jalankan, setData };
}
