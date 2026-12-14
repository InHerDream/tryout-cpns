import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { pesanGalat } from './supabase';

// Memuat data setiap kali layar tampil, dengan status memuat dan galat.
export function useMuat<T>(muat: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [galat, setGalat] = useState('');
  const [memuat, setMemuat] = useState(true);
  const jalankan = useCallback(async () => {
    setMemuat(true); setGalat('');
    try { setData(await muat()); } catch (e) { setGalat(pesanGalat(e)); } finally { setMemuat(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useFocusEffect(useCallback(() => { jalankan(); }, [jalankan]));
  return { data, galat, memuat, ulangi: jalankan, setData };
}
