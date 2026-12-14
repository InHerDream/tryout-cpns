import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Judul, Kartu, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { adalahBundel, api, hematBundel, rupiah } from '@/lib/api';
import { caraBeli } from '@/lib/kebijakan';
import { useSesi } from '@/lib/sesi';
import { pesanGalat } from '@/lib/supabase';
import { JARAK } from '@/lib/tema';
import { beliDiToko, hargaToko, pulihkanPembelian } from '@/lib/toko';
import { useMuat } from '@/lib/useMuat';

export default function DetailPaket() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const [galatMulai, setGalatMulai] = useState('');
  const { sesi } = useSesi();
  const [toko, setToko] = useState<{ produk: string; harga: string | null; galat: string } | null>(null);
  const [beli, setBeli] = useState<{ sibuk: '' | 'beli' | 'pulihkan'; pesan: string; jenis: 'ok' | 'info' | 'galat' }>({ sibuk: '', pesan: '', jenis: 'info' });
  const { data, galat, memuat, ulangi } = useMuat(async () => {
    const [paket, akses, riwayat, semua] = await Promise.all([api.paket(id), api.aksesSaya(), api.riwayat(), api.daftarPaket()]);
    return { paket, akses, semua, berjalan: riwayat.find((r) => r.paket_id === id && r.status === 'berjalan' && new Date(r.batas) > new Date()) };
  }, [id]);

  const produk = data?.paket?.produk_toko ?? null;
  const perluToko = Boolean(data?.paket && produk && caraBeli(data.paket) === 'toko' && data.paket.harga > 0 && !data.akses.has(data.paket.id));
  useEffect(() => {
    if (!perluToko || !produk) return;
    let aktif = true;
    hargaToko(produk)
      .then((harga) => aktif && setToko({ produk, harga, galat: harga ? '' : 'Paket ini belum tersedia di toko aplikasi.' }))
      .catch(() => aktif && setToko({ produk, harga: null, galat: 'Toko aplikasi belum bisa dihubungi. Periksa koneksi lalu coba lagi.' }));
    return () => { aktif = false; };
  }, [perluToko, produk]);

  async function beliToko() {
    setBeli({ sibuk: 'beli', pesan: '', jenis: 'info' });
    try {
      const h = await beliDiToko(id, produk!, sesi!.user.id);
      if (h === 'lunas') { setBeli({ sibuk: '', pesan: 'Pembelian berhasil. Paket sudah terbuka.', jenis: 'ok' }); ulangi(); }
      else if (h === 'tertunda') setBeli({ sibuk: '', pesan: 'Pembayaran sedang diproses toko. Paket terbuka otomatis setelah pembayaran selesai, biasanya dalam beberapa menit.', jenis: 'info' });
      else setBeli({ sibuk: '', pesan: '', jenis: 'info' });
    } catch (e) { setBeli({ sibuk: '', pesan: pesanGalat(e), jenis: 'galat' }); }
  }

  async function pulihkan() {
    setBeli({ sibuk: 'pulihkan', pesan: '', jenis: 'info' });
    try {
      const n = await pulihkanPembelian();
      setBeli({ sibuk: '', pesan: n > 0 ? 'Pembelian dipulihkan.' : 'Tidak ada pembelian sebelumnya di akun toko ini.', jenis: n > 0 ? 'ok' : 'info' });
      if (n > 0) ulangi();
    } catch (e) { setBeli({ sibuk: '', pesan: pesanGalat(e), jenis: 'galat' }); }
  }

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
  const bundel = adalahBundel(p);
  const dimiliki = p.harga === 0 || data.akses.has(p.id) || (bundel && p.isi.every((i) => data.akses.has(i)));
  const cara = caraBeli(p);
  const isiBundel = bundel ? data.semua.filter((x) => p.isi.includes(x.id)) : [];
  const hemat = bundel ? hematBundel(p, data.semua) : 0;
  // Paket satuan yang belum dimiliki: tawarkan bundel yang memuatnya.
  const bundelPemuat = !bundel && !dimiliki ? data.semua.find((b) => adalahBundel(b) && b.isi.includes(p.id)) : undefined;
  const kata = bundel ? 'bundel' : 'paket';

  return (
    <Layar>
      <Stack.Screen options={{ title: p.judul }} />
      <Judul>{p.judul}</Judul>
      {!!p.deskripsi && <Teks>{p.deskripsi}</Teks>}
      {bundel ? (
        <Kartu>
          <Teks tebal>Isi bundel ({isiBundel.length} paket){hemat ? `, hemat ${rupiah(hemat)}` : ''}</Teks>
          {isiBundel.map((x) => (
            <Tombol key={x.id} label={data.akses.has(x.id) ? `${x.judul} (dimiliki)` : x.judul} jenis="kedua"
              onPress={() => router.push({ pathname: '/paket/[id]', params: { id: x.id } })} />
          ))}
        </Kartu>
      ) : (
        <Kartu>
        <Teks><Teks tebal>Waktu:</Teks> {Math.round(p.durasi_detik / 60)} menit, berjalan terus walau aplikasi ditutup.</Teks>
        <Teks><Teks tebal>Penilaian:</Teks> TWK dan TIU benar 5, salah atau kosong 0. TKP 1 sampai 5 per soal.</Teks>
        <Teks><Teks tebal>Setelah selesai:</Teks> skor per subtes dibandingkan ambang batas, lalu pembahasan dan diagnosis bisa dibuka.</Teks>
        <Teks kecil redup>{p.catatan}</Teks>
        </Kartu>
      )}
      {bundelPemuat && (
        <Pesan jenis="info">
          Lebih hemat: {bundelPemuat.judul} berisi paket ini dan {bundelPemuat.isi.length - 1} paket lain seharga {rupiah(bundelPemuat.harga)}.
        </Pesan>
      )}
      {bundelPemuat && (
        <Tombol label={`Lihat ${bundelPemuat.judul}`} jenis="kedua" onPress={() => router.push({ pathname: '/paket/[id]', params: { id: bundelPemuat.id } })} />
      )}
      {galatMulai && <Pesan>{galatMulai}</Pesan>}
      {dimiliki && bundel ? (
        <Pesan jenis="ok">Bundel ini sudah Anda miliki. Pilih salah satu paket di atas untuk mulai mengerjakan.</Pesan>
      ) : dimiliki ? (
        <Tombol label={data.berjalan ? 'Lanjutkan tryout' : 'Mulai tryout'} onPress={mulai} memuat={sibuk} />
      ) : cara === 'web' ? (
        <View style={{ gap: JARAK.s }}>
          <Teks>{bundel ? 'Bundel' : 'Paket'} ini berbayar: <Teks tebal>{rupiah(p.harga)}</Teks>, sekali bayar untuk akses selamanya.</Teks>
          <Tombol label={`Beli ${kata} ${rupiah(p.harga)}`} onPress={() => router.push({ pathname: '/beli/[id]', params: { id: p.id } })} />
        </View>
      ) : cara === 'toko' ? (
        <View style={{ gap: JARAK.s }}>
          {!toko || toko.produk !== produk ? <Memuat /> : toko.galat ? (
            <Pesan jenis="info">{toko.galat}</Pesan>
          ) : (
            <>
              <Teks>Sekali bayar untuk akses selamanya, juga di web dengan akun yang sama.</Teks>
              <Tombol label={`Beli ${kata} ${toko.harga}`} onPress={beliToko} memuat={beli.sibuk === 'beli'} nonaktif={beli.sibuk !== ''} />
            </>
          )}
          {!!beli.pesan && <Pesan jenis={beli.jenis}>{beli.pesan}</Pesan>}
          <Tombol label="Pulihkan pembelian" jenis="kedua" onPress={pulihkan} memuat={beli.sibuk === 'pulihkan'} nonaktif={beli.sibuk !== ''} />
        </View>
      ) : (
        <Pesan jenis="info">Paket ini belum bisa dibeli di aplikasi. Paket yang sudah Anda miliki di akun ini akan terbuka otomatis.</Pesan>
      )}
    </Layar>
  );
}
