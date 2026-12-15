import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Isian, Judul, Kartu, Layar, Lencana, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { api, type Formasi, type SaringFormasi } from '@/lib/api';
import { useSesi } from '@/lib/sesi';
import { HURUF, JARAK, useTema } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

const TAHUN = 2026;
const SSCASN = 'https://sscasn.bkn.go.id/daftar-formasi';
const JENJANG = ['S-3', 'S-2', 'S-1', 'D-IV', 'D-III', 'Profesi', 'SLTA'];
const URUT: { k: SaringFormasi['urut']; label: string }[] = [
  { k: 'kuota', label: 'Kuota terbesar' }, { k: 'gaji', label: 'Gaji tertinggi' }, { k: 'jabatan', label: 'Nama jabatan' },
];
const BATAS = 24;

const rupiahRingkas = (n: number) => (n >= 1e6 ? `Rp ${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : `Rp ${n.toLocaleString('id-ID')}`);
function gaji(f: Formasi) {
  if (!f.gaji_min && !f.gaji_max) return 'Belum dicantumkan';
  if (f.gaji_min && f.gaji_max && f.gaji_min !== f.gaji_max) return `${rupiahRingkas(f.gaji_min)} – ${rupiahRingkas(f.gaji_max)}`;
  return rupiahRingkas((f.gaji_max ?? f.gaji_min)!);
}

function Pil({ label, aktif, onPress, jumlah }: { label: string; aktif: boolean; onPress: () => void; jumlah?: number }) {
  const { w } = useTema();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: aktif }}
      style={({ pressed }) => ({
        minHeight: 40, paddingHorizontal: JARAK.m, borderRadius: 6, borderWidth: 1.5, justifyContent: 'center',
        flexDirection: 'row', alignItems: 'center', gap: 6,
        borderColor: aktif ? w.tinta : w.garis, backgroundColor: aktif ? w.tinta : pressed ? w.bidang : w.lembar,
      })}>
      <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 14, color: aktif ? w.latar : w.tinta }}>{label}</Text>
      {jumlah != null && <Text style={{ fontFamily: HURUF.teks, fontSize: 13, color: aktif ? w.latar : w.redup }}>{jumlah.toLocaleString('id-ID')}</Text>}
    </Pressable>
  );
}

function Angka({ label, nilai }: { label: string; nilai: string }) {
  const { w } = useTema();
  return (
    <View style={{ flex: 1, minWidth: 96, gap: 2, paddingTop: JARAK.s, borderTopWidth: 2, borderTopColor: w.tinta }}>
      <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 12, letterSpacing: 0.6, color: w.redup }}>{label.toUpperCase()}</Text>
      <Text style={{ fontFamily: HURUF.judul, fontSize: 24, color: w.tinta }}>{nilai}</Text>
    </View>
  );
}

function Sel({ label, nilai, kecil }: { label: string; nilai: string; kecil?: string }) {
  const { w } = useTema();
  return (
    <View style={{ flex: 1, minWidth: 120, gap: 1 }}>
      <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 11, letterSpacing: 0.6, color: w.redup }}>{label.toUpperCase()}</Text>
      <Text style={{ fontFamily: HURUF.judulSedang, fontSize: 16, color: w.tinta }}>{nilai}</Text>
      {kecil ? <Teks kecil redup>{kecil}</Teks> : null}
    </View>
  );
}

function KartuFormasi({ f, style }: { f: Formasi; style?: object }) {
  const { w } = useTema();
  const [buka, setBuka] = useState(false);
  const jurusan = buka ? f.jurusan : f.jurusan.slice(0, 3);
  return (
    <Kartu style={{ gap: JARAK.m, ...style }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Lencana teks={f.jenis_pengadaan} nada="emas" />
        <Lencana teks={f.jenis_formasi} />
        {f.jenjang.map((j) => <Lencana key={j} teks={j} />)}
        {f.butuh_str && <Lencana teks="Butuh STR" />}
      </View>
      <View style={{ gap: 2 }}>
        <Judul tingkat={3}>{f.jabatan}</Judul>
        <Teks>{f.instansi}</Teks>
        {(f.unit_kerja || f.lokasi) && <Teks kecil redup>{[f.unit_kerja, f.lokasi].filter(Boolean).join(' · ')}</Teks>}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.m }}>
        <Sel label="Alokasi" nilai={`${f.kuota.toLocaleString('id-ID')} kursi`} />
        <Sel label="Gaji per bulan" nilai={gaji(f)} />
      </View>
      {f.jurusan.length > 0 && (
        <View style={{ gap: 4 }}>
          <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 11, letterSpacing: 0.6, color: w.redup }}>KUALIFIKASI PENDIDIKAN</Text>
          <Teks kecil>{jurusan.join(', ')}</Teks>
          {f.jurusan.length > 3 && (
            <Tombol jenis="teks" label={buka ? 'Ringkas' : `+${f.jurusan.length - 3} jurusan lain`} onPress={() => setBuka(!buka)}
              style={{ minHeight: 32, paddingHorizontal: 0, alignSelf: 'flex-start', borderWidth: 0 }} />
          )}
        </View>
      )}
      <Tombol jenis="kedua" label="Lihat syarat lengkap di SSCASN ↗" onPress={() => Linking.openURL(f.sumber || SSCASN)} />
    </Kartu>
  );
}

export default function CariFormasi() {
  const { w } = useTema();
  const { sesi } = useSesi();
  const { width } = useWindowDimensions();
  const lebar = width >= 820;
  const param = useLocalSearchParams<{ q?: string }>();
  const [ketik, setKetik] = useState(typeof param.q === 'string' ? param.q : '');
  const [saring, setSaring] = useState<SaringFormasi>({ q: ketik, instansi: null, jenjang: null, jenis: null, urut: 'kuota' });
  const [tambahan, setTambahan] = useState<Formasi[]>([]);
  const [memuatLagi, setMemuatLagi] = useState(false);

  const ringkas = useMuat(() => api.ringkasanFormasi(TAHUN));
  const hasil = useMuat(() => api.cariFormasi(saring, TAHUN, 0, BATAS), [saring]);

  const atur = (ubah: Partial<SaringFormasi>) => { setTambahan([]); setSaring((s) => ({ ...s, ...ubah })); };
  const cari = () => atur({ q: ketik.trim() });
  const daftar = [...(hasil.data ?? []), ...tambahan];
  const total = daftar[0]?.total ?? 0;
  const r = ringkas.data;
  const kosongTotal = r && r.formasi === 0;

  async function lagi() {
    setMemuatLagi(true);
    try { setTambahan([...tambahan, ...(await api.cariFormasi(saring, TAHUN, daftar.length, BATAS))]); } catch { /* tombol tetap ada untuk mencoba lagi */ }
    setMemuatLagi(false);
  }

  const kolom = lebar ? 2 : 1;
  const barisKartu: Formasi[][] = [];
  for (let i = 0; i < daftar.length; i += kolom) barisKartu.push(daftar.slice(i, i + kolom));

  return (
    <Layar>
      <View style={{ gap: JARAK.xs }}>
        <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 13, letterSpacing: 0.8, color: w.redup }}>FORMASI CPNS {TAHUN}</Text>
        <Judul>Cari formasi yang cocok denganmu</Judul>
        <Teks redup>Ketik jabatan, jurusan, instansi, atau lokasi. Misalnya dokter, S-1 Akuntansi, statistisi, atau Yogyakarta.</Teks>
      </View>

      <Kartu style={{ gap: JARAK.m }}>
        <View style={{ flexDirection: lebar ? 'row' : 'column', gap: JARAK.s, alignItems: lebar ? 'flex-end' : 'stretch' }}>
          <View style={{ flex: lebar ? 1 : undefined }}>
            <Isian label="Cari formasi" value={ketik} onChangeText={setKetik} onSubmitEditing={cari} returnKeyType="search"
              placeholder="Jabatan, jurusan, instansi, atau lokasi" autoCapitalize="none" autoCorrect={false} />
          </View>
          <Tombol label="Cari" onPress={cari} style={{ minWidth: 120 }} />
        </View>

        <View style={{ gap: JARAK.xs }}>
          <Teks kecil tebal>Jenjang pendidikan</Teks>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.s }}>
            <Pil label="Semua" aktif={!saring.jenjang} onPress={() => atur({ jenjang: null })} />
            {JENJANG.map((j) => (
              <Pil key={j} label={j} jumlah={r?.jenjang?.[j]} aktif={saring.jenjang === j} onPress={() => atur({ jenjang: saring.jenjang === j ? null : j })} />
            ))}
          </View>
        </View>

        {r && r.instansi.length > 0 && (
          <View style={{ gap: JARAK.xs }}>
            <Teks kecil tebal>Instansi</Teks>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: JARAK.s }}>
              <Pil label="Semua" aktif={!saring.instansi} onPress={() => atur({ instansi: null })} />
              {r.instansi.map((i) => (
                <Pil key={i.nama} label={i.nama} jumlah={i.kuota} aktif={saring.instansi === i.nama}
                  onPress={() => atur({ instansi: saring.instansi === i.nama ? null : i.nama })} />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.l }}>
          {r && r.jenis.length > 1 && (
            <View style={{ gap: JARAK.xs, flexShrink: 1, maxWidth: '100%' }}>
              <Teks kecil tebal>Jenis formasi</Teks>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.s }}>
                <Pil label="Semua" aktif={!saring.jenis} onPress={() => atur({ jenis: null })} />
                {r.jenis.map((j) => <Pil key={j} label={j} aktif={saring.jenis === j} onPress={() => atur({ jenis: saring.jenis === j ? null : j })} />)}
              </View>
            </View>
          )}
          <View style={{ gap: JARAK.xs, flexShrink: 1, maxWidth: '100%' }}>
            <Teks kecil tebal>Urutkan</Teks>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.s }}>
              {URUT.map((u) => <Pil key={u.k} label={u.label} aktif={saring.urut === u.k} onPress={() => atur({ urut: u.k })} />)}
            </View>
          </View>
        </View>
      </Kartu>

      {r && !kosongTotal && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.l }}>
          <Angka label="Total kuota" nilai={r.kuota.toLocaleString('id-ID')} />
          <Angka label="Formasi" nilai={r.formasi.toLocaleString('id-ID')} />
          <Angka label="Instansi" nilai={String(r.instansi.length)} />
        </View>
      )}

      {(ringkas.galat || hasil.galat) && <Pesan ulangi={() => { ringkas.ulangi(); hasil.ulangi(); }}>{hasil.galat || ringkas.galat}</Pesan>}
      {hasil.memuat && !hasil.data && <Memuat teks="Mencari formasi…" />}

      {kosongTotal ? (
        <Kartu aksen style={{ gap: JARAK.m }}>
          <Judul tingkat={2}>Data formasi sedang kami siapkan</Judul>
          <Teks redup>Sementara itu, daftar formasi lengkap bisa dicek langsung di portal resmi SSCASN BKN.</Teks>
          <Tombol label="Buka daftar formasi SSCASN ↗" onPress={() => Linking.openURL(SSCASN)} />
        </Kartu>
      ) : hasil.data && (
        <View style={{ gap: JARAK.m }}>
          <View style={{ gap: 2 }}>
            <Judul tingkat={2}>{saring.q ? `Hasil pencarian “${saring.q}”` : 'Semua formasi'}</Judul>
            <Teks kecil redup>{TAHUN} · {total.toLocaleString('id-ID')} formasi sesuai filter{daftar.length ? ` · menampilkan 1–${daftar.length}` : ''}</Teks>
          </View>
          {daftar.length === 0 && (
            <Pesan jenis="info">Belum ada formasi yang cocok. Coba kata lain, misalnya nama jurusan tanpa jenjang, atau hapus filter.</Pesan>
          )}
          {barisKartu.map((b, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: JARAK.m }}>
              {b.map((f) => <KartuFormasi key={f.id} f={f} style={{ flex: 1 }} />)}
              {b.length < kolom && <View style={{ flex: 1 }} />}
            </View>
          ))}
          {daftar.length < total && <Tombol jenis="kedua" label="Tampilkan lebih banyak" memuat={memuatLagi} onPress={lagi} />}
        </View>
      )}

      <Teks kecil redup>
        Data dihimpun dari SSCASN BKN dan pengumuman resmi tiap instansi{r?.diperbarui ? `, diperbarui ${new Date(r.diperbarui).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}. Syarat dan kuota bisa berubah, jadi selalu cek ulang di SSCASN sebelum mendaftar. Pasti ASN tidak berafiliasi dengan BKN.
      </Teks>
      {!sesi && (
        <Kartu style={{ gap: JARAK.s }}>
          <Judul tingkat={3}>Formasi sudah ketemu? Saatnya latihan SKD</Judul>
          <Teks redup>Semua formasi CPNS harus lolos SKD dulu. Coba tryout gratis dan lihat subtes mana yang perlu dikejar.</Teks>
          <Link href="/daftar" asChild><Tombol label="Buat akun gratis" /></Link>
        </Kartu>
      )}
    </Layar>
  );
}
