import { Redirect } from 'expo-router';

// Tujuan kembali dari login Google di Android dan iOS (pastiasn://masuk-google).
// Sesi sudah dibuat di lib/google.ts, jadi layar ini hanya mengarahkan ke beranda.
export default function KembaliDariGoogle() {
  return <Redirect href="/" />;
}
