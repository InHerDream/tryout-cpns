import { useState } from 'react';
import { Image, View } from 'react-native';
import { Isian, Judul, Layar, Pesan, Teks, Tombol } from '@/komponen/ui';
import { LOGO, MEREK } from '@/lib/merek';
import { pesanGalat, supabase } from '@/lib/supabase';
import { JARAK } from '@/lib/tema';

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Masuk tanpa kata sandi: kode 6 digit dikirim ke email.
export default function Masuk() {
  const [email, setEmail] = useState('');
  const [kode, setKode] = useState('');
  const [tahap, setTahap] = useState<'email' | 'kode'>('email');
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

  async function verifikasi() {
    if (!/^\d{6}$/.test(kode.trim())) { setGalat('Kode terdiri dari 6 angka.'); return; }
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
      {tahap === 'email' ? (
        <View style={{ gap: JARAK.m }}>
          <Isian label="Email" value={email} onChangeText={setEmail} placeholder="email@example.com"
            autoCapitalize="none" autoComplete="email" keyboardType="email-address" inputMode="email"
            onSubmitEditing={kirimKode} returnKeyType="send" galat={galat || undefined}
            petunjuk="Kami kirim kode 6 angka ke email ini. Tidak perlu kata sandi." />
          <Tombol label="Kirim kode masuk" onPress={kirimKode} memuat={sibuk} />
        </View>
      ) : (
        <View style={{ gap: JARAK.m }}>
          <Pesan jenis="info">Kode sudah dikirim ke {email}. Periksa juga folder spam.</Pesan>
          <Isian label="Kode 6 angka" value={kode} onChangeText={setKode} placeholder="123456" keyboardType="number-pad"
            inputMode="numeric" autoComplete="one-time-code" maxLength={6} onSubmitEditing={verifikasi} galat={galat || undefined} />
          <Tombol label="Masuk" onPress={verifikasi} memuat={sibuk} />
          <Tombol label="Ganti email atau kirim ulang kode" jenis="teks" onPress={() => { setTahap('email'); setKode(''); setGalat(''); }} />
        </View>
      )}
      <Teks kecil redup style={{ textAlign: 'center' }}>{MEREK.disclaimer}</Teks>
    </Layar>
  );
}
