import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { HURUF, JARAK, useTema } from '@/lib/tema';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const awalHari = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sama = (a: Date | null, b: Date) => !!a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Kalender sebulan yang tanggalnya tinggal ditekan. Tanggal sebelum `min` tidak bisa dipilih. */
export function Kalender({ nilai, onPilih, min = new Date() }: { nilai: Date | null; onPilih: (d: Date) => void; min?: Date }) {
  const { w } = useTema();
  const batas = awalHari(min);
  const [lihat, setLihat] = useState(() => {
    const d = nilai ?? batas;
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const tahun = lihat.getFullYear(), bulan = lihat.getMonth();
  const geser = (n: number) => setLihat(new Date(tahun, bulan + n, 1));
  const bisaMundur = new Date(tahun, bulan, 1) > new Date(batas.getFullYear(), batas.getMonth(), 1);

  // Senin sebagai hari pertama, seperti kalender Indonesia pada umumnya.
  const kosong = (new Date(tahun, bulan, 1).getDay() + 6) % 7;
  const jumlah = new Date(tahun, bulan + 1, 0).getDate();
  const sel: (Date | null)[] = [...Array(kosong).fill(null), ...Array.from({ length: jumlah }, (_, i) => new Date(tahun, bulan, i + 1))];
  while (sel.length % 7) sel.push(null);
  const hariIni = awalHari(new Date());

  const tombolBulan = (label: string, arah: number, aktif: boolean, aksesLabel: string) => (
    <Pressable onPress={() => aktif && geser(arah)} disabled={!aktif} accessibilityRole="button" accessibilityLabel={aksesLabel}
      hitSlop={8}
      style={({ pressed }) => ({
        width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
        backgroundColor: pressed ? w.garis : 'transparent', opacity: aktif ? 1 : 0.3,
      })}>
      <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 22, color: w.tinta }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ borderWidth: 1.5, borderColor: w.garis, borderRadius: 8, padding: JARAK.s, backgroundColor: w.latar }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {tombolBulan('‹', -1, bisaMundur, 'Bulan sebelumnya')}
        <Text accessibilityRole="header" style={{ fontFamily: HURUF.judulSedang, fontSize: 17, color: w.tinta }}>{BULAN[bulan]} {tahun}</Text>
        {tombolBulan('›', 1, true, 'Bulan berikutnya')}
      </View>
      <View style={{ flexDirection: 'row', marginTop: JARAK.xs }}>
        {HARI.map((h) => (
          <Text key={h} style={{ flex: 1, textAlign: 'center', fontFamily: HURUF.teksTebal, fontSize: 13, color: w.redup, paddingVertical: JARAK.xs }}>{h}</Text>
        ))}
      </View>
      {Array.from({ length: sel.length / 7 }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {sel.slice(r * 7, r * 7 + 7).map((d, c) => {
            if (!d) return <View key={c} style={{ flex: 1, height: 44 }} />;
            const lewat = d < batas;
            const dipilih = sama(nilai, d);
            const kini = sama(hariIni, d);
            return (
              <Pressable key={c} onPress={() => !lewat && onPilih(d)} disabled={lewat}
                accessibilityRole="button" accessibilityState={{ selected: dipilih, disabled: lewat }}
                accessibilityLabel={`${d.getDate()} ${BULAN[bulan]} ${tahun}`}
                style={{ flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                {({ pressed }) => (
                  <View style={{
                    width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: dipilih ? w.emas : pressed ? w.garis : 'transparent',
                    borderWidth: kini && !dipilih ? 1.5 : 0, borderColor: w.tinta,
                  }}>
                    <Text style={{
                      fontFamily: dipilih ? HURUF.teksTebal : HURUF.teks, fontSize: 16,
                      color: dipilih ? w.diEmas : w.tinta, opacity: lewat ? 0.3 : 1,
                    }}>{d.getDate()}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
