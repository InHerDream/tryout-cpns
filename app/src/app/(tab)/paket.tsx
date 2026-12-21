import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { GridPaket, KartuPaket, gayaSel } from '@/komponen/KartuPaket';
import { Judul, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { adalahBundel, adalahReguler, api, hematBundel, masaAktif, type HargaSaya, type Keanggotaan } from '@/lib/api';
import { useSesi } from '@/lib/sesi';
import { JARAK } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

type Saring = 'semua' | 'dimiliki' | 'belum';
const SARING: { k: Saring; label: string }[] = [
  { k: 'semua', label: 'Semua' }, { k: 'dimiliki', label: 'Bisa dikerjakan' }, { k: 'belum', label: 'Belum dibeli' },
];
const tanggal = (t: string | Date) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

export default function DaftarPaket() {
  const { width } = useWindowDimensions();
  const lebar = width >= 700;
  const { sesi } = useSesi();
  const [saring, setSaring] = useState<Saring>('semua');
  const { data, galat, memuat, ulangi } = useMuat(async () => {
    const [paket, akses, harga, anggota] = await Promise.all([
      api.daftarPaket(), api.aksesSaya(), api.hargaSaya().catch(() => ({} as Record<string, HargaSaya>)),
      sesi ? api.keanggotaanSaya().catch(() => [] as Keanggotaan[]) : Promise.resolve([] as Keanggotaan[]),
    ]);
    return { paket, akses, harga, masa: masaAktif(anggota) };
  }, [sesi?.user.id]);
  const punya = (id: string, harga: number) => harga === 0 || !!data?.akses.has(id);
  const semua = data?.paket ?? [];
  const satuan = semua.filter(adalahReguler)
    .filter((p) => saring === 'semua' || (saring === 'dimiliki') === punya(p.id, p.harga));
  const intensif = semua.filter((p) => p.jenis === 'intensif' && p.dijual);
  // Bundel lama yang tidak dijual lagi hanya tampil bagi pemiliknya.
  const bundel = semua.filter((p) => adalahBundel(p) && p.jenis === 'bundel' && (p.dijual || data?.akses.has(p.id)));
  const harian = semua.filter((p) => p.jenis === 'harian' && data?.akses.has(p.id))
    .sort((a, b) => (b.tanggal_terbit ?? '').localeCompare(a.tanggal_terbit ?? ''));
  const harga = (id: string) => data?.harga[id]?.harga;

  return (
    <Layar>
      <View style={{ gap: JARAK.xs }}>
        <Judul>Paket tryout</Judul>
        <Teks redup>Setiap paket lengkap berisi 110 soal dalam 100 menit, dengan pembahasan dan diagnosis.</Teks>
      </View>
      {memuat && !data && <Memuat teks="Memuat daftar paket…" />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}

      {data?.masa && (
        <Pesan jenis="ok">Member Intensif aktif sampai {tanggal(data.masa.berakhir)} ({data.masa.sisaHari} hari lagi). Paket HOTS harian baru masuk setiap hari pukul 00.00 WIB.</Pesan>
      )}

      {harian.length > 0 && (
        <View style={{ gap: JARAK.s }}>
          <Judul tingkat={2}>Paket HOTS harian</Judul>
          <Teks redup>50 soal HOTS setiap paket. Semua paket di sini milikmu selamanya, sudah dikerjakan atau belum.</Teks>
          <GridPaket lebar={lebar}>
            {harian.map((p) => (
              <KartuPaket key={p.id} p={p} style={gayaSel(lebar)} dimiliki
                keterangan={`${p.tanggal_terbit ? tanggal(p.tanggal_terbit) + ' · ' : ''}${Math.round(p.durasi_detik / 60)} menit`} />
            ))}
          </GridPaket>
        </View>
      )}

      {intensif.length > 0 && saring !== 'dimiliki' && (
        <View style={{ gap: JARAK.s }}>
          <Judul tingkat={2}>Paling lengkap: Intensif</Judul>
          <Teks redup>Semua 15 paket langsung terbuka, ditambah 1 paket HOTS baru berisi 50 soal setiap hari selama masa member.</Teks>
          <GridPaket lebar={lebar}>
            {intensif.map((p) => (
              <KartuPaket key={p.id} p={p} style={gayaSel(lebar)} dimiliki={false} harga={harga(p.id)}
                keterangan={data?.masa ? 'Beli lagi untuk memperpanjang masa member' : `${p.isi.length} paket + paket harian ${p.masa_bulan ?? 3} bulan`} />
            ))}
          </GridPaket>
        </View>
      )}

      {bundel.length > 0 && saring !== 'dimiliki' && (
        <View style={{ gap: JARAK.s }}>
          <Judul tingkat={2}>Hemat dengan bundel</Judul>
          <Teks redup>Delapan paket sekaligus. Paket 8 ada di kedua bundel, jadi pemilik satu bundel membayar lebih murah untuk bundel lainnya.</Teks>
          <GridPaket lebar={lebar}>
            {bundel.map((p) => (
              <KartuPaket key={p.id} p={p} style={gayaSel(lebar)} hemat={hematBundel(p, data!.paket)} harga={harga(p.id)}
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
