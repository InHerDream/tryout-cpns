-- Keterangan kolom aspek agar pembuat soal (termasuk tugas terjadwal paket harian) memakai nama yang sama.
-- Tidak mengubah data. Aturan lengkap: harian/README.md bagian "Aturan TKP" dan harian/aturan-tkp.mjs.
comment on column public.soal.aspek is
  'Aspek soal. TKP (kisi-kisi SKD 2026) wajib salah satu dari: Pelayanan publik, Jejaring kerja, Sosial budaya, '
  'Adaptasi terhadap perkembangan TIK, Profesionalisme, Antiradikalisme. Aplikasi menampilkannya sebagai judul di atas soal TKP.';
