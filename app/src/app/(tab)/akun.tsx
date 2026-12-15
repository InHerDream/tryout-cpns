import { useState } from 'react';
import { Platform, View } from 'react-native';
import { Garis, Isian, Judul, Layar, Pesan, Teks, Tombol } from '@/komponen/ui';
import { api } from '@/lib/api';
import { MEREK } from '@/lib/merek';
import { useSesi } from '@/lib/sesi';
import { pesanGalat, supabase } from '@/lib/supabase';
import { JARAK, aturTema, useTema } from '@/lib/tema';
import { pulihkanPembelian } from '@/lib/toko';
import { RILIS } from '@/lib/rilis';
import Constants from 'expo-constants';

export default function Akun() {
  const { sesi, profil, muatUlangProfil } = useSesi();
  const { tema } = useTema();
  const [nama, setNama] = useState(profil?.nama ?? '');
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null);
  const [sibuk, setSibuk] = useState('');
  const [yakinHapus, setYakinHapus] = useState(false);
  const [sandi, setSandi] = useState('');
  const [sandi2, setSandi2] = useState('');
  const [pesanSandi, setPesanSandi] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null);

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
      <Judul>Akun</Judul>
      <Teks redup>Masuk sebagai {sesi?.user.email}</Teks>
      {pesan && <Pesan jenis={pesan.jenis}>{pesan.teks}</Pesan>}
      <Isian label="Nama panggilan" value={nama} onChangeText={setNama} placeholder="Nama Anda" autoComplete="name" maxLength={60} />
      <Tombol label="Simpan nama" jenis="kedua" onPress={simpanNama} memuat={sibuk === 'nama'} />
      <Garis />
      <Judul tingkat={2}>Tampilan</Judul>
      <View style={{ flexDirection: 'row', gap: JARAK.s }} accessibilityRole="radiogroup" accessibilityLabel="Tema tampilan">
        <Tombol label="Terang" jenis="kedua" tekan={tema === 'terang'} onPress={() => aturTema('terang')} style={{ flexGrow: 1 }} />
        <Tombol label="Gelap" jenis="kedua" tekan={tema === 'gelap'} onPress={() => aturTema('gelap')} style={{ flexGrow: 1 }} />
      </View>
      <Garis />
      <Judul tingkat={2}>Password</Judul>
      <Teks redup>Buat password agar bisa masuk kembali tanpa membuka email. Kode email tetap bisa dipakai kapan saja.</Teks>
      <Isian label="Password baru" value={sandi} onChangeText={setSandi} secureTextEntry autoCapitalize="none"
        autoComplete="new-password" textContentType="newPassword" petunjuk="Minimal 8 karakter." />
      <Isian label="Ulangi password baru" value={sandi2} onChangeText={setSandi2} secureTextEntry autoCapitalize="none"
        autoComplete="new-password" textContentType="newPassword" onSubmitEditing={simpanSandi} />
      {pesanSandi && <Pesan jenis={pesanSandi.jenis}>{pesanSandi.teks}</Pesan>}
      <Tombol label="Simpan password" jenis="kedua" onPress={simpanSandi} memuat={sibuk === 'sandi'} />
      <Garis />
      {Platform.OS !== 'web' && (
        <Tombol label="Pulihkan pembelian" jenis="kedua" onPress={pulihkan} memuat={sibuk === 'pulihkan'} />
      )}
      <Tombol label="Keluar" jenis="kedua" onPress={() => supabase.auth.signOut()} />
      <Garis />
      <Judul tingkat={2}>Hapus akun</Judul>
      <Teks>Menghapus akun akan menghapus riwayat tryout dan akses paket yang sudah dibeli. Tindakan ini tidak bisa dibatalkan. Pembelian lewat App Store atau Google Play tidak otomatis dikembalikan dananya; ajukan ke toko masing-masing bila perlu.</Teks>
      {!yakinHapus ? (
        <Tombol label="Hapus akun saya" jenis="kedua" onPress={() => setYakinHapus(true)} />
      ) : (
        <View style={{ gap: JARAK.s }}>
          <Pesan>Yakin menghapus akun {sesi?.user.email}?</Pesan>
          <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
            <Tombol label="Batal" jenis="kedua" onPress={() => setYakinHapus(false)} style={{ flexGrow: 1 }} />
            <Tombol label="Ya, hapus permanen" jenis="bahaya" onPress={hapus} memuat={sibuk === 'hapus'} style={{ flexGrow: 1 }} />
          </View>
        </View>
      )}
      <Garis />
      <Teks kecil redup>{MEREK.disclaimer}</Teks>
      <Teks kecil redup>Kontak: {MEREK.kontak} · Versi {Constants.expoConfig?.version} · {RILIS}</Teks>
    </Layar>
  );
}
