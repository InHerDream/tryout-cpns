// Penilaian paket: TIU/TWK benar 5, salah/kosong 0. TKP skor opsi 1-5, kosong 0.
export const AMBANG_RESMI = { TWK: [65, 150], TIU: [80, 175], TKP: [166, 225] };
export const SUBTES = ['TWK', 'TIU', 'TKP'];

export function skorSoal(q, dipilih) {
  if (!dipilih) return 0;
  if (q.subtes === 'TKP') return q.opsi.find((o) => o.huruf === dipilih)?.skor ?? 0;
  return dipilih === q.kunci ? 5 : 0;
}

export function hitungSkor(soal, jawaban) {
  const hasil = { salah: [] };
  for (const s of SUBTES) {
    const daftar = soal.filter((q) => q.subtes === s);
    const maks = daftar.length * 5;
    const skor = daftar.reduce((n, q) => n + skorSoal(q, jawaban[q.id]), 0);
    const [ambangResmi, maksResmi] = AMBANG_RESMI[s];
    const ambang = Math.ceil((ambangResmi * maks) / maksResmi);
    hasil[s] = { skor, maks, ambang, lolos: skor >= ambang, kurang: Math.max(0, ambang - skor) };
  }
  for (const q of soal) {
    const dipilih = jawaban[q.id] ?? null;
    const nilai = skorSoal(q, dipilih);
    if (nilai === 5) continue;
    if (q.subtes === 'TKP') {
      hasil.salah.push({ id: q.id, subtes: 'TKP', dipilih, skorDidapat: nilai, terbaik: q.opsi.find((o) => o.skor === 5).huruf });
    } else {
      hasil.salah.push({ id: q.id, subtes: q.subtes, dipilih, kunci: q.kunci });
    }
  }
  hasil.total = SUBTES.reduce((n, s) => n + hasil[s].skor, 0);
  hasil.maksTotal = SUBTES.reduce((n, s) => n + hasil[s].maks, 0);
  hasil.lolosSemua = SUBTES.every((s) => hasil[s].lolos);
  return hasil;
}
