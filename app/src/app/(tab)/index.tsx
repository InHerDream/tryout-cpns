import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { SUBTES } from '@siapasn/inti';
import { Ikon } from '@/komponen/Ikon';
import { Kalender } from '@/komponen/Kalender';
import { GridPaket, KartuPaket, gayaSel } from '@/komponen/KartuPaket';
import { BatangAmbang, Judul, Kartu, Layar, Lembar, Lencana, Memuat, Pesan, Teks, Tombol } from '@/komponen/ui';
import { adalahBundel, api } from '@/lib/api';
import { MEREK } from '@/lib/merek';
import { useSesi } from '@/lib/sesi';
import { sisaHari, useTanggalSkd } from '@/lib/target';
import { JARAK, useTema } from '@/lib/tema';
import { tipsHariIni } from '@/lib/tips';
import { useMuat } from '@/lib/useMuat';

export default function Beranda() {
  const router = useRouter();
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
  const satuan = (data?.paket ?? []).filter((p) => !adalahBundel(p));
  const bisa = (id: string, harga: number) => harga === 0 || !!data?.akses.has(id);
  const urut = [...satuan].sort((a, b) => skorUrut(b) - skorUrut(a) || a.urutan - b.urutan).slice(0, 4);
  function skorUrut(p: (typeof satuan)[number]) { return (bisa(p.id, p.harga) ? 2 : 0) + (data?.dikerjakan.has(p.id) ? 0 : 1); }
  const lemah = data?.terakhir?.hasil ? SUBTES.filter((s) => !data.terakhir!.hasil![s].lolos) : [];

  return (
    <Layar>
      <View style={{ gap: JARAK.xs }}>
        <Judul>Halo{profil?.nama ? `, ${profil.nama}` : ''}</Judul>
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

      <View style={{ flexDirection: lebar ? 'row' : 'column', gap: JARAK.m }}>
        <HitungMundur lebar={lebar} />
        <KartuTips lebar={lebar} />
      </View>

      <Kartu style={{ flexDirection: lebar ? 'row' : 'column', alignItems: lebar ? 'center' : 'stretch', gap: JARAK.m }}>
        <View style={{ flex: lebar ? 1 : undefined, gap: 2 }}>
          <Judul tingkat={3}>Formasi CPNS 2026</Judul>
          <Teks redup>Cari formasi sesuai jurusan, instansi, atau lokasi incaranmu.</Teks>
        </View>
        <Tombol jenis="kedua" label="Cari formasi" onPress={() => router.push('/formasi')} />
      </Kartu>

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

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: JARAK.s }}>
        <Judul tingkat={2}>Paket tryout</Judul>
        {satuan.length > urut.length && <Tombol label="Lihat semua" jenis="teks" onPress={() => router.push('/paket')} />}
      </View>
      {memuat && !data && <Memuat teks="Memuat daftar paket…" />}
      {galat && <Pesan ulangi={ulangi}>{galat}</Pesan>}
      {data && satuan.length === 0 && <Pesan jenis="info">Belum ada paket yang terbit. Paket baru akan muncul di sini.</Pesan>}
      <GridPaket lebar={lebar}>
        {urut.map((p) => <KartuPaket key={p.id} p={p} style={gayaSel(lebar)} dimiliki={bisa(p.id, p.harga)} />)}
      </GridPaket>
      {!!data && data.paket.some(adalahBundel) && (
        <Tombol label="Hemat dengan bundel 5 paket" jenis="kedua" onPress={() => router.push('/paket')} />
      )}
      <Teks kecil redup style={{ marginTop: JARAK.l }}>{MEREK.disclaimer}</Teks>
    </Layar>
  );
}

// Hitung mundur ke tanggal SKD pilihan peserta. Disimpan di perangkat ini saja.
function HitungMundur({ lebar }: { lebar: boolean }) {
  const { w } = useTema();
  const { tanggal, siap, simpan } = useTanggalSkd();
  const [ubah, setUbah] = useState(false);
  const [pilihan, setPilihan] = useState<Date | null>(null);
  const [galat, setGalat] = useState('');
  if (!siap) return <View style={lebar ? { flex: 1 } : undefined} />;
  const isi = !tanggal || ubah;
  function kirim() {
    if (!pilihan) { setGalat('Pilih tanggal SKD di kalender dulu.'); return; }
    setGalat(''); setUbah(false); void simpan(pilihan);
  }
  const sisa = tanggal ? sisaHari(tanggal) : 0;
  return (
    <Kartu style={lebar ? { flex: 1 } : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.s }}>
        <Ikon nama="kalender" warna={w.tinta} ukuran={20} />
        <Teks tebal>Hitung mundur SKD</Teks>
      </View>
      {isi ? (
        <>
          <Teks redup>Kapan jadwal SKD-mu? Isi perkiraan tanggalnya untuk melihat sisa hari belajar.</Teks>
          <Teks tebal>{pilihan ? `Tanggal SKD: ${pilihan.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}` : 'Tanggal SKD: ketuk tanggal di kalender'}</Teks>
          <Kalender nilai={pilihan} onPilih={(d) => { setPilihan(d); setGalat(''); }} />
          {galat ? <Teks kecil warna={w.buruk}>{galat}</Teks> : null}
          <View style={{ flexDirection: 'row', gap: JARAK.s }}>
            <Tombol label="Simpan" jenis={pilihan ? 'utama' : 'kedua'} onPress={kirim} style={{ flexGrow: 1 }} />
            {tanggal && <Tombol label="Batal" jenis="teks" onPress={() => { setUbah(false); setGalat(''); }} />}
          </View>
        </>
      ) : (
        <>
          <Judul style={{ fontSize: 40, lineHeight: 46 }}>{sisa > 0 ? sisa : sisa === 0 ? 'Hari ini' : 'Selesai'}{sisa > 0 && <Teks redup> hari lagi</Teks>}</Judul>
          <Teks redup>
            {sisa >= 0 ? `SKD ${tanggal!.toLocaleDateString('id-ID', { dateStyle: 'long' })}.` : 'Tanggal SKD sudah lewat. Semoga hasilnya baik.'}
            {sisa > 0 && ` Sekitar ${Math.max(1, Math.floor(sisa / 7))} pekan, cukup untuk ${Math.max(1, Math.floor(sisa / 3))} tryout bila satu tryout tiap tiga hari.`}
          </Teks>
          <Tombol label="Ubah tanggal" jenis="teks" onPress={() => { setPilihan(tanggal); setUbah(true); }} style={{ alignSelf: 'flex-start' }} />
        </>
      )}
    </Kartu>
  );
}

function KartuTips({ lebar }: { lebar: boolean }) {
  const { w } = useTema();
  const t = tipsHariIni();
  return (
    <View style={{ ...(lebar ? { flex: 1 } : {}), borderRadius: 8, padding: JARAK.l, gap: JARAK.s, backgroundColor: w.lembut, borderWidth: 1, borderColor: w.garis }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: JARAK.s }}>
        <Ikon nama="lampu" warna={w.tinta} ukuran={20} />
        <Teks tebal style={{ flex: 1 }}>Tips hari ini</Teks>
        <Lencana teks={t.subtes} />
      </View>
      <Judul tingkat={3}>{t.judul}</Judul>
      <Teks redup>{t.isi}</Teks>
    </View>
  );
}
