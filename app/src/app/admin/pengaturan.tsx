import { useState } from 'react';
import { Isian, Judul, Layar, Memuat, Pesan, Tombol } from '@/komponen/ui';
import { admin } from '@/lib/admin';
import { api, type Rekening } from '@/lib/api';
import { pesanGalat } from '@/lib/supabase';
import { useMuat } from '@/lib/useMuat';

export default function Pengaturan() {
  const { data, galat, memuat, ulangi } = useMuat(api.rekening);
  const [r, setR] = useState<Rekening>({ bank: '', nomor: '', atas_nama: '' });
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null);
  const [sibuk, setSibuk] = useState(false);
  // Isi formulir sekali setiap data dari server berubah.
  const [asal, setAsal] = useState<Rekening | null>(null);
  if (data && data !== asal) { setAsal(data); setR(data); }

  async function simpan() {
    if (!r.bank.trim() || !/^[0-9 -]{5,30}$/.test(r.nomor.trim()) || !r.atas_nama.trim()) {
      setPesan({ jenis: 'galat', teks: 'Isi nama bank, nomor rekening (angka), dan nama pemilik.' }); return;
    }
    setSibuk(true);
    try { await admin.simpanRekening({ bank: r.bank.trim(), nomor: r.nomor.trim(), atas_nama: r.atas_nama.trim() }); setPesan({ jenis: 'ok', teks: 'Rekening tersimpan.' }); }
    catch (e) { setPesan({ jenis: 'galat', teks: pesanGalat(e) }); } finally { setSibuk(false); }
  }

  if (memuat && !data) return <Layar><Memuat /></Layar>;
  return (
    <Layar>
      <Judul>Rekening transfer</Judul>
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {pesan && <Pesan jenis={pesan.jenis}>{pesan.teks}</Pesan>}
      <Isian label="Nama bank" value={r.bank} onChangeText={(bank) => setR({ ...r, bank })} placeholder="Nama bank" />
      <Isian label="Nomor rekening" value={r.nomor} onChangeText={(nomor) => setR({ ...r, nomor })} placeholder="Nomor rekening" keyboardType="number-pad" />
      <Isian label="Atas nama" value={r.atas_nama} onChangeText={(atas_nama) => setR({ ...r, atas_nama })} placeholder="Nama pemilik rekening" />
      <Tombol label="Simpan rekening" onPress={simpan} memuat={sibuk} />
    </Layar>
  );
}
