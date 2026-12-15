import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

// Tanggal SKD pilihan peserta, disimpan di perangkat saja (tidak dikirim ke server).
const KUNCI = 'pasti-asn:tanggal-skd';

/** Mengubah "17-08-2027" atau "17/08/2027" menjadi tanggal; null bila tidak valid. */
export function bacaTanggal(teks: string): Date | null {
  const m = teks.trim().match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (!m) return null;
  const [h, b, t] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(t, b - 1, h);
  return d.getFullYear() === t && d.getMonth() === b - 1 && d.getDate() === h ? d : null;
}

export function sisaHari(tanggal: Date, kini = new Date()) {
  const awal = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate());
  return Math.round((tanggal.getTime() - awal.getTime()) / 86400000);
}

export function useTanggalSkd() {
  const [tanggal, setTanggal] = useState<Date | null>(null);
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KUNCI)
      .then((v) => { if (v) { const d = new Date(v); if (!Number.isNaN(d.getTime())) setTanggal(d); } })
      .catch(() => {})
      .finally(() => setSiap(true));
  }, []);
  const simpan = useCallback(async (d: Date | null) => {
    setTanggal(d);
    try { if (d) await AsyncStorage.setItem(KUNCI, d.toISOString()); else await AsyncStorage.removeItem(KUNCI); } catch { /* tetap dipakai di sesi ini */ }
  }, []);
  return { tanggal, siap, simpan };
}
