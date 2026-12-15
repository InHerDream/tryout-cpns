import type { Subtes } from '@siapasn/inti';

// Satu kartu materi singkat per hari. Isinya ringkasan umum materi SKD,
// bukan soal dari bank soal, dan berganti otomatis mengikuti tanggal.
export interface Tips { subtes: Subtes | 'Strategi'; judul: string; isi: string }

export const TIPS: Tips[] = [
  { subtes: 'TWK', judul: 'Empat konsensus kebangsaan', isi: 'Pancasila, UUD NRI 1945, NKRI, dan Bhinneka Tunggal Ika. Soal studi kasus sering meminta sikap yang menjaga keempatnya sekaligus.' },
  { subtes: 'TIU', judul: 'Deret: cek selisih bertingkat', isi: 'Kalau selisih antarsuku tidak tetap, hitung selisih dari selisihnya. Bila masih acak, coba pola selang-seling (suku ganjil dan genap terpisah).' },
  { subtes: 'TKP', judul: 'Pilih yang paling bertanggung jawab', isi: 'Jawaban skor 5 biasanya menyelesaikan masalah sendiri dulu dengan cara yang sesuai aturan, bukan langsung melapor atau menghindar.' },
  { subtes: 'Strategi', judul: 'Tidak ada nilai minus', isi: 'Jawaban kosong dan salah sama-sama bernilai 0. Sisakan dua menit terakhir untuk mengisi semua nomor yang belum terjawab.' },
  { subtes: 'TIU', judul: 'Silogisme: semua dan sebagian', isi: '"Semua A adalah B" dan "Sebagian B adalah C" tidak menghasilkan kesimpulan pasti tentang A dan C. Gambar diagram lingkaran bila ragu.' },
  { subtes: 'TWK', judul: 'Integritas di soal TWK', isi: 'Pada kasus gratifikasi atau konflik kepentingan, pilihan terbaik menolak dengan sopan dan mengikuti prosedur, bukan menerima lalu melapor.' },
  { subtes: 'TKP', judul: 'Pelayanan publik', isi: 'Utamakan kepentingan masyarakat yang dilayani, tetap ramah, dan beri solusi. Pilihan yang menunda atau melempar tanggung jawab biasanya skornya rendah.' },
  { subtes: 'TIU', judul: 'Perbandingan kuantitatif', isi: 'Sederhanakan kedua sisi ke bentuk yang sama sebelum membandingkan. Jangan menghitung penuh kalau selisihnya sudah terlihat.' },
  { subtes: 'Strategi', judul: 'Urutan mengerjakan', isi: 'Banyak peserta mulai dari TKP karena tidak perlu hitungan, lalu TWK, dan menyisakan waktu paling banyak untuk TIU.' },
  { subtes: 'TWK', judul: 'Bela negara', isi: 'Bela negara tidak hanya militer. Bekerja jujur, menjaga persatuan di media sosial, dan taat hukum juga bentuk bela negara.' },
  { subtes: 'TIU', judul: 'Soal cerita persen', isi: 'Diskon bertingkat dikalikan, bukan dijumlahkan. Diskon 20% lalu 10% sama dengan membayar 0,8 × 0,9 = 72% dari harga awal.' },
  { subtes: 'TKP', judul: 'Kerja sama tim', isi: 'Pilih respons yang tetap menyelesaikan tugas bersama dan menjaga hubungan baik, walaupun rekan kerja tidak sependapat.' },
  { subtes: 'TIU', judul: 'Figural: lihat satu unsur dulu', isi: 'Pisahkan perubahan bentuk, jumlah, warna, dan arah putar. Cari satu unsur yang polanya jelas, lalu coret opsi yang tidak cocok.' },
  { subtes: 'Strategi', judul: 'Tandai ragu-ragu', isi: 'Jangan terpaku pada satu soal lebih dari dua menit. Pilih jawaban sementara, tandai ragu, dan kembali lewat daftar nomor.' },
  { subtes: 'TWK', judul: 'Bahasa Indonesia di TWK', isi: 'Perhatikan ejaan baku, kalimat efektif, dan gagasan utama paragraf. Kalimat efektif tidak memakai kata yang maknanya berulang.' },
  { subtes: 'TKP', judul: 'Teknologi informasi', isi: 'Sikap terbaik mau belajar teknologi baru dan memakainya untuk mempercepat kerja, sambil tetap menjaga keamanan data.' },
];

export function tipsHariIni(kini = new Date()) {
  const hari = Math.floor(Date.UTC(kini.getFullYear(), kini.getMonth(), kini.getDate()) / 86400000);
  return TIPS[hari % TIPS.length];
}
