import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Isian, Judul, Kartu, Layar, Lencana, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { admin } from '@/lib/admin';
import { rupiah } from '@/lib/api';
import { pesanGalat } from '@/lib/supabase';
import { JARAK } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

export default function DaftarPaketAdmin() {
  const router = useRouter();
  const { data, galat, memuat, ulangi } = useMuat(admin.semuaPaket);
  const [id, setId] = useState('');
  const [judul, setJudul] = useState('');
  const [galatBaru, setGalatBaru] = useState('');
  const [sibuk, setSibuk] = useState(false);

  async function buat() {
    const kode = id.trim().toLowerCase();
    if (!/^[a-z0-9-]{3,40}$/.test(kode)) { setGalatBaru('Kode 3 sampai 40 karakter: huruf kecil, angka, atau tanda hubung.'); return; }
    if (judul.trim().length < 3) { setGalatBaru('Judul minimal 3 karakter.'); return; }
    setSibuk(true); setGalatBaru('');
    try {
      await admin.simpanPaket({ id: kode, judul: judul.trim(), terbit: false, urutan: (data?.length ?? 0) + 1 }, true);
      router.push({ pathname: '/admin/paket/[id]', params: { id: kode } });
    } catch (e) { setGalatBaru(pesanGalat(e)); } finally { setSibuk(false); }
  }

  return (
    <Layar>
      <Judul>Paket</Judul>
      {memuat && !data && <Memuat />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data?.map((p) => (
        <Kartu key={p.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: JARAK.s }}>
            <Teks tebal style={{ flex: 1 }}>{p.judul}</Teks>
            <Lencana teks={p.terbit ? 'Terbit' : 'Draf'} nada={p.terbit ? 'ok' : 'netral'} />
          </View>
          <Teks kecil redup>{p.id} · {rupiah(p.harga)} · {Math.round(p.durasi_detik / 60)} menit</Teks>
          <Tombol label="Ubah" jenis="kedua" onPress={() => router.push({ pathname: '/admin/paket/[id]', params: { id: p.id } })} />
        </Kartu>
      ))}
      <Kartu>
        <Judul tingkat={2}>Paket baru</Judul>
        <Isian label="Kode paket" value={id} onChangeText={setId} placeholder="paket-02" autoCapitalize="none" petunjuk="Dipakai di alamat, tidak bisa diubah." />
        <Isian label="Judul" value={judul} onChangeText={setJudul} placeholder="Tryout SKD Paket 02" />
        {galatBaru && <Pesan>{galatBaru}</Pesan>}
        <Tombol label="Buat paket (draf)" onPress={buat} memuat={sibuk} />
      </Kartu>
    </Layar>
  );
}
