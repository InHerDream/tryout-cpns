import { useState } from 'react';
import { Image, View } from 'react-native';
import { Isian, Judul, Layar, Pesan, Teks, Tombol } from '@/komponen/ui';
import { LOGO, MEREK } from '@/lib/merek';
import { pesanGalat, supabase } from '@/lib/supabase';
import { JARAK } from '@/lib/tema';

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Masuk dengan kode dari email, atau dengan password bagi yang sudah membuatnya di menu Akun.
export default function Masuk() {
  const [email, setEmail] = useState('');
  const [kode, setKode] = useState('');
  const [sandi, setSandi] = useState('');
  const [tahap, setTahap] = useState<'email' | 'kode' | 'sandi'>('email');
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');

  async function kirimKode() {
    const e = email.trim().toLowerCase();
    if (!POLA_EMAIL.test(e)) { setGalat('Tulis alamat email yang valid, misalnya nama@gmail.com.'); return; }
    setSibuk(true); setGalat('');
    const { error } = await supabase.auth.signInWithOtp({ email: e, options: { shouldCreateUser: true } });
    setSibuk(false);
    if (error) setGalat(pesanGalat(error)); else { setEmail(e); setTahap('kode'); }
  }

  async function masukSandi() {
    const e = email.trim().toLowerCase();
    if (!POLA_EMAIL.test(e)) { setGalat('Tulis alamat email yang valid, misalnya nama@gmail.com.'); return; }
    if (!sandi) { setGalat('Tulis password Anda.'); return; }
    setSibuk(true); setGalat('');
    const { error } = await supabase.auth.signInWithPassword({ email: e, password: sandi });
    setSibuk(false);
    if (error) {
      setGalat(/Invalid login credentials/i.test(error.message)
        ? 'Email atau password salah. Belum membuat password? Masuk dengan kode email, lalu buat password di menu Akun.'
        : pesanGalat(error));
    }
  }

  const ke = (t: typeof tahap) => { setTahap(t); setGalat(''); setKode(''); setSandi(''); };

  async function verifikasi() {
    if (!/^\d{6,8}$/.test(kode.trim())) { setGalat('Tulis kode angka dari email, 6 sampai 8 angka.'); return; }
    setSibuk(true); setGalat('');
    const { error } = await supabase.auth.verifyOtp({ email, token: kode.trim(), type: 'email' });
    setSibuk(false);
    if (error) setGalat(pesanGalat(error));
  }

  return (
    <Layar>
      <View style={{ alignItems: 'center', gap: JARAK.s, marginTop: JARAK.xl }}>
        <Image source={LOGO} style={{ width: 88, height: 88 }} accessibilityRole="image" accessibilityLabel={`Logo ${MEREK.nama}`} />
        <Judul>Masuk ke {MEREK.nama}</Judul>
        <Teks redup style={{ textAlign: 'center' }}>{MEREK.tagline}</Teks>
      </View>
      {tahap === 'email' && (
        <View style={{ gap: JARAK.m }}>
          <Isian label="Email" value={email} onChangeText={setEmail} placeholder="email@example.com"
            autoCapitalize="none" autoComplete="email" keyboardType="email-address" inputMode="email"
            onSubmitEditing={kirimKode} returnKeyType="send" galat={galat || undefined}
            petunjuk="Kami kirim kode angka ke email ini." />
          <Tombol label="Kirim kode masuk" onPress={kirimKode} memuat={sibuk} />
          <Tombol label="Masuk dengan password" jenis="kedua" onPress={() => ke('sandi')} />
        </View>
      )}
      {tahap === 'sandi' && (
        <View style={{ gap: JARAK.m }}>
          <Isian label="Email" value={email} onChangeText={setEmail} placeholder="email@example.com"
            autoCapitalize="none" autoComplete="email" keyboardType="email-address" inputMode="email" />
          <Isian label="Password" value={sandi} onChangeText={setSandi} secureTextEntry autoCapitalize="none"
            autoComplete="current-password" textContentType="password" onSubmitEditing={masukSandi} returnKeyType="go"
            galat={galat || undefined} />
          <Tombol label="Masuk" onPress={masukSandi} memuat={sibuk} />
          <Tombol label="Lupa password? Masuk dengan kode email" jenis="teks" onPress={() => ke('email')} />
        </View>
      )}
      {tahap === 'kode' && (
        <View style={{ gap: JARAK.m }}>
          <Pesan jenis="info">Kode sudah dikirim ke {email}. Periksa juga folder spam.</Pesan>
          <Isian label="Kode dari email" value={kode} onChangeText={setKode} placeholder="123456" keyboardType="number-pad"
            inputMode="numeric" autoComplete="one-time-code" maxLength={8} onSubmitEditing={verifikasi} galat={galat || undefined} />
          <Tombol label="Masuk" onPress={verifikasi} memuat={sibuk} />
          <Tombol label="Ganti email atau kirim ulang kode" jenis="teks" onPress={() => ke('email')} />
        </View>
      )}
      <Teks kecil redup style={{ textAlign: 'center' }}>{MEREK.disclaimer}</Teks>
    </Layar>
  );
}
