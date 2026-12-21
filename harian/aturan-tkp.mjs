// Aturan penulisan soal TKP dari pemilik (18 Desember 2026), berdasarkan kisi-kisi TKP SKD CPNS 2026.
// Berlaku untuk paket harian Intensif mulai paket #2. Paket baru mengambil RUMUS_TKP dari sini.
// Lihat juga harian/README.md bagian "Aturan TKP".

export const PRINSIP_TKP = [
  'TKP bukan mencari jawaban yang paling baik secara umum. Peserta biasanya kehilangan poin karena tidak bisa membedakan opsi bernilai 5 dan opsi bernilai 4.',
  'Skor 5 ditentukan oleh aspek soal. Pilih opsi yang paling dekat dengan aspek itu, bukan opsi "pahlawan" yang menyelesaikan semua hal.',
  'Contoh: datang terlambat ke rapat lalu ada warga bertanya soal pendaftaran. Bila aspeknya Pelayanan Publik, skor 5 adalah mengantar atau menunjukkan warga ke pendaftaran. Bila aspeknya Profesionalisme (integritas), skor 5 adalah meminta rekan mengarahkan warga, lalu datang ke rapat tepat waktu.',
  'Jawaban skor 5 hampir selalu sejalan dengan nilai dasar ASN BerAKHLAK: Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif.',
];

// Nama aspek sama dengan nilai kolom `aspek` di tabel soal (lihat ASPEK_TKP di lib.mjs).
export const ATURAN_TKP = {
  'Pelayanan publik': {
    skor5: 'Paling solutif: langsung membantu warga tanpa melempar tanggung jawab, tetap sesuai prosedur.',
    skor4: 'Benar, tetapi hanya mengarahkan atau menyuruh warga ke bagian lain.',
    kunci: 'Ramah, cepat tanggap, tanpa pamrih.',
  },
  Profesionalisme: {
    skor5: 'Mengutamakan integritas: menyelesaikan tugas utama lebih dulu, baru urusan pribadi atau eksternal.',
    skor4: 'Bertanggung jawab, tetapi kurang proaktif atau menunda hal penting.',
    kunci: 'Hindari opsi yang mengorbankan tugas atau kejujuran demi kepentingan pribadi.',
  },
  'Jejaring kerja': {
    skor5: 'Aktif berkolaborasi, terbuka pada masukan lintas divisi, mencari solusi bersama.',
    skor4: 'Mau bekerja sama, tetapi menunggu diminta atau berjalan sendiri.',
    kunci: 'Membantu rekan bukan berarti mengambil alih tugasnya.',
  },
  'Sosial budaya': {
    skor5: 'Toleransi aktif (bukan sekadar membiarkan) dan cepat beradaptasi di lingkungan baru.',
    skor4: 'Menghargai perbedaan, tetapi pasif atau lambat menyesuaikan diri.',
    kunci: 'Menghargai keberagaman agar suasana tetap harmonis.',
  },
  'Adaptasi terhadap perkembangan TIK': {
    skor5: 'Mendukung digitalisasi dan mau mempelajari sistem baru demi efisiensi kerja, sambil menjaga keamanan data.',
    skor4: 'Mau memakai, tetapi menunggu dilatih atau sekadar ikut-ikutan.',
    kunci: 'Belajar mandiri, efisiensi, dan keamanan data berjalan bersama.',
  },
  Antiradikalisme: {
    skor5: 'Tegas menolak intoleransi atau paham ekstrem, tetapi tetap edukatif dan sesuai prosedur.',
    skor4: 'Menolak, tetapi tanpa edukasi atau tanpa melapor sesuai prosedur.',
    kunci: 'Hindari opsi yang ikut menyebarkan, membiarkan, atau menanggapi dengan emosi.',
  },
};

// Teks "rumus" yang tampil di pembahasan TKP (pembahasan.rumus).
export const RUMUS_TKP = Object.fromEntries(
  Object.entries(ATURAN_TKP).map(([a, x]) => [a, `Skor 5: ${x.skor5} Skor 4 biasanya: ${x.skor4} Kunci: ${x.kunci}`]),
);
