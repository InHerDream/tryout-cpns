// Aspek TKP menurut kisi-kisi TKP SKD CPNS 2026. Nilai kolom `aspek` di tabel `soal` memakai nama di kiri
// (huruf kecil kecuali kata pertama dan singkatan); judul di layar memakai huruf kapital tiap kata.
export const ASPEK_TKP = [
  'Pelayanan publik',
  'Jejaring kerja',
  'Sosial budaya',
  'Adaptasi terhadap perkembangan TIK',
  'Profesionalisme',
  'Antiradikalisme',
];

export const JUDUL_ASPEK = {
  'Pelayanan publik': 'Pelayanan Publik',
  'Jejaring kerja': 'Jejaring Kerja',
  'Sosial budaya': 'Sosial Budaya',
  'Adaptasi terhadap perkembangan TIK': 'Adaptasi terhadap Perkembangan TIK',
  Profesionalisme: 'Profesionalisme',
  Antiradikalisme: 'Antiradikalisme',
};

// Judul aspek untuk ditampilkan di atas soal. Aspek yang tidak dikenal tampil apa adanya.
export function judulAspek(aspek) {
  if (!aspek) return '';
  const kunci = ASPEK_TKP.find((a) => a.toLowerCase() === String(aspek).trim().toLowerCase());
  return kunci ? JUDUL_ASPEK[kunci] : String(aspek).trim();
}
