import { Link } from 'expo-router';
import { Platform, Pressable, View, type ViewStyle } from 'react-native';
import { Ikon } from '@/komponen/Ikon';
import { Kartu, Lencana, Teks, UbinIkon } from '@/komponen/ui';
import type { Percobaan } from '@/lib/api';
import { JARAK, useTema } from '@/lib/tema';

export type BarisRiwayat = Percobaan & { paket: { judul: string } | null };

export function DaftarRiwayat({ data }: { data: BarisRiwayat[] }) {
  const { w } = useTema();
  return (
    <>
      {data.map((r) => {
        const berjalan = r.status === 'berjalan' && new Date(r.batas) > new Date();
        const tujuan = berjalan ? { pathname: '/ujian/[pid]' as const, params: { pid: r.id } } : { pathname: '/hasil/[pid]' as const, params: { pid: r.id } };
        return (
          <Link key={r.id} href={tujuan} asChild>
            <Pressable accessibilityRole="link" style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : undefined}>
              <Kartu style={{ flexDirection: 'row', gap: JARAK.m, alignItems: 'flex-start' }}>
                <UbinIkon nada={berjalan ? 'emas' : r.hasil?.lolosSemua ? 'ok' : r.hasil ? 'buruk' : 'lembut'}>
                  <Ikon nama={berjalan ? 'jam' : r.hasil ? 'dok' : 'jam'} warna={berjalan ? w.emasTua : r.hasil?.lolosSemua ? w.ok : r.hasil ? w.buruk : w.redup} ukuran={20} />
                </UbinIkon>
                <View style={{ flex: 1, gap: JARAK.xs }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: JARAK.s }}>
                  <Teks tebal style={{ flex: 1 }}>{r.paket?.judul ?? r.paket_id}</Teks>
                  {berjalan ? <Lencana teks="Sedang berjalan" nada="emas" />
                    : r.hasil ? <Lencana teks={r.hasil.lolosSemua ? 'Lolos' : 'Belum lolos'} nada={r.hasil.lolosSemua ? 'ok' : 'buruk'} />
                    : <Lencana teks="Waktu habis" />}
                </View>
                <Teks kecil redup>{new Date(r.mulai).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</Teks>
                {r.hasil && <Teks>Skor {r.hasil.total}/{r.hasil.maksTotal} · TWK {r.hasil.TWK.skor} · TIU {r.hasil.TIU.skor} · TKP {r.hasil.TKP.skor}</Teks>}
                {!berjalan && !r.hasil && <Teks redup>Buka untuk menilai percobaan ini.</Teks>}
                </View>
              </Kartu>
            </Pressable>
          </Link>
        );
      })}
    </>
  );
}
