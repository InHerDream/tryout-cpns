import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { GridPaket, KartuPaket, gayaSel } from '@/komponen/KartuPaket';
import { Judul, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { adalahBundel, api, hematBundel } from '@/lib/api';
import { JARAK } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

type Saring = 'semua' | 'dimiliki' | 'belum';
const SARING: { k: Saring; label: string }[] = [
  { k: 'semua', label: 'Semua' }, { k: 'dimiliki', label: 'Bisa dikerjakan' }, { k: 'belum', label: 'Belum dibeli' },
];

export default function DaftarPaket() {
  const { width } = useWindowDimensions();
  const lebar = width >= 700;
  const [saring, setSaring] = useState<Saring>('semua');
  const { data, galat, memuat, ulangi } = useMuat(async () => {
    const [paket, akses] = await Promise.all([api.daftarPaket(), api.aksesSaya()]);
    return { paket, akses };
  });
  const punya = (id: string, harga: number) => harga === 0 || !!data?.akses.has(id);
  const satuan = (data?.paket ?? []).filter((p) => !adalahBundel(p))
    .filter((p) => saring === 'semua' || (saring === 'dimiliki') === punya(p.id, p.harga));
  const bundel = (data?.paket ?? []).filter(adalahBundel);

  return (
    <Layar>
      <View style={{ gap: JARAK.xs }}>
        <Judul>Paket tryout</Judul>
        <Teks redup>Setiap paket lengkap berisi 110 soal dalam 100 menit, dengan pembahasan dan diagnosis.</Teks>
      </View>
      {memuat && !data && <Memuat teks="Memuat daftar paket…" />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}

      {bundel.length > 0 && saring !== 'dimiliki' && (
        <View style={{ gap: JARAK.s }}>
          <Judul tingkat={2}>Hemat dengan bundel</Judul>
          <Teks redup>Lima paket sekaligus dengan harga lebih murah. Semua paket di dalamnya langsung terbuka.</Teks>
          <GridPaket lebar={lebar}>
            {bundel.map((p) => (
              <KartuPaket key={p.id} p={p} style={gayaSel(lebar)} hemat={hematBundel(p, data!.paket)}
                dimiliki={data!.akses.has(p.id) || p.isi.every((i) => data!.akses.has(i))} />
            ))}
          </GridPaket>
        </View>
      )}

      {data && (
        <View style={{ gap: JARAK.s }}>
          <Judul tingkat={2}>Paket satuan</Judul>
          <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }} accessibilityRole="radiogroup" accessibilityLabel="Saring paket">
            {SARING.map((s) => (
              <Tombol key={s.k} label={s.label} jenis="kedua" tekan={saring === s.k} onPress={() => setSaring(s.k)}
                style={{ minHeight: 40, paddingHorizontal: JARAK.m }} />
            ))}
          </View>
          {satuan.length === 0 && <Pesan jenis="info">{saring === 'belum' ? 'Semua paket sudah kamu miliki.' : 'Belum ada paket di sini.'}</Pesan>}
          <GridPaket lebar={lebar}>
            {satuan.map((p) => <KartuPaket key={p.id} p={p} style={gayaSel(lebar)} dimiliki={punya(p.id, p.harga)} />)}
          </GridPaket>
        </View>
      )}
    </Layar>
  );
}
