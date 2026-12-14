import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { pesanGalat } from './supabase';

// Memuat data setiap kali layar tampil, dengan status memuat dan galat.
export function useMuat<T>(muat: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [galat, setGalat] = useState('');
  const [memuat, setMemuat] = useState(true);
  const muatTerbaru = useRef(muat);
  useEffect(() => { muatTerbaru.current = muat; });
  // Dimuat ulang hanya bila nilai deps berubah, bukan setiap kali fungsi muat dibuat ulang.
  const kunci = JSON.stringify(deps);
  const jalankan = useCallback(async () => {
    setMemuat(true); setGalat('');
    try { setData(await muatTerbaru.current()); } catch (e) { setGalat(pesanGalat(e)); } finally { setMemuat(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);
  useFocusEffect(useCallback(() => { jalankan(); }, [jalankan]));
  return { data, galat, memuat, ulangi: jalankan, setData };
}
