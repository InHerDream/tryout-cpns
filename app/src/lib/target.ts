// Jadwal SKD CPNS 2026 (Surat Kepala BKN 7758/B-KS.04.01/SD/K/2026): 2 sampai 21 Februari 2027.
export const SKD_MULAI = new Date(2027, 1, 2);
export const SKD_SELESAI = new Date(2027, 1, 21);

/** Selisih hari kalender dari hari ini ke `tanggal` (0 = hari ini). */
export function sisaHari(tanggal: Date, kini = new Date()) {
  const awal = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate());
  return Math.round((tanggal.getTime() - awal.getTime()) / 86400000);
}
