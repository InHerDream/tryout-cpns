import { Link } from 'expo-router';
import { useState } from 'react';
import { Linking, Text, View, useWindowDimensions } from 'react-native';
import { Atau, BingkaiAuth, IsianSandi, JudulBagian, TombolGoogle } from '@/komponen/BingkaiAuth';
import { Isian, Pesan, Teks, Tombol } from '@/komponen/ui';
import { pesanGalat, supabase } from '@/lib/supabase';
import { HURUF, JARAK, useTema } from '@/lib/tema';

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type Kelamin = 'Laki-laki' | 'Perempuan';

/** 0812-3456-7890, +62 812..., 62812... menjadi 081234567890. Null bila bukan nomor HP Indonesia. */
function rapikanHp(t: string) {
  let d = t.replace(/[\s\-().]/g, '');
  if (d.startsWith('+62')) d = '0' + d.slice(3); else if (d.startsWith('62')) d = '0' + d.slice(2);
  return /^08\d{8,11}$/.test(d) ? d : null;
}

// Pendaftaran akun baru dengan email dan password. Nama, nomor HP, dan jenis kelamin
// disimpan di metadata akun; nama juga dipakai untuk profil (lihat pemicu profil di skema).
export default function Daftar() {
  const { w } = useTema();
  const { width } = useWindowDimensions();
  const duaKolom = width >= 600;
  const [nama, setNama] = useState('');
  const [hp, setHp] = useState('');
  const [kelamin, setKelamin] = useState<Kelamin | null>(null);
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [sandi2, setSandi2] = useState('');
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [galatUmum, setGalatUmum] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [kode, setKode] = useState('');
  const [tungguKode, setTungguKode] = useState(false);

  async function kirim() {
    const g: Record<string, string> = {};
    const n = nama.trim().replace(/\s+/g, ' ');
    const h = rapikanHp(hp);
    const e = email.trim().toLowerCase();
    if (n.length < 2 || n.length > 60) g.nama = 'Tulis nama lengkap, 2 sampai 60 karakter.';
    if (!h) g.hp = 'Tulis nomor HP aktif, misalnya 081234567890.';
    if (!kelamin) g.kelamin = 'Pilih jenis kelamin.';
    if (!POLA_EMAIL.test(e)) g.email = 'Tulis alamat email yang valid, misalnya nama@gmail.com.';
    if (sandi.length < 8) g.sandi = 'Password minimal 8 karakter.';
    else if (sandi !== sandi2) g.sandi2 = 'Kedua password tidak sama.';
    setGalat(g); setGalatUmum('');
    if (Object.keys(g).length) return;
    setSibuk(true);
    const { data, error } = await supabase.auth.signUp({
      email: e, password: sandi, options: { data: { nama: n, hp: h, jenis_kelamin: kelamin } },
    });
    setSibuk(false);
    if (error) {
      setGalatUmum(/already registered|already exists/i.test(error.message) ? 'Email ini sudah terdaftar. Silakan masuk.' : pesanGalat(error));
      return;
    }
    // Bila verifikasi email aktif di server, akun baru belum punya sesi: minta kode dari email.
    if (!data.session) {
      if (data.user && data.user.identities?.length === 0) { setGalatUmum('Email ini sudah terdaftar. Silakan masuk.'); return; }
      setEmail(e); setTungguKode(true);
    }
  }

  async function verifikasi() {
    if (!/^\d{6,8}$/.test(kode.trim())) { setGalatUmum('Tulis kode angka dari email, 6 sampai 8 angka.'); return; }
    setSibuk(true); setGalatUmum('');
    const { error } = await supabase.auth.verifyOtp({ email, token: kode.trim(), type: 'signup' });
    setSibuk(false);
    if (error) setGalatUmum(pesanGalat(error));
  }

  const masuk = (
    <Teks redup>
      Sudah punya akun?{' '}
      <Link href="/masuk" style={{ color: w.tinta, fontWeight: '700', textDecorationLine: 'underline' }}>Masuk di sini</Link>
    </Teks>
  );

  if (tungguKode) {
    return (
      <BingkaiAuth judul="Verifikasi email" sub={<Teks redup>Kode sudah dikirim ke {email}. Periksa juga folder spam.</Teks>}>
        <Isian label="Kode dari email" value={kode} onChangeText={setKode} placeholder="123456" keyboardType="number-pad"
          inputMode="numeric" autoComplete="one-time-code" maxLength={8} onSubmitEditing={verifikasi} />
        {!!galatUmum && <Pesan>{galatUmum}</Pesan>}
        <Tombol label="Verifikasi dan masuk" onPress={verifikasi} memuat={sibuk} />
        <Tombol label="Ganti email" jenis="teks" onPress={() => { setTungguKode(false); setKode(''); setGalatUmum(''); }} />
      </BingkaiAuth>
    );
  }

  const baris = (a: React.ReactNode, b: React.ReactNode) => (
    <View style={{ flexDirection: duaKolom ? 'row' : 'column', gap: JARAK.m }}>
      <View style={duaKolom ? { flex: 1 } : undefined}>{a}</View>
      <View style={duaKolom ? { flex: 1 } : undefined}>{b}</View>
    </View>
  );

  return (
    <BingkaiAuth judul="Buat akun baru" sub={masuk} lebarForm={620}>
      <TombolGoogle label="Daftar dengan Google" />
      <Atau />
      <JudulBagian teks="Data diri" />
      {baris(
        <Isian label="Nama lengkap" value={nama} onChangeText={setNama} placeholder="Masukkan nama lengkap"
          autoComplete="name" textContentType="name" maxLength={60} galat={galat.nama} />,
        <Isian label="Nomor HP (WA aktif)" value={hp} onChangeText={setHp} placeholder="08xxxxxxxxxx"
          keyboardType="phone-pad" inputMode="tel" autoComplete="tel" textContentType="telephoneNumber" maxLength={17} galat={galat.hp} />,
      )}
      <View style={{ gap: JARAK.xs }}>
        <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 15, color: w.tinta }}>Jenis kelamin</Text>
        <View style={{ flexDirection: 'row', gap: JARAK.s }} accessibilityRole="radiogroup" accessibilityLabel="Jenis kelamin">
          {(['Laki-laki', 'Perempuan'] as Kelamin[]).map((k) => (
            <Tombol key={k} label={k} jenis="kedua" tekan={kelamin === k} onPress={() => setKelamin(k)} style={{ flex: 1 }} />
          ))}
        </View>
        {galat.kelamin && <Teks kecil warna={w.buruk}>{galat.kelamin}</Teks>}
      </View>

      <JudulBagian teks="Akun" />
      <Isian label="Email" value={email} onChangeText={setEmail} placeholder="nama@gmail.com" autoCapitalize="none"
        autoComplete="email" keyboardType="email-address" inputMode="email" textContentType="emailAddress" galat={galat.email}
        petunjuk="Dipakai untuk masuk dan memulihkan akun." />
      {baris(
        <IsianSandi label="Password" value={sandi} onChangeText={setSandi} placeholder="Minimal 8 karakter"
          autoComplete="new-password" textContentType="newPassword" galat={galat.sandi} />,
        <IsianSandi label="Konfirmasi password" value={sandi2} onChangeText={setSandi2} placeholder="Ulangi password"
          autoComplete="new-password" textContentType="newPassword" onSubmitEditing={kirim} galat={galat.sandi2} />,
      )}
      {!!galatUmum && <Pesan>{galatUmum}</Pesan>}
      <Tombol label="Buat akun" onPress={kirim} memuat={sibuk} />
      <Teks kecil redup>
        Dengan membuat akun, kamu menyetujui{' '}
        <Text accessibilityRole="link" style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL('https://pastiasn.id/syarat')}>Syarat dan Ketentuan</Text>
        {' '}serta{' '}
        <Text accessibilityRole="link" style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL('https://pastiasn.id/privasi')}>Kebijakan Privasi</Text>
        {' '}Pasti ASN.
      </Teks>
    </BingkaiAuth>
  );
}
