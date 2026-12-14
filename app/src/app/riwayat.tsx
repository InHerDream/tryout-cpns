import { Link } from 'expo-router';
import { Platform, Pressable, View, type ViewStyle } from 'react-native';
import { Judul, Kartu, Layar, Lencana, Memuat, Pesan, Teks } from '@/komponen/ui';
import { api } from '@/lib/api';
import { JARAK } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

export default function Riwayat() {
  const { data, galat, memuat, ulangi } = useMuat(api.riwayat);
  return (
    <Layar>
      <Judul>Riwayat tryout</Judul>
      {memuat && !data && <Memuat />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data?.length === 0 && <Pesan jenis="info">Belum ada tryout yang dikerjakan. Mulai dari paket gratis di beranda.</Pesan>}
      {data?.map((r) => {
        const berjalan = r.status === 'berjalan' && new Date(r.batas) > new Date();
        const tujuan = berjalan ? { pathname: '/ujian/[pid]' as const, params: { pid: r.id } } : { pathname: '/hasil/[pid]' as const, params: { pid: r.id } };
        return (
          <Link key={r.id} href={tujuan} asChild>
            <Pressable accessibilityRole="link" style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : undefined}>
              <Kartu>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: JARAK.s }}>
                  <Teks tebal style={{ flex: 1 }}>{r.paket?.judul ?? r.paket_id}</Teks>
                  {berjalan ? <Lencana teks="Sedang berjalan" nada="emas" />
                    : r.hasil ? <Lencana teks={r.hasil.lolosSemua ? 'Lolos' : 'Belum lolos'} nada={r.hasil.lolosSemua ? 'ok' : 'buruk'} />
                    : <Lencana teks="Waktu habis" />}
                </View>
                <Teks kecil redup>{new Date(r.mulai).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</Teks>
                {r.hasil && <Teks>Skor {r.hasil.total}/{r.hasil.maksTotal} · TWK {r.hasil.TWK.skor} · TIU {r.hasil.TIU.skor} · TKP {r.hasil.TKP.skor}</Teks>}
                {!berjalan && !r.hasil && <Teks redup>Buka untuk menilai percobaan ini.</Teks>}
              </Kartu>
            </Pressable>
          </Link>
        );
      })}
    </Layar>
  );
}
