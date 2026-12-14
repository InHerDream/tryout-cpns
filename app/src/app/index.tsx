import { Link, useRouter } from 'expo-router';
import { Platform, Pressable, View, type ViewStyle } from 'react-native';
import { SUBTES } from '@siapasn/inti';
import { BatangAmbang, Judul, Kartu, Layar, Lembar, Lencana, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { adalahBundel, api, hematBundel, rupiah, type Paket } from '@/lib/api';
import { MEREK } from '@/lib/merek';
import { useSesi } from '@/lib/sesi';
import { JARAK } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

export default function Beranda() {
  const router = useRouter();
  const { profil } = useSesi();
  const { data, galat, memuat, ulangi } = useMuat(async () => {
    const [paket, akses, riwayat] = await Promise.all([api.daftarPaket(), api.aksesSaya(), api.riwayat()]);
    const berjalan = riwayat.find((r) => r.status === 'berjalan' && new Date(r.batas) > new Date());
    const terakhir = riwayat.find((r) => r.status === 'selesai' && r.hasil);
    return { paket, akses, berjalan, terakhir };
  });

  return (
    <Layar>
      <View style={{ gap: JARAK.xs }}>
        <Judul>Halo{profil?.nama ? `, ${profil.nama}` : ''}</Judul>
        <Teks redup>Pilih paket tryout. Setiap paket memakai ambang batas yang disesuaikan dari ketentuan SKD.</Teks>
      </View>

      <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
        <Tombol label="Riwayat" jenis="kedua" onPress={() => router.push('/riwayat')} />
        <Tombol label="Akun" jenis="kedua" onPress={() => router.push('/akun')} />
        {profil?.peran === 'admin' && <Tombol label="Panel admin" jenis="kedua" onPress={() => router.push('/admin')} />}
      </View>

      {data?.berjalan && (
        <Pesan jenis="info">
          {`Tryout ${data.berjalan.paket?.judul ?? ''} masih berjalan. Waktunya terus berkurang.`}
        </Pesan>
      )}
      {data?.berjalan && (
        <Tombol label="Lanjutkan tryout" onPress={() => router.push({ pathname: '/ujian/[pid]', params: { pid: data.berjalan!.id } })} />
      )}

      {data?.terakhir?.hasil && (() => {
        const t = data.terakhir; const h = t.hasil!;
        return (
          <Lembar
            judul="Skor terakhir"
            keterangan={t.paket?.judul ?? undefined}
            kaki={
              <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
                <Tombol label="Buka hasil dan pembahasan" jenis="kedua" onPress={() => router.push({ pathname: '/hasil/[pid]', params: { pid: t.id } })} style={{ flexGrow: 1 }} />
              </View>
            }
          >
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: JARAK.s, flexWrap: 'wrap' }}>
              <Judul style={{ fontSize: 40, lineHeight: 46 }}>{h.total}<Teks redup> / {h.maksTotal}</Teks></Judul>
              <Lencana teks={h.lolosSemua ? 'Lolos ambang batas' : 'Belum lolos'} nada={h.lolosSemua ? 'ok' : 'buruk'} />
            </View>
            {SUBTES.map((s) => <BatangAmbang key={s} ringkas label={s} {...h[s]} />)}
          </Lembar>
        );
      })()}

      <Judul tingkat={2}>Paket tryout</Judul>
      {memuat && !data && <Memuat teks="Memuat daftar paket…" />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data && data.paket.length === 0 && <Pesan jenis="info">Belum ada paket yang terbit. Paket baru akan muncul di sini.</Pesan>}
      {data?.paket.filter((p) => !adalahBundel(p)).map((p) => <KartuPaket key={p.id} p={p} dimiliki={p.harga === 0 || data.akses.has(p.id)} />)}
      {!!data && data.paket.some(adalahBundel) && (
        <>
          <Judul tingkat={2} style={{ marginTop: JARAK.m }}>Hemat dengan bundel</Judul>
          <Teks redup>Beli lima paket sekaligus dengan harga lebih murah. Semua paket di dalamnya langsung terbuka.</Teks>
          {data.paket.filter(adalahBundel).map((p) => (
            <KartuPaket key={p.id} p={p} dimiliki={data.akses.has(p.id) || p.isi.every((i) => data.akses.has(i))} hemat={hematBundel(p, data.paket)} />
          ))}
        </>
      )}
      <Teks kecil redup style={{ marginTop: JARAK.l }}>{MEREK.disclaimer}</Teks>
    </Layar>
  );
}

function KartuPaket({ p, dimiliki, hemat }: { p: Paket; dimiliki: boolean; hemat?: number }) {
  const bundel = adalahBundel(p);
  return (
    <Link href={{ pathname: '/paket/[id]', params: { id: p.id } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${p.judul}, ${dimiliki ? (p.harga === 0 ? 'gratis' : 'sudah dimiliki') : rupiah(p.harga)}`}
        style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }, Platform.OS === 'web' && ({ cursor: 'pointer' } as ViewStyle)]}
      >
        <Kartu aksen={p.harga === 0}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: JARAK.s, alignItems: 'flex-start' }}>
            <Judul tingkat={3} style={{ flex: 1 }}>{p.judul}</Judul>
            <Lencana teks={p.harga === 0 ? 'Gratis' : dimiliki ? 'Dimiliki' : rupiah(p.harga)} nada={p.harga === 0 ? 'emas' : dimiliki ? 'ok' : 'netral'} />
          </View>
          {!!p.deskripsi && <Teks redup>{p.deskripsi}</Teks>}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: JARAK.s }}>
            {bundel
              ? <Teks kecil redup>{p.isi.length} paket{hemat ? `, hemat ${rupiah(hemat)}` : ''}</Teks>
              : <Teks kecil redup>{Math.round(p.durasi_detik / 60)} menit · TWK, TIU, TKP</Teks>}
            <Teks kecil tebal>{dimiliki && !bundel ? 'Kerjakan' : 'Lihat paket'}</Teks>
          </View>
        </Kartu>
      </Pressable>
    </Link>
  );
}
