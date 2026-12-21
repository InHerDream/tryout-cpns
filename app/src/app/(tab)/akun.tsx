import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { type ReactNode } from 'react';
import { Ikon, type NamaIkon } from '@/komponen/Ikon';
import { Avatar, Isian, Judul, Kartu, Layar, Lencana, Pesan, Teks, Tombol, UbinIkon, bayangan, gradasi } from '@/komponen/ui';
import { api } from '@/lib/api';
import { MEREK } from '@/lib/merek';
import { useSesi } from '@/lib/sesi';
import { pesanGalat, supabase } from '@/lib/supabase';
import { JARAK, RADIUS, aturTema, useTema } from '@/lib/tema';
import { pulihkanPembelian } from '@/lib/toko';
import { RILIS } from '@/lib/rilis';
import Constants from 'expo-constants';

export default function Akun() {
  const { sesi, profil, muatUlangProfil } = useSesi();
  const { tema, w } = useTema();
  const [nama, setNama] = useState(profil?.nama ?? '');
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null);
  const [sibuk, setSibuk] = useState('');
  const [yakinHapus, setYakinHapus] = useState(false);
  const [sandi, setSandi] = useState('');
  const [sandi2, setSandi2] = useState('');
  const [pesanSandi, setPesanSandi] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null);
  const router = useRouter();
  const [kode, setKode] = useState('');
  const [hasilKode, setHasilKode] = useState<{ jenis: 'ok' | 'galat' | 'info'; teks: string; berhasil?: boolean } | null>(null);

  async function tukarKode() {
    const k = kode.replace(/[^A-Za-z0-9]/g, '');
    if (k.length < 8) { setHasilKode({ jenis: 'galat', teks: 'Masukkan kode promo lengkap, contoh: PASTI-ABCD-2345.' }); return; }
    setSibuk('kode');
    setHasilKode(null);
    try {
      const r = await api.tukarKodePromo(kode);
      setHasilKode({ jenis: r.status === 'berhasil' ? 'ok' : r.status === 'sudah_punya' ? 'info' : 'galat', teks: r.pesan, berhasil: r.status === 'berhasil' || r.status === 'sudah_punya' });
      if (r.status === 'berhasil') setKode('');
    } catch (e) { setHasilKode({ jenis: 'galat', teks: pesanGalat(e) }); } finally { setSibuk(''); }
  }

  async function simpanSandi() {
    if (sandi.length < 8) { setPesanSandi({ jenis: 'galat', teks: 'Password minimal 8 karakter.' }); return; }
    if (sandi !== sandi2) { setPesanSandi({ jenis: 'galat', teks: 'Kedua password tidak sama.' }); return; }
    setSibuk('sandi');
    const { error } = await supabase.auth.updateUser({ password: sandi });
    setSibuk('');
    if (error) setPesanSandi({ jenis: 'galat', teks: /different from the old/i.test(error.message) ? 'Password baru sama dengan yang lama.' : pesanGalat(error) });
    else { setPesanSandi({ jenis: 'ok', teks: 'Password tersimpan. Lain kali Anda bisa masuk dengan email dan password ini.' }); setSandi(''); setSandi2(''); }
  }

  async function simpanNama() {
    const n = nama.trim();
    if (n.length < 2 || n.length > 60) { setPesan({ jenis: 'galat', teks: 'Nama 2 sampai 60 karakter.' }); return; }
    setSibuk('nama');
    const { error } = await supabase.from('profil').update({ nama: n }).eq('id', sesi!.user.id);
    setSibuk('');
    if (error) setPesan({ jenis: 'galat', teks: pesanGalat(error) });
    else { setPesan({ jenis: 'ok', teks: 'Nama tersimpan.' }); muatUlangProfil(); }
  }

  async function pulihkan() {
    setSibuk('pulihkan');
    try {
      const n = await pulihkanPembelian();
      setPesan({ jenis: 'ok', teks: n > 0 ? `${n} pembelian dipulihkan.` : 'Tidak ada pembelian sebelumnya di akun toko ini.' });
    } catch (e) { setPesan({ jenis: 'galat', teks: pesanGalat(e) }); } finally { setSibuk(''); }
  }

  async function hapus() {
    setSibuk('hapus');
    try { await api.hapusAkun(); await supabase.auth.signOut(); } catch (e) { setPesan({ jenis: 'galat', teks: pesanGalat(e) }); setSibuk(''); }
  }

  return (
    <Layar>
      <View style={[{ borderRadius: RADIUS.besar, padding: JARAK.xl, flexDirection: 'row', alignItems: 'center', gap: JARAK.l, overflow: 'hidden' },
        gradasi(w.navy2, w.navy, 150), bayangan(w.bayangan2)]}>
        <View pointerEvents="none" style={{ position: 'absolute', right: -50, top: -60, width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(226,174,86,0.18)' }} />
        <View style={{ borderRadius: 40, padding: 3, backgroundColor: 'rgba(255,255,255,0.18)' }}>
          <Avatar nama={profil?.nama} ukuran={64} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Judul style={{ color: '#ffffff', fontSize: 24, lineHeight: 30 }}>{profil?.nama || 'Akun'}</Judul>
          <Teks kecil warna="#d7e1ec" numberOfLines={1}>{sesi?.user.email}</Teks>
          {profil?.peran === 'admin' && <Lencana teks="Admin" nada="emas" />}
        </View>
      </View>
      {pesan && <Pesan jenis={pesan.jenis}>{pesan.teks}</Pesan>}

      <Bagian ikon="pena" judul="Profil">
        <Isian label="Nama panggilan" value={nama} onChangeText={setNama} placeholder="Nama Anda" autoComplete="name" maxLength={60} />
        <Tombol label="Simpan nama" jenis="kedua" onPress={simpanNama} memuat={sibuk === 'nama'} style={{ alignSelf: 'flex-start' }} />
      </Bagian>

      {/* Hanya di web: aturan App Store dan Google Play melarang kode buka-konten di luar sistem toko.
          Paket hasil penukaran tetap terbuka di aplikasi karena aksesnya tersimpan di akun. */}
      {Platform.OS === 'web' && (
        <Bagian ikon="bintang" judul="Kode promo" keterangan="Punya kode promo? Masukkan di sini untuk membuka paket gratis. Setiap kode hanya bisa dipakai satu kali.">
          <Isian label="Kode promo" value={kode} onChangeText={(t) => setKode(t.toUpperCase())} placeholder="PASTI-XXXX-XXXX"
            autoCapitalize="characters" autoCorrect={false} autoComplete="off" maxLength={24} onSubmitEditing={tukarKode} />
          {hasilKode && <Pesan jenis={hasilKode.jenis}>{hasilKode.teks}</Pesan>}
          <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
            <Tombol label="Tukar kode" jenis="kedua" onPress={tukarKode} memuat={sibuk === 'kode'} />
            {hasilKode?.berhasil && <Tombol label="Lihat paket saya" jenis="utama" onPress={() => router.push('/paket')} />}
          </View>
        </Bagian>
      )}

      <Bagian ikon="palet" judul="Tampilan">
        <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: RADIUS.pil, backgroundColor: w.lembut }} accessibilityRole="radiogroup" accessibilityLabel="Tema tampilan">
          <Tombol label="Terang" jenis={tema === 'terang' ? 'utama' : 'teks'} tekan={tema === 'terang'} onPress={() => aturTema('terang')} style={{ flex: 1, minHeight: 44 }} />
          <Tombol label="Gelap" jenis={tema === 'gelap' ? 'utama' : 'teks'} tekan={tema === 'gelap'} onPress={() => aturTema('gelap')} style={{ flex: 1, minHeight: 44 }} />
        </View>
      </Bagian>

      <Bagian ikon="kunci" judul="Password" keterangan="Buat password agar bisa masuk kembali tanpa membuka email. Kode email tetap bisa dipakai kapan saja.">
        <Isian label="Password baru" value={sandi} onChangeText={setSandi} secureTextEntry autoCapitalize="none"
          autoComplete="new-password" textContentType="newPassword" petunjuk="Minimal 8 karakter." />
        <Isian label="Ulangi password baru" value={sandi2} onChangeText={setSandi2} secureTextEntry autoCapitalize="none"
          autoComplete="new-password" textContentType="newPassword" onSubmitEditing={simpanSandi} />
        {pesanSandi && <Pesan jenis={pesanSandi.jenis}>{pesanSandi.teks}</Pesan>}
        <Tombol label="Simpan password" jenis="kedua" onPress={simpanSandi} memuat={sibuk === 'sandi'} style={{ alignSelf: 'flex-start' }} />
      </Bagian>

      <View style={{ flexDirection: 'row', gap: JARAK.m, flexWrap: 'wrap' }}>
        {Platform.OS !== 'web' && (
          <Tombol label="Pulihkan pembelian" jenis="kedua" ikon={<Ikon nama="pulihkan" warna={w.tinta} ukuran={18} />}
            onPress={pulihkan} memuat={sibuk === 'pulihkan'} style={{ flexGrow: 1 }} />
        )}
        <Tombol label="Keluar" jenis="kedua" ikon={<Ikon nama="keluar" warna={w.tinta} ukuran={18} />}
          onPress={() => supabase.auth.signOut()} style={{ flexGrow: 1 }} />
      </View>

      <Bagian ikon="sampah" judul="Hapus akun" bahaya>
        <Teks redup>Menghapus akun akan menghapus riwayat tryout dan akses paket yang sudah dibeli. Tindakan ini tidak bisa dibatalkan. Pembelian lewat App Store atau Google Play tidak otomatis dikembalikan dananya; ajukan ke toko masing-masing bila perlu.</Teks>
        {!yakinHapus ? (
          <Tombol label="Hapus akun saya" jenis="kedua" onPress={() => setYakinHapus(true)} style={{ alignSelf: 'flex-start' }} />
        ) : (
          <View style={{ gap: JARAK.s }}>
            <Pesan>Yakin menghapus akun {sesi?.user.email}?</Pesan>
            <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
              <Tombol label="Batal" jenis="kedua" onPress={() => setYakinHapus(false)} style={{ flexGrow: 1 }} />
              <Tombol label="Ya, hapus permanen" jenis="bahaya" onPress={hapus} memuat={sibuk === 'hapus'} style={{ flexGrow: 1 }} />
            </View>
          </View>
        )}
      </Bagian>

      <View style={{ gap: JARAK.xs, paddingHorizontal: JARAK.xs }}>
        <Teks kecil redup>{MEREK.disclaimer}</Teks>
        <Teks kecil redup>Kontak: {MEREK.kontak} · Versi {Constants.expoConfig?.version} · {RILIS}</Teks>
      </View>
    </Layar>
  );
}

// Satu kelompok pengaturan di dalam kartu melayang, dengan ubin ikon di depan judulnya.
function Bagian({ ikon, judul, keterangan, bahaya, children }: { ikon: NamaIkon; judul: string; keterangan?: string; bahaya?: boolean; children: ReactNode }) {
  const { w } = useTema();
  return (
    <Kartu style={{ gap: JARAK.m }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.m }}>
        <UbinIkon nada={bahaya ? 'buruk' : 'emas'} ukuran={38}><Ikon nama={ikon} warna={bahaya ? w.buruk : w.emasTua} ukuran={19} /></UbinIkon>
        <Judul tingkat={2} style={{ flex: 1, fontSize: 18, lineHeight: 24 }}>{judul}</Judul>
      </View>
      {keterangan && <Teks redup>{keterangan}</Teks>}
      {children}
    </Kartu>
  );
}
