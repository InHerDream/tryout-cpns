// Jadwal SKD CPNS 2026 (Surat Kepala BKN 7758/B-KS.04.01/SD/K/2026): 2 sampai 21 Februari 2027.
export const SKD_MULAI = new Date(2027, 1, 2);
export const SKD_SELESAI = new Date(2027, 1, 21);
/** Awal hari SKD pertama, pukul 00.00 WIB, sama untuk semua zona waktu. */
export const SKD_MULAI_WIB = Date.UTC(2027, 1, 1, 17, 0, 0);

/** Sisa waktu ke `target` (milidetik epoch) dalam hari, jam, menit, dan detik. */
export function sisaWaktu(target: number, kini = Date.now()) {
  const total = Math.max(0, Math.floor((target - kini) / 1000));
  return { total, hari: Math.floor(total / 86400), jam: Math.floor(total / 3600) % 24, menit: Math.floor(total / 60) % 60, detik: total % 60 };
}

/** Selisih hari kalender dari hari ini ke `tanggal` (0 = hari ini). */
export function sisaHari(tanggal: Date, kini = new Date()) {
  const awal = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate());
  return Math.round((tanggal.getTime() - awal.getTime()) / 86400000);
}
