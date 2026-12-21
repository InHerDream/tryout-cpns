import { judulAspek, type Soal } from '@siapasn/inti';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GambarOpsi, GambarSoalFigural } from '@/komponen/Figural';
import { Judul, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { api, type IsiPercobaan } from '@/lib/api';
import { pesanGalat } from '@/lib/supabase';
import { HURUF, JARAK, LEBAR_MAKS, useTema } from '@/lib/tema';

const fmt = (d: number) => `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`;
const kursor = Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null;

export default function Ujian() {
  const { pid } = useLocalSearchParams<{ pid: string }>();
  const router = useRouter();
  const { w } = useTema();
  const inset = useSafeAreaInsets();

  const [isi, setIsi] = useState<IsiPercobaan | null>(null);
  const [galatMuat, setGalatMuat] = useState('');
  const [idx, setIdx] = useState(0);
  const [jawaban, setJawaban] = useState<Record<string, string>>({});
  const [ragu, setRagu] = useState<Record<string, boolean>>({});
  const [sisa, setSisa] = useState(0);
  const [gagalSimpan, setGagalSimpan] = useState(false);
  const [panel, setPanel] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [mengirim, setMengirim] = useState(false);
  const [deskripsi, setDeskripsi] = useState(false);

  const selisih = useRef(0);
  const waktu = useRef<Record<string, number>>({});
  const masuk = useRef(0);
  const selesaiRef = useRef(false);
  const antrean = useRef<Record<string, { huruf: string | null; ragu: boolean }>>({});

  const terapkan = useCallback((d: IsiPercobaan) => {
    setGalatMuat('');
    if (d.percobaan.status === 'selesai') { router.replace({ pathname: '/hasil/[pid]', params: { pid } }); return; }
    selisih.current = new Date(d.percobaan.sekarang).getTime() - Date.now();
    waktu.current = { ...d.percobaan.waktu };
    setJawaban(d.percobaan.jawaban);
    setRagu(d.percobaan.ragu);
    setIsi(d);
    const kosong = d.soal.findIndex((q) => !d.percobaan.jawaban[q.id]);
    setIdx(kosong >= 0 ? kosong : 0);
    masuk.current = Date.now();
  }, [pid, router]);

  const muat = useCallback(
    () => api.isi(pid).then(terapkan, (e) => setGalatMuat(pesanGalat(e))),
    [pid, terapkan],
  );

  useEffect(() => {
    let aktif = true;
    api.isi(pid).then((d) => { if (aktif) terapkan(d); }, (e) => { if (aktif) setGalatMuat(pesanGalat(e)); });
    return () => { aktif = false; };
  }, [pid, terapkan]);

  const soal: Soal | undefined = isi?.soal[idx];

  // Detik yang dihabiskan di soal aktif, ditambahkan saat berpindah soal.
  function catatWaktu() {
    if (!soal) return 0;
    const t = (waktu.current[soal.id] ?? 0) + (Date.now() - masuk.current) / 1000;
    waktu.current[soal.id] = t;
    masuk.current = Date.now();
    return t;
  }

  async function kirim(kode: string, huruf: string | null, r: boolean) {
    antrean.current[kode] = { huruf, ragu: r };
    try {
      await api.simpan(pid, kode, huruf, r, waktu.current[kode] ?? 0);
      if (antrean.current[kode]?.huruf === huruf) delete antrean.current[kode];
      if (Object.keys(antrean.current).length === 0) setGagalSimpan(false);
    } catch { setGagalSimpan(true); }
  }

  async function kirimUlangAntrean() {
    for (const [kode, v] of Object.entries(antrean.current)) await kirim(kode, v.huruf, v.ragu);
  }

  function pilih(h: string) {
    if (!soal) return;
    const baru = jawaban[soal.id] === h ? null : h;
    setJawaban((j) => { const n = { ...j }; if (baru) n[soal.id] = baru; else delete n[soal.id]; return n; });
    catatWaktu();
    kirim(soal.id, baru, !!ragu[soal.id]);
  }

  function ubahRagu() {
    if (!soal) return;
    const baru = !ragu[soal.id];
    setRagu((r) => { const n = { ...r }; if (baru) n[soal.id] = true; else delete n[soal.id]; return n; });
    catatWaktu();
    kirim(soal.id, jawaban[soal.id] ?? null, baru);
  }

  function pindah(i: number) {
    if (!isi || i < 0 || i >= isi.soal.length) return;
    if (soal) { catatWaktu(); kirim(soal.id, jawaban[soal.id] ?? null, !!ragu[soal.id]); }
    setIdx(i); setDeskripsi(false);
  }

  const selesaikan = useCallback(async () => {
    if (selesaiRef.current) return;
    selesaiRef.current = true;
    setMengirim(true);
    try {
      if (soal) { catatWaktu(); await kirim(soal.id, jawaban[soal.id] ?? null, !!ragu[soal.id]); }
      await kirimUlangAntrean();
      await api.selesaikan(pid);
      router.replace({ pathname: '/hasil/[pid]', params: { pid } });
    } catch (e) {
      selesaiRef.current = false;
      setMengirim(false);
      setGalatMuat(pesanGalat(e));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pid, soal, jawaban, ragu]);

  // Penghitung waktu dari jam server.
  useEffect(() => {
    if (!isi) return;
    const batas = new Date(isi.percobaan.batas).getTime();
    const tik = () => {
      const d = Math.max(0, Math.round((batas - (Date.now() + selisih.current)) / 1000));
      setSisa(d);
      if (d === 0) selesaikan();
    };
    tik();
    const t = setInterval(tik, 1000);
    return () => clearInterval(t);
  }, [isi, selesaikan]);

  // Pintasan papan ketik di web: A-E memilih, panah berpindah soal.
  useEffect(() => {
    if (Platform.OS !== 'web' || !isi) return;
    const tekan = (e: KeyboardEvent) => {
      if (panel || konfirmasi || (e.target as HTMLElement)?.closest?.('input,textarea')) return;
      const k = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D', 'E'].includes(k) && !e.ctrlKey && !e.metaKey) pilih(k);
      else if (e.key === 'ArrowRight') pindah(idx + 1);
      else if (e.key === 'ArrowLeft') pindah(idx - 1);
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  });

  if (galatMuat && !isi) return <Layar><Pesan ulangi={muat}>{galatMuat}</Pesan></Layar>;
  if (!isi || !soal) return <Layar><Memuat teks="Menyiapkan soal…" /></Layar>;

  const total = isi.soal.length;
  const dijawab = Object.keys(jawaban).length;
  const jumlahRagu = Object.keys(ragu).length;
  const kritis = sisa <= 300;

  return (
    <View style={{ flex: 1, backgroundColor: w.latar }}>
      <View style={[s.status, { backgroundColor: w.latar }]}>
        <View style={s.statusIsi}>
          <Text style={{ fontFamily: HURUF.teksTebal, color: w.tinta }} accessibilityLabel={`${dijawab} dari ${total} soal dijawab`}>{dijawab}/{total} dijawab</Text>
          <Text
            role="timer"
            accessibilityLabel={`Sisa waktu ${Math.floor(sisa / 60)} menit ${sisa % 60} detik`}
            style={{ fontFamily: HURUF.judul, fontSize: 20, color: kritis ? w.buruk : w.tinta, fontVariant: ['tabular-nums'], borderWidth: 2, borderColor: kritis ? w.buruk : w.tinta, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 2 }}
          >
            {fmt(sisa)}
          </Text>
          <Tombol label="Selesai" jenis="kedua" onPress={() => setKonfirmasi(true)} style={{ minHeight: 44 }} />
        </View>
      </View>
      <View style={{ height: 4, backgroundColor: w.bidang }} aria-hidden>
        <View style={{ width: `${(dijawab / total) * 100}%`, height: 4, backgroundColor: w.tinta }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: JARAK.l, alignItems: 'center', paddingBottom: 120 }}>
        <View style={{ width: '100%', maxWidth: LEBAR_MAKS, gap: JARAK.m }}>
          {gagalSimpan && <Pesan ulangi={kirimUlangAntrean}>Sebagian jawaban belum tersimpan ke server karena koneksi terputus.</Pesan>}
          {galatMuat && <Pesan>{galatMuat}</Pesan>}
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: JARAK.s, flexWrap: 'wrap' }}>
            <Judul tingkat={2} style={{ fontSize: 22 }}>Soal {idx + 1}</Judul>
            <Teks kecil redup>dari {total} · {soal.subtes}{soal.subtes === 'TKP' ? '' : ` · ${soal.aspek}`}</Teks>
          </View>
          {soal.subtes === 'TKP' && soal.aspek ? <Judul tingkat={3}>{judulAspek(soal.aspek)}</Judul> : null}
          <Teks selectable>{soal.teks}</Teks>
          {soal.gambar && (
            <View style={{ gap: JARAK.s }}>
              <GambarSoalFigural gambar={soal.gambar} />
              <Tombol label={deskripsi ? 'Sembunyikan deskripsi gambar' : 'Baca deskripsi gambar'} jenis="teks" onPress={() => setDeskripsi((d) => !d)} tekan={deskripsi} />
              {deskripsi && soal.deskripsi && <Teks kecil>{soal.deskripsi}</Teks>}
            </View>
          )}

          <View role="radiogroup" accessibilityLabel={`Pilihan jawaban soal ${idx + 1}`} style={{ gap: JARAK.s }}>
            {soal.opsi.map((o) => {
              const aktif = jawaban[soal.id] === o.huruf;
              return (
                <Pressable
                  key={o.huruf}
                  role="radio"
                  accessibilityState={{ checked: aktif }}
                  aria-checked={aktif}
                  accessibilityLabel={`${o.huruf}. ${o.teks}`}
                  onPress={() => pilih(o.huruf)}
                  style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [s.opsi, { borderColor: aktif ? w.emas : hovered ? w.tinta : w.garis, backgroundColor: w.lembar }, aktif && { borderWidth: 2, padding: JARAK.m - 1 }, pressed && { opacity: 0.8 }, kursor]}
                >
                  <View style={[s.huruf, { backgroundColor: aktif ? w.emas : 'transparent', borderColor: aktif ? w.emas : w.tinta }]}>
                    <Text style={{ fontFamily: HURUF.judul, color: aktif ? w.diEmas : w.tinta }}>{o.huruf}</Text>
                  </View>
                  {o.gambar && soal.gambar
                    ? <GambarOpsi jenis={soal.gambar.jenis} sel={o.gambar} label={o.teks} />
                    : <Teks style={{ flex: 1 }}>{o.teks}</Teks>}
                </Pressable>
              );
            })}
          </View>

          <Pressable
            role="checkbox"
            aria-checked={!!ragu[soal.id]}
            accessibilityState={{ checked: !!ragu[soal.id] }}
            onPress={ubahRagu}
            style={[{ flexDirection: 'row', alignItems: 'center', gap: JARAK.s, minHeight: 44 }, kursor]}
          >
            <View style={[s.kotak, { borderColor: w.ragu, backgroundColor: ragu[soal.id] ? w.ragu : 'transparent' }]}>
              {ragu[soal.id] && <Text style={{ color: w.latar, fontWeight: '700' }}>✓</Text>}
            </View>
            <Teks>Tandai ragu-ragu</Teks>
          </Pressable>
          {Platform.OS === 'web' && <Teks kecil redup>Pintasan: tombol A sampai E untuk memilih, panah kiri dan kanan untuk berpindah soal.</Teks>}
        </View>
      </ScrollView>

      <View style={[s.bawah, { borderColor: w.garis, backgroundColor: w.latar, paddingBottom: JARAK.s + inset.bottom }]}>
        <View style={s.bawahIsi}>
          <Tombol label="Sebelumnya" jenis="kedua" onPress={() => pindah(idx - 1)} nonaktif={idx === 0} style={{ flex: 1 }} />
          <Tombol label={`Soal ${idx + 1}/${total}`} jenis="kedua" onPress={() => setPanel(true)} aksesLabel="Buka daftar nomor soal" style={{ flex: 1 }} />
          {idx === total - 1
            ? <Tombol label="Selesai" onPress={() => setKonfirmasi(true)} style={{ flex: 1 }} />
            : <Tombol label="Berikutnya" onPress={() => pindah(idx + 1)} style={{ flex: 1 }} />}
        </View>
      </View>

      <Modal visible={panel} transparent animationType="slide" onRequestClose={() => setPanel(false)}>
        <Pressable style={s.latarModal} onPress={() => setPanel(false)} accessibilityLabel="Tutup daftar soal" />
        <View style={[s.lembar, { backgroundColor: w.latar, paddingBottom: JARAK.l + inset.bottom }]} role="dialog" aria-modal accessibilityLabel="Daftar nomor soal">
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Judul tingkat={2}>Daftar soal</Judul>
            <Tombol label="Tutup" jenis="teks" onPress={() => setPanel(false)} />
          </View>
          <View style={{ flexDirection: 'row', gap: JARAK.m, flexWrap: 'wrap' }}>
            <Teks kecil redup>Terisi: tinta gelap · Ragu: garis kuning · Aktif: garis tebal</Teks>
          </View>
          {/* 110 nomor tidak muat di lembar setinggi 75% layar, jadi daftar nomor bisa digulir. */}
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.s, paddingBottom: JARAK.s }}>
            {isi.soal.map((q, i) => {
              const isiQ = !!jawaban[q.id];
              const raguQ = !!ragu[q.id];
              return (
                <Pressable
                  key={q.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Soal ${i + 1}${isiQ ? ', terjawab' : ', belum dijawab'}${raguQ ? ', ragu-ragu' : ''}`}
                  onPress={() => { pindah(i); setPanel(false); }}
                  style={[s.nomor, kursor, {
                    backgroundColor: isiQ ? w.tinta : w.latar,
                    borderColor: raguQ ? w.ragu : i === idx ? w.tinta : w.garis,
                    borderWidth: raguQ || i === idx ? 3 : 1,
                  }]}
                >
                  <Text style={{ fontFamily: HURUF.teksTebal, color: isiQ ? w.latar : w.tinta }}>{i + 1}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={konfirmasi} transparent animationType="fade" onRequestClose={() => setKonfirmasi(false)}>
        <View style={[s.latarModal, { justifyContent: 'center', padding: JARAK.l }]}>
          <View style={[s.dialog, { backgroundColor: w.lembar, borderColor: w.tinta }]} role="alertdialog" aria-modal accessibilityLabel="Konfirmasi selesai">
            <Judul tingkat={2}>Selesaikan tryout?</Judul>
            <Teks>
              {total - dijawab > 0 ? `${total - dijawab} soal belum dijawab dan akan bernilai 0. ` : 'Semua soal sudah dijawab. '}
              {jumlahRagu > 0 ? `${jumlahRagu} soal masih ditandai ragu-ragu. ` : ''}
              Jawaban tidak bisa diubah setelah dikirim.
            </Teks>
            <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
              <Tombol label="Kembali ke soal" jenis="kedua" onPress={() => setKonfirmasi(false)} style={{ flexGrow: 1 }} />
              <Tombol label="Kirim jawaban" onPress={selesaikan} memuat={mengirim} style={{ flexGrow: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  status: { paddingHorizontal: JARAK.l, paddingVertical: JARAK.s, alignItems: 'center' },
  statusIsi: { width: '100%', maxWidth: LEBAR_MAKS, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: JARAK.s },
  opsi: { flexDirection: 'row', alignItems: 'center', gap: JARAK.m, borderWidth: 1, borderRadius: 8, padding: JARAK.m, minHeight: 52 },
  huruf: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  kotak: { width: 24, height: 24, borderRadius: 4, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  bawah: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 1, paddingTop: JARAK.s, paddingHorizontal: JARAK.l, alignItems: 'center' },
  bawahIsi: { width: '100%', maxWidth: LEBAR_MAKS, flexDirection: 'row', gap: JARAK.s },
  latarModal: { flex: 1, backgroundColor: 'rgba(10,20,35,0.45)' },
  lembar: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: JARAK.l, gap: JARAK.m, maxHeight: '75%' },
  nomor: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dialog: { width: '100%', maxWidth: 460, alignSelf: 'center', borderRadius: 8, borderWidth: 2, padding: JARAK.l, gap: JARAK.m },
});
