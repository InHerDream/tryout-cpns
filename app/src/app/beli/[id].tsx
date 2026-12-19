import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { Garis, Judul, Kartu, Layar, Lencana, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { api, masaAktif, NAMA_METODE, rupiah, STATUS_BELI, type HargaSaya, type Keanggotaan, type Pembelian } from '@/lib/api';
import { useSesi } from '@/lib/sesi';
import { pesanGalat, supabase } from '@/lib/supabase';
import { JARAK, useTema } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

const nadaStatus = (s: Pembelian['status']) => (s === 'lunas' ? 'ok' : s === 'ditolak' || s === 'gagal' || s === 'kedaluwarsa' ? 'buruk' : 'netral');

export default function BeliPaket() {
  const { id, doku: dariDoku } = useLocalSearchParams<{ id: string; doku?: string }>();
  const router = useRouter();
  const { w } = useTema();
  const { sesi } = useSesi();
  const [sibuk, setSibuk] = useState<'' | 'doku' | 'transfer' | 'unggah'>('');
  const [galat, setGalat] = useState('');
  const [info, setInfo] = useState('');
  const muat = useMuat(async () => {
    const [paket, akses, beli, rekening, harga, semua, anggota, doku] = await Promise.all([
      api.paket(id), api.aksesSaya(), api.pembelianSaya(id), api.rekening(),
      api.hargaSaya().catch(() => ({} as Record<string, HargaSaya>)), api.daftarPaket(), api.keanggotaanSaya().catch(() => [] as Keanggotaan[]),
      Platform.OS === 'web' ? api.statusDoku().catch(() => ({ enabled: false })) : Promise.resolve({ enabled: false }),
    ]);
    // Intensif bisa dibeli lagi untuk memperpanjang masa member.
    const dimiliki = paket?.jenis !== 'intensif' && akses.has(id);
    const h = harga[id];
    return { paket, dimiliki, beli, rekening, harga: h, syarat: semua.find((x) => x.id === h?.syarat), masa: masaAktif(anggota), dokuAktif: doku?.enabled === true };
  }, [id]);

  // Halaman ini khusus web. Di iOS dan Android pembelian lewat toko aplikasi dari halaman paket.
  if (Platform.OS !== 'web') {
    return <Layar><Pesan jenis="info">Pembelian di aplikasi dilakukan dari halaman paket.</Pesan></Layar>;
  }
  if (muat.memuat && !muat.data) return <Layar><Memuat /></Layar>;
  if (muat.galat) return <Layar><Pesan ulangi={muat.ulangi}>{muat.galat}</Pesan></Layar>;
  const { paket, dimiliki, beli, rekening, harga, syarat, masa, dokuAktif } = muat.data!;
  if (!paket) return <Layar><Pesan jenis="info">Paket tidak ditemukan.</Pesan></Layar>;
  const transferAktif = beli.find((b) => b.metode === 'transfer' && ['menunggu', 'menunggu_konfirmasi', 'ditolak'].includes(b.status));
  // Tagihan DOKU yang belum lunas. Status hanya berubah lewat notifikasi DOKU ke server, bukan dari halaman ini.
  const dokuMenunggu = beli.find((b) => b.metode === 'doku' && b.status === 'menunggu');
  const kembaliDariDoku = dariDoku === 'kembali';

  async function bayarOnline() {
    setSibuk('doku'); setGalat(''); setInfo('');
    try {
      const r = await api.bayarDoku(id);
      if (Platform.OS === 'web') window.location.assign(r.redirect_url);
      else { await WebBrowser.openBrowserAsync(r.redirect_url); muat.ulangi(); }
    } catch (e) { setGalat(pesanGalat(e)); } finally { setSibuk(''); }
  }

  async function mulaiTransfer() {
    setSibuk('transfer'); setGalat('');
    try { await api.buatPembelian(id, 'transfer'); await muat.ulangi(); } catch (e) { setGalat(pesanGalat(e)); } finally { setSibuk(''); }
  }

  async function unggahBukti(b: Pembelian) {
    setGalat(''); setInfo('');
    const pilih = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (pilih.canceled || !pilih.assets?.[0]) return;
    const aset = pilih.assets[0];
    const tipe = aset.mimeType ?? 'image/jpeg';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(tipe)) { setGalat('Format bukti harus JPG, PNG, atau WEBP.'); return; }
    if ((aset.fileSize ?? 0) > 5 * 1024 * 1024) { setGalat('Ukuran bukti maksimal 5 MB.'); return; }
    setSibuk('unggah');
    try {
      const isi = await (await fetch(aset.uri)).arrayBuffer();
      const path = `${sesi!.user.id}/${b.id}-${Date.now()}.${tipe.split('/')[1]}`;
      const { error } = await supabase.storage.from('bukti-transfer').upload(path, isi, { contentType: tipe, upsert: true });
      if (error) throw error;
      await api.kirimBukti(b.id, path);
      setInfo('Bukti terkirim. Admin akan memeriksa dan membuka paket setelah pembayaran sesuai.');
      await muat.ulangi();
    } catch (e) { setGalat(pesanGalat(e)); } finally { setSibuk(''); }
  }

  return (
    <Layar>
      <Judul>{paket.judul}</Judul>
      {/* Harga final dihitung ulang di server saat tagihan dibuat; angka ini hanya tampilan. */}
      <Teks>Harga <Teks tebal>{rupiah(harga?.harga ?? paket.harga)}</Teks>, sekali bayar{paket.jenis === 'intensif' ? ` untuk ${paket.masa_bulan ?? 3} bulan member, tidak diperpanjang otomatis` : ''}.</Teks>
      {harga && harga.harga < harga.normal && (
        <Pesan jenis="ok">Harga lanjutan karena kamu sudah memiliki {syarat?.judul ?? 'bundel lainnya'}. Harga normal {rupiah(harga.normal)}.</Pesan>
      )}
      {paket.jenis === 'intensif' && masa && (
        <Pesan jenis="info">Masa membermu aktif sampai {masa.berakhir.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}. Pembelian ini menambah {paket.masa_bulan ?? 3} bulan dari tanggal itu.</Pesan>
      )}
      {!paket.dijual && !dimiliki && <Pesan jenis="info">Paket ini tidak dijual lagi. Pembayaran transfer yang sudah dibuat tetap bisa diselesaikan.</Pesan>}
      {dimiliki && (
        <View style={{ gap: JARAK.s }}>
          <Pesan jenis="ok">Paket ini sudah Anda miliki.</Pesan>
          <Tombol label="Buka paket" onPress={() => router.replace({ pathname: '/paket/[id]', params: { id } })} />
        </View>
      )}
      {kembaliDariDoku && dimiliki && <Pesan jenis="ok">Pembayaran DOKU berhasil dan paket sudah terbuka.</Pesan>}
      {kembaliDariDoku && !dimiliki && dokuMenunggu && (
        <Pesan jenis="info">Kami sedang menunggu konfirmasi pembayaran dari DOKU. Biasanya hanya beberapa detik sampai beberapa menit. Tekan Perbarui status di bawah untuk melihat hasilnya. Bila belum membayar, kamu bisa melanjutkan pembayaran.</Pesan>
      )}
      {galat && <Pesan>{galat}</Pesan>}
      {info && <Pesan jenis="ok">{info}</Pesan>}

      {!dimiliki && (paket.dijual || transferAktif) && (
        <>
          {paket.dijual && <Kartu>
            <Judul tingkat={2}>Bayar online</Judul>
            {dokuAktif ? (
              <>
                <Teks redup>Pilih QRIS atau metode lain yang tersedia di DOKU Checkout. Paket terbuka setelah pembayaran terverifikasi.</Teks>
                <Tombol label={dokuMenunggu ? 'Lanjutkan pembayaran DOKU' : 'Bayar dengan DOKU'} onPress={bayarOnline} memuat={sibuk === 'doku'} nonaktif={!!sibuk} />
              </>
            ) : <Teks redup>Pembayaran online belum tersedia. Silakan gunakan transfer manual.</Teks>}
          </Kartu>}

          <Kartu>
            <Judul tingkat={2}>Transfer manual</Judul>
            {!transferAktif ? (
              <>
                <Teks redup>Transfer ke rekening kami, lalu unggah foto bukti transfer. Admin memeriksa dalam jam kerja.</Teks>
                <Tombol label="Pilih transfer manual" jenis="kedua" onPress={mulaiTransfer} memuat={sibuk === 'transfer'} nonaktif={!!sibuk} />
              </>
            ) : (
              <View style={{ gap: JARAK.s }}>
                <Lencana teks={STATUS_BELI[transferAktif.status]} nada={nadaStatus(transferAktif.status)} />
                {rekening ? (
                  <View>
                    <Teks>Bank: <Teks tebal selectable>{rekening.bank}</Teks></Teks>
                    <Teks>Nomor rekening: <Teks tebal selectable>{rekening.nomor}</Teks></Teks>
                    <Teks>Atas nama: <Teks tebal selectable>{rekening.atas_nama}</Teks></Teks>
                    <Teks>Jumlah: <Teks tebal selectable>{rupiah(transferAktif.jumlah)}</Teks></Teks>
                    <Teks kecil redup>Kode pesanan: {transferAktif.order_id}. Tulis kode ini di berita transfer.</Teks>
                  </View>
                ) : <Pesan jenis="info">Rekening tujuan belum diatur admin.</Pesan>}
                {transferAktif.status === 'ditolak' && (
                  <Pesan>Bukti sebelumnya ditolak: {transferAktif.catatan_admin ?? 'tidak sesuai'}. Unggah bukti yang benar.</Pesan>
                )}
                {transferAktif.status === 'menunggu_konfirmasi' ? (
                  <Teks redup>Bukti sudah diterima dan sedang diperiksa. Tekan tombol Perbarui status di bawah untuk melihat hasil pemeriksaan.</Teks>
                ) : (
                  <Tombol label="Unggah bukti transfer" onPress={() => unggahBukti(transferAktif)} memuat={sibuk === 'unggah'} nonaktif={!!sibuk} />
                )}
              </View>
            )}
          </Kartu>
        </>
      )}

      {beli.length > 0 && (
        <>
          <Garis />
          <Judul tingkat={2}>Riwayat pembayaran paket ini</Judul>
          {beli.map((b) => (
            <View key={b.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: JARAK.s, borderBottomWidth: 1, borderColor: w.garis, paddingVertical: JARAK.s }}>
              <View style={{ flex: 1 }}>
                <Teks>{NAMA_METODE[b.metode]} · {rupiah(b.jumlah)}</Teks>
                <Teks kecil redup>{new Date(b.dibuat).toLocaleString('id-ID')} · {b.order_id}</Teks>
              </View>
              <Lencana teks={STATUS_BELI[b.status]} nada={nadaStatus(b.status)} />
            </View>
          ))}
          <Tombol label="Perbarui status" jenis="kedua" onPress={muat.ulangi} />
        </>
      )}
    </Layar>
  );
}
