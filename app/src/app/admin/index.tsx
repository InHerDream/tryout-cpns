import { useRouter } from 'expo-router';
import { Judul, Kartu, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { admin } from '@/lib/admin';
import { useMuat } from '@/lib/useMuat';

export default function BerandaAdmin() {
  const router = useRouter();
  const { data, galat, memuat, ulangi } = useMuat(admin.ringkasan);
  return (
    <Layar>
      <Judul>Panel admin</Judul>
      {memuat && !data && <Memuat />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data && (
        <>
          <Kartu aksen={data.menunggu > 0}>
            <Judul tingkat={2}>Pembayaran</Judul>
            <Teks>{data.menunggu > 0 ? `${data.menunggu} bukti transfer menunggu diperiksa.` : 'Tidak ada bukti transfer yang menunggu.'}</Teks>
            <Tombol label="Periksa pembayaran" onPress={() => router.push('/admin/pembayaran')} />
          </Kartu>
          <Kartu>
            <Judul tingkat={2}>Paket dan soal</Judul>
            <Teks>{data.paket} paket. Ubah judul, harga, status terbit, dan isi soal.</Teks>
            <Tombol label="Kelola paket" jenis="kedua" onPress={() => router.push('/admin/paket')} />
          </Kartu>
          <Kartu>
            <Judul tingkat={2}>Rekening transfer</Judul>
            <Teks>Rekening tujuan yang ditampilkan ke peserta saat memilih transfer manual.</Teks>
            <Tombol label="Ubah rekening" jenis="kedua" onPress={() => router.push('/admin/pengaturan')} />
          </Kartu>
        </>
      )}
    </Layar>
  );
}
