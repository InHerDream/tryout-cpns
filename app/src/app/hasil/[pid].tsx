import { diagnosis, LABEL_KATEGORI, rencanaLatihan, SUBTES, type Hasil, type HariLatihan, type Soal, type Subtes } from '@siapasn/inti';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { GambarOpsi, GambarSoalFigural } from '@/komponen/Figural';
import { Garis, Isian, Judul, Kartu, Layar, Lencana, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { api } from '@/lib/api';
import { JARAK, useTema } from '@/lib/tema';
import { useMuat } from '@/lib/useMuat';

const gabung = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')}${xs.length > 2 ? ',' : ''} dan ${xs[xs.length - 1]}`);

function BatangSkor({ subtes, r }: { subtes: Subtes; r: Hasil[Subtes] }) {
  const { w } = useTema();
  const persen = (r.skor / r.maks) * 100;
  const ambang = (r.ambang / r.maks) * 100;
  return (
    <View style={{ gap: 4 }} accessible accessibilityLabel={`${subtes}: skor ${r.skor} dari ${r.maks}, ambang ${r.ambang}, ${r.lolos ? 'lolos' : `kurang ${r.kurang}`}`}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Teks tebal>{subtes}</Teks>
        <Lencana teks={r.lolos ? 'LOLOS' : `KURANG ${r.kurang}`} nada={r.lolos ? 'ok' : 'buruk'} />
      </View>
      <View style={{ height: 14, borderRadius: 7, backgroundColor: w.bidang, overflow: 'visible' }}>
        <View style={{ width: `${persen}%`, height: 14, borderRadius: 7, backgroundColor: r.lolos ? w.ok : w.buruk }} />
        <View style={{ position: 'absolute', left: `${ambang}%`, top: -4, width: 3, height: 22, marginLeft: -1.5, backgroundColor: w.tinta }} />
      </View>
      <Teks kecil redup>Skor {r.skor} dari {r.maks} · ambang {r.ambang}</Teks>
    </View>
  );
}

function Baris({ judul, children }: { judul: string; children: React.ReactNode }) {
  return <View style={{ gap: 2 }}><Teks tebal>{judul}</Teks>{typeof children === 'string' ? <Teks>{children}</Teks> : children}</View>;
}

function Pembahasan({ q, no, dipilih }: { q: Soal; no: number; dipilih: string | null }) {
  const { w } = useTema();
  const [buka, setBuka] = useState(false);
  const p = q.pembahasan ?? {};
  const opsi = (h?: string) => q.opsi.find((o) => o.huruf === h);
  const benar = q.subtes === 'TKP' ? opsi(dipilih ?? undefined)?.skor === 5 : dipilih === q.kunci;
  const status = q.subtes === 'TKP'
    ? `Jawaban Anda: ${dipilih ?? 'kosong'} (skor ${opsi(dipilih ?? undefined)?.skor ?? 0})`
    : `Jawaban Anda: ${dipilih ?? 'kosong'} · Kunci: ${q.kunci}`;
  return (
    <Kartu style={!benar ? { borderLeftWidth: 4, borderLeftColor: w.buruk } : undefined}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.s, alignItems: 'center' }}>
        <Teks tebal>No. {no}</Teks>
        <Teks kecil redup>{q.subtes} · {q.aspek}{q.subaspek ? ` · ${q.subaspek}` : ''}</Teks>
      </View>
      <Teks warna={benar ? undefined : w.buruk} tebal={!benar}>{status}</Teks>
      <Tombol label={buka ? 'Sembunyikan soal' : 'Lihat soal'} jenis="teks" onPress={() => setBuka(!buka)} tekan={buka} style={{ alignSelf: 'flex-start' }} />
      {buka && (
        <View style={{ gap: JARAK.s }}>
          <Teks selectable>{q.teks}</Teks>
          {q.gambar && <GambarSoalFigural gambar={q.gambar} />}
          {q.deskripsi && <Teks kecil><Teks kecil tebal>Deskripsi gambar: </Teks>{q.deskripsi}</Teks>}
          {q.opsi.map((o) => (
            <View key={o.huruf} style={{ flexDirection: 'row', gap: JARAK.s, alignItems: 'center' }}>
              <Teks tebal>{o.huruf}.</Teks>
              {o.gambar && q.gambar ? <GambarOpsi jenis={q.gambar.jenis} sel={o.gambar} label={o.teks} ukuran={48} /> : null}
              <Teks style={{ flex: 1 }}>{o.teks}</Teks>
            </View>
          ))}
        </View>
      )}
      {q.subtes !== 'TKP' && <Teks><Teks tebal>Jawaban benar {q.kunci}: </Teks>{opsi(q.kunci)?.teks}</Teks>}
      {q.subtes === 'TIU' && (
        <>
          <Baris judul="Jalur lengkap">{p.jalurLengkap}</Baris>
          <Baris judul="Jalur tercepat">{p.jalurCepat}</Baris>
          <Baris judul="Pengecoh paling menjebak">{p.pengecohUtama}</Baris>
          <Baris judul="Letak jebakan tiap pengecoh">
            {q.opsi.filter((o) => o.huruf !== q.kunci).map((o) => <Teks key={o.huruf}><Teks tebal>{o.huruf}. </Teks>{o.alasan}</Teks>)}
          </Baris>
          <Baris judul="Kelemahan yang tersingkap">{p.kelemahan}</Baris>
        </>
      )}
      {q.subtes === 'TWK' && (
        <>
          <Baris judul="Konsep atau pasal">{p.dasar}</Baris>
          <Baris judul="Alasan pilihan lain keliru">
            {Object.entries((p.alasanSalah ?? {}) as Record<string, string>).map(([h, t]) => (
              <Teks key={h}><Teks tebal>{h}. </Teks>{t} {opsi(h)?.alasan}</Teks>
            ))}
          </Baris>
          <Baris judul="Kata kunci pemicu">{p.kataKunci}</Baris>
          <View style={{ backgroundColor: w.bidang, borderRadius: 8, padding: JARAK.m }}><Teks><Teks tebal>Untuk dihafal: </Teks>{p.ringkasan}</Teks></View>
        </>
      )}
      {q.subtes === 'TKP' && (
        <>
          {[...q.opsi].sort((a, b) => (b.skor ?? 0) - (a.skor ?? 0)).map((o) => (
            <View key={o.huruf} style={{ flexDirection: 'row', gap: JARAK.s, padding: 6, borderRadius: 6, backgroundColor: o.huruf === dipilih ? w.bidang : 'transparent' }}>
              <Teks tebal>{o.huruf}</Teks>
              <Lencana teks={`Skor ${o.skor}`} nada={o.skor === 5 ? 'ok' : 'netral'} />
              <Teks style={{ flex: 1 }}>{p.alasanSkor?.[o.huruf]}</Teks>
            </View>
          ))}
          <Baris judul={`Pola skor 5 (${q.aspek})`}>{p.polaSkor5}</Baris>
          {!benar && <View style={{ backgroundColor: w.bidang, borderRadius: 8, padding: JARAK.m }}><Teks><Teks tebal>Rumus {q.aspek.toLowerCase()}: </Teks>{p.rumus}</Teks></View>}
        </>
      )}
    </Kartu>
  );
}

export default function HasilTryout() {
  const { pid } = useLocalSearchParams<{ pid: string }>();
  const router = useRouter();
  const { w } = useTema();
  const [bagian, setBagian] = useState<'diagnosis' | 'pembahasan' | null>(null);
  const [tab, setTab] = useState<Subtes>('TWK');
  const [menit, setMenit] = useState('');
  const [rencana, setRencana] = useState<HariLatihan[] | null>(null);
  const [galatRencana, setGalatRencana] = useState('');

  const { data, galat, memuat, ulangi } = useMuat(async () => {
    let p = await api.percobaan(pid);
    // Percobaan yang waktunya sudah habis tetapi belum dikirim dinilai di sini.
    if (p?.status === 'berjalan') {
      if (new Date(p.batas) > new Date()) { router.replace({ pathname: '/ujian/[pid]', params: { pid } }); return null; }
      await api.selesaikan(pid);
      p = await api.percobaan(pid);
    }
    const soal = await api.pembahasan(pid);
    return { p, soal };
  }, [pid]);

  useEffect(() => {
    AsyncStorage.getItem(`bagian:${pid}`).then((b) => { if (b === 'diagnosis' || b === 'pembahasan') setBagian(b); }).catch(() => {});
  }, [pid]);

  const diag = useMemo(() => (data?.p ? diagnosis(data.soal, data.p.jawaban, data.p.waktu) : null), [data]);

  if (memuat && !data) return <Layar><Memuat teks="Menghitung hasil…" /></Layar>;
  if (galat) return <Layar><Pesan ulangi={ulangi}>{galat}</Pesan></Layar>;
  if (!data?.p?.hasil || !diag) return <Layar><Pesan jenis="info">Hasil belum tersedia.</Pesan></Layar>;
  const { p, soal } = data;
  const h = p.hasil!;
  const gagal = SUBTES.filter((s) => !h[s].lolos);
  const nomor = (id: string) => soal.findIndex((q) => q.id === id) + 1;

  function buka(b: 'diagnosis' | 'pembahasan') {
    setBagian(b);
    AsyncStorage.setItem(`bagian:${pid}`, b).catch(() => {});
  }

  function buatRencana() {
    try {
      setRencana(rencanaLatihan(diag!, h, menit.trim() === '' ? NaN : Number(menit)));
      setGalatRencana('');
    } catch (e) { setRencana(null); setGalatRencana((e as Error).message); }
  }

  const maksKat = Math.max(1, ...Object.values(diag.kategori));

  return (
    <Layar>
      <Kartu aksen>
        <Teks redup>Total skor</Teks>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: JARAK.s }}>
          <Judul style={{ fontSize: 40, lineHeight: 46 }}>{h.total}</Judul>
          <Teks redup>/ {h.maksTotal}</Teks>
        </View>
        <Lencana teks={h.lolosSemua ? 'Lolos ambang batas' : 'Belum lolos'} nada={h.lolosSemua ? 'ok' : 'buruk'} />
        <Teks>
          {h.lolosSemua
            ? 'Ketiga subtes melewati ambang batas. Tingkatkan selisih aman, terutama pada subtes dengan persentase terendah.'
            : `Fokus latihan di ${gabung(gagal)}. Satu subtes di bawah ambang batas sudah membuat hasil SKD tidak lolos.`}
        </Teks>
      </Kartu>

      <View style={{ gap: JARAK.l }}>
        {SUBTES.map((s) => <BatangSkor key={s} subtes={s} r={h[s]} />)}
        <Teks kecil redup>Garis tegak menandai ambang batas, disesuaikan dari ketentuan SKD dengan jumlah soal paket ini.</Teks>
      </View>

      <Judul tingkat={2}>Soal yang belum maksimal</Judul>
      {h.salah.length === 0 ? <Pesan jenis="ok">Semua jawaban benar atau bernilai maksimal.</Pesan> : (
        <View style={{ borderWidth: 1, borderColor: w.garis, borderRadius: 10 }}>
          {h.salah.map((s, i) => (
            <View key={s.id} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: JARAK.m, padding: JARAK.m, borderTopWidth: i ? 1 : 0, borderColor: w.garis }}>
              <Teks tebal style={{ minWidth: 56 }}>No. {nomor(s.id)}</Teks>
              <Teks style={{ minWidth: 44 }}>{s.subtes}</Teks>
              <Teks warna={w.buruk}>Anda: {s.dipilih ?? 'Kosong'}</Teks>
              <Teks>{s.subtes === 'TKP' ? `Skor ${s.skorDidapat} (terbaik ${s.terbaik})` : `Kunci: ${s.kunci}`}</Teks>
            </View>
          ))}
        </View>
      )}

      <Garis />
      <Teks>Buka analisis lanjutan:</Teks>
      <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
        <Tombol label="Diagnosis dan rencana latihan" jenis={bagian === 'diagnosis' ? 'utama' : 'kedua'} tekan={bagian === 'diagnosis'} onPress={() => buka('diagnosis')} style={{ flexGrow: 1 }} />
        <Tombol label="Pembahasan soal" jenis={bagian === 'pembahasan' ? 'utama' : 'kedua'} tekan={bagian === 'pembahasan'} onPress={() => buka('pembahasan')} style={{ flexGrow: 1 }} />
      </View>

      {bagian === 'diagnosis' && (
        <View style={{ gap: JARAK.m }}>
          <Judul tingkat={2}>Diagnosis</Judul>
          <Teks>{diag.ringkasan}</Teks>
          {gagal.length > 0 && (
            <Pesan>{`Kelemahan serius: ${gabung(gagal.map((s) => `${s} kurang ${h[s].kurang} poin dari ambang`))}. Ini perlu jadi prioritas sebelum menambah materi lain.`}</Pesan>
          )}
          {Object.entries(diag.kategori).map(([k, n]) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.s }} accessible accessibilityLabel={`${LABEL_KATEGORI[k as keyof typeof LABEL_KATEGORI]}: ${n} soal`}>
              <Teks style={{ width: 150 }}>{LABEL_KATEGORI[k as keyof typeof LABEL_KATEGORI]}</Teks>
              <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: w.bidang }}>
                <View style={{ width: `${(n / maksKat) * 100}%`, height: 10, borderRadius: 5, backgroundColor: w.tinta }} />
              </View>
              <Teks tebal style={{ width: 24, textAlign: 'right' }}>{n}</Teks>
            </View>
          ))}
          <Judul tingkat={3}>Tiga pola kesalahan terbanyak</Judul>
          {diag.polaTeratas.length ? diag.polaTeratas.map((p, i) => <Teks key={p.kode}>{i + 1}. {p.label} ({p.jumlah} soal)</Teks>) : <Teks>Belum ada pola kesalahan.</Teks>}
          <Judul tingkat={3}>Penyimpangan per soal</Judul>
          {diag.butir.map((b) => (
            <View key={b.id} style={{ gap: 2, paddingVertical: 6, borderBottomWidth: 1, borderColor: w.garis }}>
              <Teks tebal>No. {nomor(b.id)} · {b.subtes} · {b.detik} detik</Teks>
              <Teks>{b.dipilih ? `Memilih ${b.dipilih}: ` : ''}{b.penyimpangan} ({LABEL_KATEGORI[b.kategori]})</Teks>
            </View>
          ))}
          <Kartu>
            <Judul tingkat={3}>Rencana latihan 3 hari</Judul>
            <Isian label="Durasi latihan per hari (menit)" value={menit} onChangeText={setMenit} keyboardType="number-pad" inputMode="numeric"
              placeholder="isi menit, misalnya 60" petunjuk="Antara 15 dan 480 menit." galat={galatRencana || undefined} onSubmitEditing={buatRencana} />
            <Tombol label="Buat rencana" onPress={buatRencana} />
            {rencana?.map((r) => (
              <View key={r.hari} style={{ gap: 4, marginTop: JARAK.s }}>
                <Judul tingkat={3}>Hari {r.hari}: {r.fokus}</Judul>
                <Teks kecil redup>{r.catatan}</Teks>
                {r.blok.map((b, i) => <Teks key={i}><Teks tebal>{b.menit} mnt </Teks>{b.kegiatan}</Teks>)}
              </View>
            ))}
          </Kartu>
        </View>
      )}

      {bagian === 'pembahasan' && (
        <View style={{ gap: JARAK.m }}>
          <Judul tingkat={2}>Pembahasan</Judul>
          <View role="tablist" style={{ flexDirection: 'row', gap: JARAK.s }}>
            {SUBTES.map((s) => (
              <Tombol key={s} label={s} jenis={tab === s ? 'utama' : 'kedua'} tekan={tab === s} onPress={() => setTab(s)} style={{ flex: 1 }} />
            ))}
          </View>
          {tab === 'TKP' && <Teks tebal>Skor TKP Anda: {h.TKP.skor} dari {h.TKP.maks}</Teks>}
          {soal.filter((q) => q.subtes === tab).map((q) => (
            <Pembahasan key={q.id} q={q} no={nomor(q.id)} dipilih={p.jawaban[q.id] ?? null} />
          ))}
        </View>
      )}

      <Garis />
      <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
        <Tombol label="Kerjakan ulang paket ini" jenis="kedua" onPress={() => router.push({ pathname: '/paket/[id]', params: { id: p.paket_id } })} style={{ flexGrow: 1 }} />
        <Tombol label="Ke beranda" jenis="kedua" onPress={() => router.replace('/')} style={{ flexGrow: 1 }} />
      </View>
    </Layar>
  );
}
