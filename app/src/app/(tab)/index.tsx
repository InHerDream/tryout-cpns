import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { SUBTES } from '@siapasn/inti';
import { Ikon } from '@/komponen/Ikon';
import { GridPaket, KartuPaket, gayaSel } from '@/komponen/KartuPaket';
import { BatangAmbang, Judul, Kartu, Layar, Lembar, Lencana, Memuat, Pesan, Teks, Tombol, UbinIkon, bayangan, gradasi } from '@/komponen/ui';
import { adalahBundel, adalahReguler, api } from '@/lib/api';
import { MEREK } from '@/lib/merek';
import { useSesi } from '@/lib/sesi';
import { SKD_MULAI_WIB, SKD_SELESAI, sisaHari, sisaWaktu } from '@/lib/target';
import { HURUF, JARAK, RADIUS, useTema } from '@/lib/tema';
import { tipsHariIni } from '@/lib/tips';
import { useMuat } from '@/lib/useMuat';

export default function Beranda() {
  const router = useRouter();
  const { w } = useTema();
  const { profil } = useSesi();
  const { width } = useWindowDimensions();
  const lebar = width >= 700;
  const { data, galat, memuat, ulangi } = useMuat(async () => {
    const [paket, akses, riwayat] = await Promise.all([api.daftarPaket(), api.aksesSaya(), api.riwayat()]);
    const berjalan = riwayat.find((r) => r.status === 'berjalan' && new Date(r.batas) > new Date());
    const terakhir = riwayat.find((r) => r.status === 'selesai' && r.hasil);
    const dikerjakan = new Set(riwayat.map((r) => r.paket_id));
    return { paket, akses, berjalan, terakhir, dikerjakan };
  });
  // Paket di beranda: yang bisa dikerjakan dan belum pernah dicoba lebih dulu, lalu sisanya.
  const satuan = (data?.paket ?? []).filter(adalahReguler);
  const bisa = (id: string, harga: number) => harga === 0 || !!data?.akses.has(id);
  const urut = [...satuan].sort((a, b) => skorUrut(b) - skorUrut(a) || a.urutan - b.urutan).slice(0, 4);
  function skorUrut(p: (typeof satuan)[number]) { return (bisa(p.id, p.harga) ? 2 : 0) + (data?.dikerjakan.has(p.id) ? 0 : 1); }
  const lemah = data?.terakhir?.hasil ? SUBTES.filter((s) => !data.terakhir!.hasil![s].lolos) : [];

  return (
    <Layar>
      <View style={{ gap: JARAK.xs }}>
        <Teks kecil tebal warna={w.emasTua}>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</Teks>
        <Judul style={{ fontSize: 28, lineHeight: 34 }}>Halo{profil?.nama ? `, ${profil.nama.split(' ')[0]}` : ''} 👋</Judul>
        <Teks redup>Lanjutkan persiapan SKD-mu hari ini.</Teks>
      </View>

      {data?.berjalan && (
        <Kartu aksen>
          <Lencana teks="Sedang berjalan" nada="emas" />
          <Judul tingkat={3}>{data.berjalan.paket?.judul ?? 'Tryout'}</Judul>
          <Teks redup>Waktunya terus berkurang walau aplikasi ditutup.</Teks>
          <Tombol label="Lanjutkan tryout" onPress={() => router.push({ pathname: '/ujian/[pid]', params: { pid: data.berjalan!.id } })} />
        </Kartu>
      )}

      <View style={{ flexDirection: lebar ? 'row' : 'column', gap: JARAK.l }}>
        <HitungMundur lebar={lebar} />
        <View style={{ flex: lebar ? 1 : undefined, gap: JARAK.l }}>
          <KartuTips />
          <Kartu style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.m }}>
            <UbinIkon nada="navy"><Ikon nama="cari" warna={w.diNavy} ukuran={20} /></UbinIkon>
            <View style={{ flex: 1, gap: 2 }}>
              <Judul tingkat={3}>Formasi CPNS 2026</Judul>
              <Teks kecil redup>Cari sesuai jurusan, instansi, atau lokasi.</Teks>
            </View>
            <Tombol jenis="kedua" label="Cari" aksesLabel="Cari formasi" onPress={() => router.push('/formasi')} style={{ minHeight: 42, paddingHorizontal: JARAK.l }} />
          </Kartu>
        </View>
      </View>

      {data?.terakhir?.hasil && (() => {
        const t = data.terakhir; const h = t.hasil!;
        return (
          <Lembar
            judul="Skor terakhir"
            keterangan={t.paket?.judul ?? undefined}
            kaki={
              <View style={{ flexDirection: 'row', gap: JARAK.s, flexWrap: 'wrap' }}>
                <Tombol label="Buka hasil dan pembahasan" jenis="kedua" onPress={() => router.push({ pathname: '/hasil/[pid]', params: { pid: t.id } })} style={{ flexGrow: 1 }} />
                <Tombol label="Lihat progres" jenis="kedua" onPress={() => router.push('/progres')} style={{ flexGrow: 1 }} />
              </View>
            }
          >
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: JARAK.s, flexWrap: 'wrap' }}>
              <Judul style={{ fontSize: 40, lineHeight: 46 }}>{h.total}<Teks redup> / {h.maksTotal}</Teks></Judul>
              <Lencana teks={h.lolosSemua ? 'Lolos ambang batas' : 'Belum lolos'} nada={h.lolosSemua ? 'ok' : 'buruk'} />
            </View>
            {SUBTES.map((s) => <BatangAmbang key={s} ringkas label={s} {...h[s]} />)}
            {lemah.length > 0 && <Teks kecil redup>Kejar dulu {lemah.join(' dan ')} sebelum tryout berikutnya.</Teks>}
          </Lembar>
        );
      })()}

      {data && !data.terakhir && !data.berjalan && (
        <Kartu>
          <Judul tingkat={3}>Mulai dari tryout gratis</Judul>
          <Teks redup>Kerjakan paket pengenalan untuk merasakan tingkat soal, lalu lihat subtes mana yang perlu dikejar.</Teks>
        </Kartu>
      )}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: JARAK.s, marginTop: JARAK.s }}>
        <Judul tingkat={2}>Paket tryout</Judul>
        {satuan.length > urut.length && <Tombol label="Lihat semua" jenis="teks" onPress={() => router.push('/paket')} />}
      </View>
      {memuat && !data && <Memuat teks="Memuat daftar paket…" />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data && satuan.length === 0 && <Pesan jenis="info">Belum ada paket yang terbit. Paket baru akan muncul di sini.</Pesan>}
      <GridPaket lebar={lebar}>
        {urut.map((p) => <KartuPaket key={p.id} p={p} style={gayaSel(lebar)} dimiliki={bisa(p.id, p.harga)} />)}
      </GridPaket>
      {!!data && data.paket.some((p) => adalahBundel(p) && p.dijual) && (
        <Tombol label="Hemat dengan bundel atau Intensif" jenis="kedua" onPress={() => router.push('/paket')} />
      )}
      <Teks kecil redup style={{ marginTop: JARAK.l }}>{MEREK.disclaimer}</Teks>
    </Layar>
  );
}

// Hitung mundur ke hari pertama SKD CPNS 2026 (2 Februari 2027), sama untuk semua peserta.
function HitungMundur({ lebar }: { lebar: boolean }) {
  const { w } = useTema();
  const [kini, setKini] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setKini(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = sisaWaktu(SKD_MULAI_WIB, kini);
  const berjalan = s.total <= 0 && sisaHari(SKD_SELESAI) >= 0;
  const pekan = Math.floor(s.hari / 7);
  const dua = (n: number) => String(n).padStart(2, '0');
  const unit: [string, string][] = [[String(s.hari), 'Hari'], [dua(s.jam), 'Jam'], [dua(s.menit), 'Menit'], [dua(s.detik), 'Detik']];
  return (
    <View style={[{ flex: lebar ? 1.15 : undefined, borderRadius: RADIUS.besar, padding: JARAK.xl, gap: JARAK.m, overflow: 'hidden' },
      gradasi(w.navy2, w.navy, 150), bayangan(w.bayangan2)]}>
      <View pointerEvents="none" style={{ position: 'absolute', right: -60, top: -70, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(226,174,86,0.18)' }} />
      <View pointerEvents="none" style={{ position: 'absolute', right: 30, bottom: -90, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.05)' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.s }}>
        <Ikon nama="kalender" warna={w.emas} ukuran={20} />
        <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 15, color: '#ffffff' }}>Menuju SKD CPNS 2026</Text>
      </View>
      {s.total > 0 ? (
        <>
          <View accessible accessibilityLabel={`${s.hari} hari ${s.jam} jam ${s.menit} menit lagi`}
            style={{ flexDirection: 'row', gap: JARAK.s }}>
            {unit.map(([angka, label], i) => (
              <View key={label} style={[{ flex: 1, alignItems: 'center', paddingVertical: JARAK.m, borderRadius: 16 },
                i === 0 ? [gradasi('#efc06a', '#dca244'), bayangan('0px 10px 20px -12px rgba(0,0,0,0.6)')] : { backgroundColor: 'rgba(255,255,255,0.10)' }]}>
                <Text style={{ fontFamily: HURUF.judul, fontSize: 30, lineHeight: 36, color: i === 0 ? w.diEmas : '#ffffff', fontVariant: ['tabular-nums'] }}>{angka}</Text>
                <Text style={{ fontFamily: HURUF.teksTebal, fontSize: 12, color: i === 0 ? w.diEmas : '#ffffff', opacity: 0.85 }}>{label}</Text>
              </View>
            ))}
          </View>
          <Teks warna="#e6edf5">
            SKD dimulai <Teks tebal warna="#ffffff">Selasa, 2 Februari 2027</Teks>.
            {pekan >= 1 ? ` Masih ada sekitar ${pekan} pekan, cukup untuk ${Math.max(1, pekan * 2)} tryout bila latihan dua kali sepekan. Kamu pasti bisa!` : ' Tinggal beberapa hari, fokus ke subtes terlemahmu. Semangat!'}
          </Teks>
        </>
      ) : (
        <Teks warna="#e6edf5">{berjalan ? 'SKD sedang berlangsung (2 sampai 21 Februari 2027). Cek jadwal dan lokasi ujianmu di SSCASN. Semoga lancar!' : 'SKD CPNS 2026 sudah selesai. Semoga hasilnya baik.'}</Teks>
      )}
      <Teks kecil warna="#b8c6d6">Jadwal SKD 2 sampai 21 Februari 2027. Tanggal ujianmu sendiri diumumkan di SSCASN.</Teks>
    </View>
  );
}

function KartuTips() {
  const { w } = useTema();
  const t = tipsHariIni();
  return (
    <Kartu nada="emas" style={{ gap: JARAK.s }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.s }}>
        <UbinIkon ukuran={34} nada="lembut"><Ikon nama="lampu" warna={w.emasTua} ukuran={18} /></UbinIkon>
        <Teks tebal style={{ flex: 1 }}>Tips hari ini</Teks>
        <Lencana teks={t.subtes} nada="emas" />
      </View>
      <Judul tingkat={3}>{t.judul}</Judul>
      <Teks redup>{t.isi}</Teks>
    </Kartu>
  );
}
