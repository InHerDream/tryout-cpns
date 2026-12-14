import { Image, View } from 'react-native';
import { LOGO, MEREK } from '@/lib/merek';
import { HURUF, useTema } from '@/lib/tema';
import { Text } from 'react-native';

// Judul kepala layar: lambang dan nama dari folder /merek.
export function JudulMerek() {
  const { w } = useTema();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Image source={LOGO} style={{ width: 30, height: 30 }} accessibilityElementsHidden importantForAccessibility="no" alt="" />
      <Text style={{ fontFamily: HURUF.judul, fontSize: 19, color: w.tinta }}>{MEREK.nama}</Text>
    </View>
  );
}
