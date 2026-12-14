import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Judul, Kartu, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { api, rupiah } from '@/lib/api';
import { bisaBeliDiSini } from '@/lib/kebijakan';
import { pesanGalat } from '@/lib/supabase';
import { JARAK } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

export default function DetailPaket() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const [galatMulai, setGalatMulai] = useState('');
  const { data, galat, memuat, ulangi } = useMuat(async () => {
    const [paket, akses, riwayat] = await Promise.all([api.paket(id), api.aksesSaya(), api.riwayat()]);
    return { paket, akses, berjalan: riwayat.find((r) => r.paket_id === id && r.status === 'berjalan' && new Date(r.batas) > new Date()) };
  }, [id]);

  async function mulai() {
    setSibuk(true); setGalatMulai('');
    try {
      const pid = await api.mulai(id);
      router.push({ pathname: '/ujian/[pid]', params: { pid } });
    } catch (e) { setGalatMulai(pesanGalat(e)); } finally { setSibuk(false); }
  }

  if (memuat && !data) return <Layar><Memuat /></Layar>;
  if (galat) return <Layar><Pesan ulangi={ulangi}>{galat}</Pesan></Layar>;
  const p = data?.paket;
  if (!p) return <Layar><Pesan jenis="info">Paket tidak ditemukan atau belum terbit.</Pesan></Layar>;
  const dimiliki = p.harga === 0 || data.akses.has(p.id);
  const bisaBeli = bisaBeliDiSini();

  return (
    <Layar>
      <Stack.Screen options={{ title: p.judul }} />
      <Judul>{p.judul}</Judul>
      {!!p.deskripsi && <Teks>{p.deskripsi}</Teks>}
      <Kartu>
        <Teks><Teks tebal>Waktu:</Teks> {Math.round(p.durasi_detik / 60)} menit, berjalan terus walau aplikasi ditutup.</Teks>
        <Teks><Teks tebal>Penilaian:</Teks> TWK dan TIU benar 5, salah atau kosong 0. TKP 1 sampai 5 per soal.</Teks>
        <Teks><Teks tebal>Setelah selesai:</Teks> skor per subtes dibandingkan ambang batas, lalu pembahasan dan diagnosis bisa dibuka.</Teks>
        <Teks kecil redup>{p.catatan}</Teks>
      </Kartu>
      {galatMulai && <Pesan>{galatMulai}</Pesan>}
      {dimiliki ? (
        <Tombol label={data.berjalan ? 'Lanjutkan tryout' : 'Mulai tryout'} onPress={mulai} memuat={sibuk} />
      ) : bisaBeli ? (
        <View style={{ gap: JARAK.s }}>
          <Teks>Paket ini berbayar: <Teks tebal>{rupiah(p.harga)}</Teks>, sekali bayar untuk akses selamanya.</Teks>
          <Tombol label={`Beli paket ${rupiah(p.harga)}`} onPress={() => router.push({ pathname: '/beli/[id]', params: { id: p.id } })} />
        </View>
      ) : (
        <Pesan jenis="info">Paket ini belum bisa dibeli di aplikasi. Paket yang sudah Anda miliki di akun ini akan terbuka otomatis.</Pesan>
      )}
    </Layar>
  );
}
