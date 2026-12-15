import { useRouter } from 'expo-router';
import { View, useWindowDimensions } from 'react-native';
import { SUBTES, type Subtes } from '@siapasn/inti';
import { DaftarRiwayat } from '@/komponen/DaftarRiwayat';
import { GrafikSubtes } from '@/komponen/GrafikSkor';
import { Judul, Kartu, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { api } from '@/lib/api';
import { JARAK, useTema } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

export default function Progres() {
  const router = useRouter();
  const { w } = useTema();
  const { width } = useWindowDimensions();
  const lebar = width >= 700;
  const { data, galat, memuat, ulangi } = useMuat(api.riwayat);
  // Grafik memakai 10 tryout selesai terakhir, urut dari yang paling lama.
  const selesai = (data ?? []).filter((r) => r.hasil).slice(0, 10).reverse();
  const hasil = selesai.map((r) => r.hasil!);
  const terbaik = hasil.reduce((m, h) => Math.max(m, Math.round((h.total / h.maksTotal) * 100)), 0);
  const lolos = hasil.filter((h) => h.lolosSemua).length;
  // Subtes terlemah: rata-rata jarak ke ambang (persen) paling kecil di tiga tryout terakhir.
  const akhir = hasil.slice(-3);
  const lemah = akhir.length
    ? SUBTES.map((s) => ({ s, jarak: akhir.reduce((n, h) => n + (h[s].skor - h[s].ambang) / h[s].maks, 0) / akhir.length }))
      .sort((a, b) => a.jarak - b.jarak)[0].s as Subtes
    : null;

  return (
    <Layar>
      <View style={{ gap: JARAK.xs }}>
        <Judul>Progres belajar</Judul>
        <Teks redup>Perkembangan skormu dari tryout ke tryout, dibandingkan dengan ambang batas.</Teks>
      </View>
      {memuat && !data && <Memuat />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data && hasil.length === 0 && (
        <Kartu aksen>
          <Judul tingkat={3}>Belum ada skor untuk digambar</Judul>
          <Teks redup>Selesaikan satu tryout, lalu grafik perkembanganmu muncul di sini.</Teks>
          <Tombol label="Pilih paket" onPress={() => router.push('/paket')} style={{ alignSelf: 'flex-start' }} />
        </Kartu>
      )}
      {hasil.length > 0 && (
        <>
          <View style={{ flexDirection: 'row', gap: JARAK.m, flexWrap: 'wrap' }}>
            <Statistik angka={String(hasil.length)} label="tryout selesai" />
            <Statistik angka={`${terbaik}%`} label="skor total terbaik" />
            <Statistik angka={String(lolos)} label="lolos ketiga subtes" />
          </View>
          {lemah && (
            <View style={{ borderLeftWidth: 4, borderColor: w.emas, paddingLeft: JARAK.m, gap: 2 }}>
              <Teks tebal>Fokus berikutnya: {lemah}</Teks>
              <Teks redup>Di tryout terakhirmu, selisih {lemah} terhadap ambang batas paling tipis. Buka pembahasannya dan latih subtes ini lebih dulu.</Teks>
            </View>
          )}
          <Kartu>
            <Judul tingkat={2}>Skor per subtes</Judul>
            <Teks kecil redup>Tinggi batang = persen dari skor maksimal paket. Garis putus-putus = ambang batas.</Teks>
            <View style={{ flexDirection: lebar ? 'row' : 'column', gap: lebar ? JARAK.xl : JARAK.l, marginTop: JARAK.s }}>
              {SUBTES.map((s) => <GrafikSubtes key={s} subtes={s} hasil={hasil} />)}
            </View>
          </Kartu>
        </>
      )}
      {!!data?.length && (
        <>
          <Judul tingkat={2} style={{ marginTop: JARAK.s }}>Riwayat tryout</Judul>
          <DaftarRiwayat data={data} />
        </>
      )}
    </Layar>
  );
}

function Statistik({ angka, label }: { angka: string; label: string }) {
  const { w } = useTema();
  return (
    <View style={{ flexGrow: 1, flexBasis: 90, borderWidth: 1, borderColor: w.garis, backgroundColor: w.lembar, borderRadius: 8, padding: JARAK.m, gap: 2 }}>
      <Judul style={{ fontSize: 28, lineHeight: 34 }}>{angka}</Judul>
      <Teks kecil redup>{label}</Teks>
    </View>
  );
}
