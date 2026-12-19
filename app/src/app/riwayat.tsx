import { DaftarRiwayat } from '@/komponen/DaftarRiwayat';
import { Judul, Layar, Memuat, Pesan } from '@/komponen/ui';
import { api } from '@/lib/api';
import { useMuat } from '@/lib/useMuat';

export default function Riwayat() {
  const { data, galat, memuat, ulangi } = useMuat(api.riwayat);
  return (
    <Layar>
      <Judul>Riwayat tryout</Judul>
      {memuat && !data && <Memuat />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data?.length === 0 && <Pesan jenis="info">Belum ada tryout yang dikerjakan. Mulai dari paket gratis di beranda.</Pesan>}
      {data && <DaftarRiwayat data={data} />}
    </Layar>
  );
}
