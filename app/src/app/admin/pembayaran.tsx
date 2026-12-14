import { useState } from 'react';
import { Image, Linking, Platform, View } from 'react-native';
import { Isian, Judul, Kartu, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { admin } from '@/lib/admin';
import { rupiah, STATUS_BELI } from '@/lib/api';
import { pesanGalat } from '@/lib/supabase';
import { JARAK } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

const TAB = ['menunggu_konfirmasi', 'menunggu', 'lunas', 'ditolak'] as const;

export default function Pembayaran() {
  const [status, setStatus] = useState<(typeof TAB)[number]>('menunggu_konfirmasi');
  const [bukti, setBukti] = useState<Record<string, string>>({});
  const [catatan, setCatatan] = useState<Record<string, string>>({});
  const [sibuk, setSibuk] = useState('');
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null);
  const { data, galat, memuat, ulangi } = useMuat(() => admin.pembelian(status), [status]);

  async function lihat(id: string, path: string) {
    try {
      const url = await admin.urlBukti(path);
      if (path.endsWith('.pdf')) Linking.openURL(url); else setBukti((b) => ({ ...b, [id]: url }));
    } catch (e) { setPesan({ jenis: 'galat', teks: pesanGalat(e) }); }
  }

  async function putuskan(id: string, setuju: boolean) {
    setSibuk(id + setuju); setPesan(null);
    try {
      await admin.konfirmasi(id, setuju, catatan[id]?.trim() || undefined);
      setPesan({ jenis: 'ok', teks: setuju ? 'Pembayaran disetujui dan paket dibuka untuk peserta.' : 'Pembayaran ditolak. Peserta bisa mengunggah bukti baru.' });
      await ulangi();
    } catch (e) { setPesan({ jenis: 'galat', teks: pesanGalat(e) }); } finally { setSibuk(''); }
  }

  return (
    <Layar>
      <Judul>Pembayaran</Judul>
      <View role="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.s }}>
        {TAB.map((t) => <Tombol key={t} label={STATUS_BELI[t]} jenis={status === t ? 'utama' : 'kedua'} tekan={status === t} onPress={() => setStatus(t)} />)}
      </View>
      {pesan && <Pesan jenis={pesan.jenis}>{pesan.teks}</Pesan>}
      {memuat && !data && <Memuat />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data?.length === 0 && <Pesan jenis="info">Tidak ada pembayaran dengan status ini.</Pesan>}
      {data?.map((b) => (
        <Kartu key={b.id}>
          <Teks tebal>{b.paket?.judul ?? b.paket_id} · {rupiah(b.jumlah)}</Teks>
          <Teks kecil redup>{b.metode === 'midtrans' ? 'Bayar online' : 'Transfer manual'} · {b.order_id} · {new Date(b.dibuat).toLocaleString('id-ID')}</Teks>
          {b.catatan_admin && <Teks kecil>Catatan: {b.catatan_admin}</Teks>}
          {b.bukti_path && !bukti[b.id] && <Tombol label="Lihat bukti transfer" jenis="kedua" onPress={() => lihat(b.id, b.bukti_path!)} />}
          {bukti[b.id] && (
            <Image source={{ uri: bukti[b.id] }} style={{ width: '100%', height: 360, resizeMode: 'contain' }} accessibilityRole="image" accessibilityLabel={`Bukti transfer ${b.order_id}`} />
          )}
          {['menunggu', 'menunggu_konfirmasi'].includes(b.status) && b.metode === 'transfer' && (
            <View style={{ gap: JARAK.s }}>
              <Isian label={`Catatan untuk ${b.order_id} (opsional)`} value={catatan[b.id] ?? ''} onChangeText={(t) => setCatatan((c) => ({ ...c, [b.id]: t }))}
                placeholder="Misalnya: nominal kurang" />
              <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
                <Tombol label="Tolak" jenis="kedua" onPress={() => putuskan(b.id, false)} memuat={sibuk === b.id + 'false'} style={{ flexGrow: 1 }} />
                <Tombol label="Setujui dan buka paket" onPress={() => putuskan(b.id, true)} memuat={sibuk === b.id + 'true'} style={{ flexGrow: 1 }} />
              </View>
            </View>
          )}
        </Kartu>
      ))}
      {Platform.OS === 'web' && <Teks kecil redup>Pembayaran online (Midtrans) dikonfirmasi otomatis dan tidak perlu diperiksa di sini.</Teks>}
    </Layar>
  );
}
