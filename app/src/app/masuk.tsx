import { Link } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Atau, BingkaiAuth, IsianSandi, TombolGoogle } from '@/komponen/BingkaiAuth';
import { Isian, Pesan, Teks, Tombol } from '@/komponen/ui';
import { pesanGalat, supabase } from '@/lib/supabase';
import { JARAK, useTema } from '@/lib/tema';

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Masuk dengan email dan password. Yang lupa password (atau belum pernah membuatnya)
// bisa masuk dengan kode dari email, lalu membuat password baru di menu Akun.
export default function Masuk() {
  const { w } = useTema();
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [kode, setKode] = useState('');
  const [tahap, setTahap] = useState<'sandi' | 'lupa' | 'kode'>('sandi');
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const ke = (t: typeof tahap) => { setTahap(t); setGalat(''); setKode(''); setSandi(''); };

  async function masukSandi() {
    const e = email.trim().toLowerCase();
    if (!POLA_EMAIL.test(e)) { setGalat('Tulis alamat email yang valid, misalnya nama@email.com.'); return; }
    if (!sandi) { setGalat('Tulis password kamu.'); return; }
    setSibuk(true); setGalat('');
    const { error } = await supabase.auth.signInWithPassword({ email: e, password: sandi });
    setSibuk(false);
    if (error) {
      setGalat(/Invalid login credentials/i.test(error.message)
        ? 'Email atau password salah. Lupa password? Masuk dengan kode email di bawah.'
        : /Email not confirmed/i.test(error.message) ? 'Email belum diverifikasi. Masuk dengan kode email di bawah untuk memverifikasinya.'
        : pesanGalat(error));
    }
  }

  async function kirimKode() {
    const e = email.trim().toLowerCase();
    if (!POLA_EMAIL.test(e)) { setGalat('Tulis alamat email yang valid, misalnya nama@email.com.'); return; }
    setSibuk(true); setGalat('');
    const { error } = await supabase.auth.signInWithOtp({ email: e, options: { shouldCreateUser: false } });
    setSibuk(false);
    if (error) setGalat(/Signups not allowed|not found/i.test(error.message) ? 'Email ini belum terdaftar. Buat akun dulu.' : pesanGalat(error));
    else { setEmail(e); setTahap('kode'); }
  }

  async function verifikasi() {
    if (!/^\d{6,8}$/.test(kode.trim())) { setGalat('Tulis kode angka dari email, 6 sampai 8 angka.'); return; }
    setSibuk(true); setGalat('');
    const { error } = await supabase.auth.verifyOtp({ email, token: kode.trim(), type: 'email' });
    setSibuk(false);
    if (error) setGalat(pesanGalat(error));
  }

  const daftar = (
    <Teks redup>
      Belum punya akun?{' '}
      <Link href="/daftar" style={{ color: w.tinta, fontWeight: '700', textDecorationLine: 'underline' }}>Daftar di sini</Link>
    </Teks>
  );

  if (tahap !== 'sandi') {
    return (
      <BingkaiAuth judul={tahap === 'lupa' ? 'Masuk dengan kode email' : 'Cek email kamu'}
        sub={<Teks redup>{tahap === 'lupa' ? 'Kami kirim kode angka ke email akunmu. Setelah masuk, buat password baru di menu Akun.' : `Kode sudah dikirim ke ${email}. Periksa juga folder spam.`}</Teks>}>
        {tahap === 'lupa' ? (
          <View style={{ gap: JARAK.m }}>
            <Isian label="Email" value={email} onChangeText={setEmail} placeholder="nama@email.com" autoCapitalize="none"
              autoComplete="email" keyboardType="email-address" inputMode="email" onSubmitEditing={kirimKode} galat={galat || undefined} />
            <Tombol label="Kirim kode masuk" onPress={kirimKode} memuat={sibuk} />
          </View>
        ) : (
          <View style={{ gap: JARAK.m }}>
            <Isian label="Kode dari email" value={kode} onChangeText={setKode} placeholder="123456" keyboardType="number-pad"
              inputMode="numeric" autoComplete="one-time-code" maxLength={8} onSubmitEditing={verifikasi} galat={galat || undefined} />
            <Tombol label="Masuk" onPress={verifikasi} memuat={sibuk} />
            <Tombol label="Kirim ulang kode" jenis="teks" onPress={() => ke('lupa')} />
          </View>
        )}
        <Tombol label="Kembali ke masuk dengan password" jenis="kedua" onPress={() => ke('sandi')} />
      </BingkaiAuth>
    );
  }

  return (
    <BingkaiAuth judul="Masuk ke akunmu" sub={daftar}>
      <View style={{ gap: JARAK.m }}>
        <TombolGoogle label="Masuk dengan Google" />
        <Atau />
        <Isian label="Email" value={email} onChangeText={setEmail} placeholder="nama@email.com" autoCapitalize="none"
          autoComplete="email" keyboardType="email-address" inputMode="email" textContentType="emailAddress" returnKeyType="next" />
        <IsianSandi label="Password" value={sandi} onChangeText={setSandi} placeholder="Password kamu"
          autoComplete="current-password" textContentType="password" onSubmitEditing={masukSandi} returnKeyType="go" />
        <Tombol label="Lupa password?" jenis="teks" onPress={() => ke('lupa')} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />
        {!!galat && <Pesan>{galat}</Pesan>}
        <Tombol label="Masuk" onPress={masukSandi} memuat={sibuk} />
      </View>
    </BingkaiAuth>
  );
}
