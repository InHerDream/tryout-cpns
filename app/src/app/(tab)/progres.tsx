import { useRouter } from 'expo-router';
import { View, useWindowDimensions } from 'react-native';
import { SUBTES, type Subtes } from '@siapasn/inti';
import { DaftarRiwayat } from '@/komponen/DaftarRiwayat';
import { GrafikSubtes } from '@/komponen/GrafikSkor';
import { Ikon, type NamaIkon } from '@/komponen/Ikon';
import { Judul, Kartu, Layar, Memuat, Pesan, Teks, Tombol, UbinIkon } from '@/komponen/ui';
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
            <Statistik ikon="centang" angka={String(hasil.length)} label="tryout selesai" />
            <Statistik ikon="piala" angka={`${terbaik}%`} label="skor total terbaik" />
            <Statistik ikon="bintang" angka={String(lolos)} label="lolos ketiga subtes" />
          </View>
          {lemah && (
            <Kartu nada="emas" style={{ flexDirection: 'row', gap: JARAK.m, alignItems: 'flex-start' }}>
              <UbinIkon nada="lembut"><Ikon nama="target" warna={w.emasTua} ukuran={22} /></UbinIkon>
              <View style={{ flex: 1, gap: 2 }}>
                <Teks tebal>Fokus berikutnya: {lemah}</Teks>
                <Teks redup>Di tryout terakhirmu, selisih {lemah} terhadap ambang batas paling tipis. Buka pembahasannya dan latih subtes ini lebih dulu.</Teks>
              </View>
            </Kartu>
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
          <View style={{ gap: JARAK.m }}><DaftarRiwayat data={data} /></View>
        </>
      )}
    </Layar>
  );
}

function Statistik({ angka, label, ikon }: { angka: string; label: string; ikon: NamaIkon }) {
  const { w } = useTema();
  return (
    <Kartu style={{ flexGrow: 1, flexBasis: 96, gap: JARAK.s, padding: JARAK.m + 2 }}>
      <UbinIkon ukuran={36}><Ikon nama={ikon} warna={w.emasTua} ukuran={19} /></UbinIkon>
      <View>
        <Judul style={{ fontSize: 26, lineHeight: 32 }}>{angka}</Judul>
        <Teks kecil redup>{label}</Teks>
      </View>
    </Kartu>
  );
}
