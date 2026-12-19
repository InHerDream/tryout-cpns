import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Garis, Isian, Judul, Kartu, Layar, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { admin, type SoalAdmin } from '@/lib/admin';
import type { Paket } from '@/lib/api';
import { pesanGalat } from '@/lib/supabase';
import { JARAK, useTema } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

type Pesan_ = { jenis: 'ok' | 'galat'; teks: string } | null;

function EditorSoal({ awal, selesai }: { awal: SoalAdmin; selesai: () => void }) {
  const [s, setS] = useState<SoalAdmin>(awal);
  const [teksBahas, setTeksBahas] = useState(JSON.stringify(awal.pembahasan, null, 2));
  const [pesan, setPesan] = useState<Pesan_>(null);
  const [sibuk, setSibuk] = useState(false);

  async function simpan() {
    let pembahasan: Record<string, unknown>;
    try { pembahasan = JSON.parse(teksBahas); } catch { setPesan({ jenis: 'galat', teks: 'Pembahasan harus JSON yang valid.' }); return; }
    if (s.subtes !== 'TKP' && !['A', 'B', 'C', 'D', 'E'].includes(s.kunci ?? '')) { setPesan({ jenis: 'galat', teks: 'Kunci harus A sampai E.' }); return; }
    if (s.subtes === 'TKP' && new Set(s.opsi.map((o) => o.skor)).size !== 5) { setPesan({ jenis: 'galat', teks: 'Skor opsi TKP harus 1 sampai 5, masing-masing sekali.' }); return; }
    setSibuk(true);
    try { await admin.simpanSoal({ ...s, pembahasan }); setPesan({ jenis: 'ok', teks: 'Soal tersimpan.' }); selesai(); }
    catch (e) { setPesan({ jenis: 'galat', teks: pesanGalat(e) }); } finally { setSibuk(false); }
  }

  const ubahOpsi = (i: number, isi: Partial<SoalAdmin['opsi'][number]>) =>
    setS({ ...s, opsi: s.opsi.map((o, j) => (j === i ? { ...o, ...isi } : o)) });

  return (
    <View style={{ gap: JARAK.m }}>
      <Isian label="Teks soal" value={s.teks} onChangeText={(teks) => setS({ ...s, teks })} multiline />
      {[...s.opsi].sort((a, b) => a.huruf.localeCompare(b.huruf)).map((o) => {
        const i = s.opsi.indexOf(o);
        return (
          <View key={o.huruf} style={{ gap: JARAK.xs }}>
            <Isian label={`Opsi ${o.huruf}`} value={o.teks} onChangeText={(teks) => ubahOpsi(i, { teks })} multiline style={{ minHeight: 60 }} />
            {s.subtes === 'TKP' && (
              <Isian label={`Skor opsi ${o.huruf} (1-5)`} value={String(o.skor ?? '')} keyboardType="number-pad"
                onChangeText={(t) => ubahOpsi(i, { skor: Number(t) || null })} />
            )}
          </View>
        );
      })}
      {s.subtes !== 'TKP' && <Isian label="Kunci jawaban" value={s.kunci ?? ''} maxLength={1} autoCapitalize="characters" onChangeText={(k) => setS({ ...s, kunci: k.toUpperCase() })} />}
      <Isian label="Pembahasan (JSON)" value={teksBahas} onChangeText={setTeksBahas} multiline autoCapitalize="none" style={{ minHeight: 200, fontFamily: 'monospace', fontSize: 13 }} />
      {pesan && <Pesan jenis={pesan.jenis}>{pesan.teks}</Pesan>}
      <View style={{ flexDirection: 'row', gap: JARAK.s }}>
        <Tombol label="Tutup" jenis="kedua" onPress={selesai} style={{ flex: 1 }} />
        <Tombol label="Simpan soal" onPress={simpan} memuat={sibuk} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

export default function UbahPaket() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { w } = useTema();
  const muat = useMuat(async () => ({ paket: await admin.paket(id), soal: await admin.soal(id) }), [id]);
  const [p, setP] = useState<Paket | null>(null);
  const [harga, setHarga] = useState('');
  const [menit, setMenit] = useState('');
  const [produk, setProduk] = useState('');
  const [pesan, setPesan] = useState<Pesan_>(null);
  const [sibuk, setSibuk] = useState('');
  const [impor, setImpor] = useState('');
  const [edit, setEdit] = useState<string | null>(null);

  // Isi formulir saat paket pertama kali dimuat. Memuat ulang daftar soal tidak menghapus isian yang belum disimpan.
  const [asal, setAsal] = useState<Paket | null>(null);
  const dariServer = muat.data?.paket ?? null;
  if (dariServer && dariServer.id !== asal?.id) {
    setAsal(dariServer); setP(dariServer); setHarga(String(dariServer.harga));
    setMenit(String(Math.round(dariServer.durasi_detik / 60))); setProduk(dariServer.produk_toko ?? '');
  }

  if (muat.memuat && !muat.data) return <Layar><Memuat /></Layar>;
  if (muat.galat) return <Layar><Pesan ulangi={muat.ulangi}>{muat.galat}</Pesan></Layar>;
  if (!p) return <Layar><Memuat /></Layar>;
  const soal = muat.data!.soal;

  async function simpan(terbit = p!.terbit) {
    const h = Number(harga); const m = Number(menit);
    if (!Number.isInteger(h) || h < 0) { setPesan({ jenis: 'galat', teks: 'Harga harus angka rupiah tanpa titik, 0 untuk gratis.' }); return; }
    if (!Number.isInteger(m) || m < 1 || m > 240) { setPesan({ jenis: 'galat', teks: 'Durasi 1 sampai 240 menit.' }); return; }
    const pt = produk.trim();
    if (pt && !/^[a-z0-9_.]{3,100}$/.test(pt)) { setPesan({ jenis: 'galat', teks: 'ID produk toko hanya huruf kecil, angka, titik, dan garis bawah (3 sampai 100 karakter).' }); return; }
    if (terbit && soal.length === 0) { setPesan({ jenis: 'galat', teks: 'Isi soal dulu sebelum menerbitkan paket.' }); return; }
    setSibuk('simpan'); setPesan(null);
    try {
      const baru = await admin.simpanPaket({ id: p!.id, judul: p!.judul, deskripsi: p!.deskripsi, catatan: p!.catatan, harga: h, durasi_detik: m * 60, terbit, urutan: p!.urutan, produk_toko: pt || null });
      setP(baru); setPesan({ jenis: 'ok', teks: terbit ? 'Tersimpan dan terbit.' : 'Tersimpan.' });
    } catch (e) { setPesan({ jenis: 'galat', teks: pesanGalat(e) }); } finally { setSibuk(''); }
  }

  async function imporSoal() {
    let data: unknown;
    try { data = JSON.parse(impor); } catch { setPesan({ jenis: 'galat', teks: 'Teks impor bukan JSON yang valid.' }); return; }
    setSibuk('impor'); setPesan(null);
    try { const n = await admin.impor(p!.id, data); setPesan({ jenis: 'ok', teks: `${n} soal diimpor.` }); setImpor(''); muat.ulangi(); }
    catch (e) { setPesan({ jenis: 'galat', teks: pesanGalat(e) }); } finally { setSibuk(''); }
  }

  return (
    <Layar>
      <Judul>{p.judul}</Judul>
      <Teks kecil redup>Kode {p.id} · {p.terbit ? 'Terbit' : 'Draf'} · {soal.length} soal</Teks>
      {pesan && <Pesan jenis={pesan.jenis}>{pesan.teks}</Pesan>}
      <Isian label="Judul" value={p.judul} onChangeText={(judul) => setP({ ...p, judul })} />
      <Isian label="Deskripsi" value={p.deskripsi} onChangeText={(deskripsi) => setP({ ...p, deskripsi })} multiline style={{ minHeight: 80 }} />
      <Isian label="Harga (rupiah, 0 = gratis)" value={harga} onChangeText={setHarga} keyboardType="number-pad" />
      <Isian
        label="ID produk di App Store dan Google Play"
        petunjuk="Kosongkan jika paket tidak dijual di aplikasi. Buat produk sekali beli (non-consumable) dengan ID yang sama persis di kedua toko. Harga di aplikasi mengikuti harga yang diatur di toko."
        value={produk} onChangeText={setProduk} autoCapitalize="none" autoCorrect={false} placeholder="paket.tryout.02"
      />
      <Isian label="Durasi (menit)" value={menit} onChangeText={setMenit} keyboardType="number-pad" />
      <Isian label="Catatan di halaman paket" value={p.catatan} onChangeText={(catatan) => setP({ ...p, catatan })} />
      <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
        <Tombol label="Simpan" onPress={() => simpan()} memuat={sibuk === 'simpan'} style={{ flexGrow: 1 }} />
        <Tombol label={p.terbit ? 'Jadikan draf' : 'Terbitkan'} jenis="kedua" onPress={() => simpan(!p.terbit)} style={{ flexGrow: 1 }} />
      </View>

      <Garis />
      <Judul tingkat={2}>Soal</Judul>
      {soal.length === 0 && <Pesan jenis="info">Paket ini belum punya soal. Impor dari JSON di bawah.</Pesan>}
      {soal.map((q) => (
        <Kartu key={q.id}>
          {edit === q.id ? <EditorSoal awal={q} selesai={() => { setEdit(null); muat.ulangi(); }} /> : (
            <Pressable accessibilityRole="button" accessibilityLabel={`Ubah soal ${q.urutan}`} onPress={() => setEdit(q.id)} style={{ gap: 4 }}>
              <Teks tebal>{q.urutan}. {q.kode} · {q.subtes} · {q.aspek}</Teks>
              <Teks numberOfLines={2} redup>{q.teks}</Teks>
              <Teks kecil warna={w.tinta} style={{ textDecorationLine: 'underline' }}>Ubah soal</Teks>
            </Pressable>
          )}
        </Kartu>
      ))}

      <Garis />
      <Judul tingkat={2}>Impor soal dari JSON</Judul>
      <Teks redup>Menimpa semua soal paket ini. Formatnya sama dengan data prototipe (lihat PANDUAN-SETUP.md). Ditolak jika paket sudah pernah dikerjakan peserta.</Teks>
      <Isian label="JSON soal" value={impor} onChangeText={setImpor} multiline autoCapitalize="none" placeholder='[{"id":"TWK-01","subtes":"TWK", ...}]' style={{ minHeight: 160, fontFamily: 'monospace', fontSize: 13 }} />
      <Tombol label="Impor dan ganti semua soal" jenis="kedua" onPress={imporSoal} memuat={sibuk === 'impor'} nonaktif={!impor.trim()} />
    </Layar>
  );
}
