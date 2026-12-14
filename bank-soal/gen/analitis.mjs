// Pembuat soal TIU verbal penalaran analitis (penyusunan urutan dengan syarat).
// Setiap soal diselesaikan dengan pencarian lengkap, jadi kunci dijamin satu-satunya yang benar.
import { NAMA } from '../lib/alat.mjs';

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const KONTEKS = [
  { n: 5, pembuka: (o) => `Lima pegawai, yaitu ${o}, dijadwalkan memaparkan laporan pada hari Senin sampai Jumat, satu orang setiap hari.`, pos: (k) => `hari ${HARI[k]}`, seb: 'lebih awal daripada', tepat: 'tepat sehari sebelum', label: 'jadwal' },
  { n: 6, pembuka: (o) => `Enam peserta pelatihan, yaitu ${o}, mendapat giliran presentasi ke-1 sampai ke-6, satu orang setiap giliran.`, pos: (k) => `giliran ke-${k + 1}`, seb: 'tampil sebelum', tepat: 'tampil tepat sebelum', label: 'urutan giliran' },
  { n: 5, pembuka: (o) => `Lima unit kerja, yaitu unit ${o}, akan menempati lantai 1 sampai lantai 5 sebuah gedung baru, satu unit setiap lantai.`, pos: (k) => `lantai ${k + 1}`, seb: 'berada di lantai lebih rendah daripada', tepat: 'berada tepat satu lantai di bawah', label: 'susunan lantai' },
  { n: 6, pembuka: (o) => `Enam warga, yaitu ${o}, mengantre di loket pelayanan dari nomor antrean 1 sampai 6.`, pos: (k) => `nomor antrean ${k + 1}`, seb: 'mengantre di depan', tepat: 'mengantre tepat di depan', label: 'urutan antrean' },
  { n: 6, pembuka: (o) => `Enam pegawai, yaitu ${o}, dijadwalkan piket pada hari Senin sampai Sabtu, satu orang setiap hari.`, pos: (k) => `hari ${HARI[k]}`, seb: 'piket lebih awal daripada', tepat: 'piket tepat sehari sebelum', label: 'jadwal piket' },
];

function semuaPermutasi(n) {
  const hasil = [];
  const p = Array.from({ length: n }, (_, i) => i);
  const rek = (k) => {
    if (k === n) { hasil.push([...p]); return; }
    for (let i = k; i < n; i++) { [p[k], p[i]] = [p[i], p[k]]; rek(k + 1); [p[k], p[i]] = [p[i], p[k]]; }
  };
  rek(0);
  return hasil;
}

// posisi[orang] = indeks posisi
function buatSyarat(r, n, ctx, nama, rahasia) {
  const jenis = r.pilih(['seb', 'tepat', 'tidakSebelah', 'diPos', 'bukanPos', 'antaraSatu', 'ujung']);
  const [x, y] = r.ambil([...Array(n).keys()], 2);
  const px = rahasia[x], py = rahasia[y];
  switch (jenis) {
    case 'seb': return px < py ? { f: (p) => p[x] < p[y], t: `${nama[x]} ${ctx.seb} ${nama[y]}.` } : null;
    case 'tepat': return py === px + 1 ? { f: (p) => p[y] === p[x] + 1, t: `${nama[x]} ${ctx.tepat} ${nama[y]}.` } : null;
    case 'tidakSebelah': return Math.abs(px - py) > 1 ? { f: (p) => Math.abs(p[x] - p[y]) > 1, t: `${nama[x]} dan ${nama[y]} tidak berurutan langsung.` } : null;
    case 'diPos': return { f: (p) => p[x] === px, t: `${nama[x]} mendapat ${ctx.pos(px)}.`, kuat: true };
    case 'bukanPos': { const k = r.int(0, n - 1); return k !== px ? { f: (p) => p[x] !== k, t: `${nama[x]} tidak mendapat ${ctx.pos(k)}.` } : null; }
    case 'antaraSatu': return Math.abs(px - py) === 2 ? { f: (p) => Math.abs(p[x] - p[y]) === 2, t: `Di antara ${nama[x]} dan ${nama[y]} terdapat tepat satu pihak lain.` } : null;
    case 'ujung': return px === 0 || px === n - 1 ? { f: (p) => p[x] === 0 || p[x] === n - 1, t: `${nama[x]} mendapat posisi pertama atau terakhir.` } : null;
    default: return null;
  }
}

const S = (t, j, a) => ({ t, j, a });

export function buatAnalitis(r, tipe) {
  for (let usaha = 0; usaha < 2000; usaha++) {
    const ctx = r.pilih(KONTEKS);
    const n = ctx.n;
    const nama = r.ambil(NAMA, n);
    const rahasiaUrut = r.acak([...Array(n).keys()]); // urutan orang
    const rahasia = []; rahasiaUrut.forEach((o, k) => { rahasia[o] = k; });
    const semua = semuaPermutasi(n).map((urut) => { const p = []; urut.forEach((o, k) => { p[o] = k; }); return p; });
    const syarat = [];
    let sol = semua;
    const targetSol = tipe === 'mungkin' ? [3, 12] : tipe === 'jika' ? [3, 10] : [2, 8];
    for (let i = 0; i < 40 && sol.length > targetSol[1]; i++) {
      const s = buatSyarat(r, n, ctx, nama, rahasia);
      if (!s || syarat.some((x) => x.t === s.t)) continue;
      if (s.kuat && syarat.some((x) => x.kuat)) continue;
      const baru = sol.filter(s.f);
      if (baru.length < targetSol[0] || baru.length === sol.length) continue;
      syarat.push(s); sol = baru;
    }
    // buang ketentuan yang tersirat oleh ketentuan lain
    for (let i = syarat.length - 1; i >= 0; i--) {
      const tanpa = syarat.filter((_, k) => k !== i);
      if (semua.filter((p) => tanpa.every((s) => s.f(p))).length === sol.length) syarat.splice(i, 1);
    }
    if (sol.length < targetSol[0] || sol.length > targetSol[1] || syarat.length < 3 || syarat.length > 6) continue;
    const urutTeks = (p) => { const u = []; p.forEach((k, o) => { u[k] = nama[o]; }); return u.join(' – '); };
    const daftarSyarat = syarat.map((s, i) => `${i + 1}. ${s.t}`).join('\n');
    const pembuka = ctx.pembuka(nama.join(', ').replace(/, ([^,]*)$/, ', dan $1'));

    if (tipe === 'mungkin') {
      const benarP = sol[r.int(0, sol.length - 1)];
      // pengecoh: urutan yang melanggar tepat satu syarat
      const pelanggar = [];
      for (const p of r.acak(semua)) {
        const langgar = syarat.filter((s) => !s.f(p));
        if (langgar.length === 1 && !pelanggar.some((x) => x.s === langgar[0])) pelanggar.push({ p, s: langgar[0] });
        if (pelanggar.length === 4) break;
      }
      if (pelanggar.length < 4) continue;
      return {
        subaspek: 'Penalaran analitis', w: 90,
        teks: `${pembuka} Ketentuannya:\n${daftarSyarat}\nManakah ${ctx.label} berikut yang memenuhi semua ketentuan (dari posisi pertama ke terakhir)?`,
        benar: urutTeks(benarP),
        salah: pelanggar.map(({ p, s }) => S(urutTeks(p), 'pola-sebagian', `Melanggar ketentuan "${s.t.replace(/\.$/, '')}".`)),
        jl: `Uji setiap pilihan terhadap ketentuan satu per satu. Setiap pilihan yang salah melanggar tepat satu ketentuan, sedangkan ${urutTeks(benarP)} memenuhi semuanya.`,
        jc: 'Mulai dari ketentuan yang paling mudah dicek (posisi pasti, "tepat sebelum"), lalu coret pilihan yang melanggar. Biasanya dua ketentuan sudah menyisakan satu pilihan.',
        pu: 'Setiap pengecoh hanya melanggar satu ketentuan, jadi semua ketentuan harus dicek.',
        kl: 'Jika salah: memeriksa ketentuan tidak tuntas. Centang ketentuan satu per satu untuk tiap pilihan.',
      };
    }

    if (tipe === 'jika') {
      // cari syarat tambahan sederhana yang membuat satu posisi tertentu pasti
      const kandidatTambahan = [];
      for (let o = 0; o < n; o++) for (let k = 0; k < n; k++) {
        const sub = sol.filter((p) => p[o] === k);
        if (sub.length === 0 || sub.length === sol.length) continue;
        kandidatTambahan.push({ o, k, sub });
      }
      const pil = r.acak(kandidatTambahan);
      let dapat = null;
      for (const t of pil) {
        for (let pos = 0; pos < n; pos++) {
          if (pos === t.k) continue;
          const siapa = new Set(t.sub.map((p) => p.indexOf(pos)));
          const siapaAwal = new Set(sol.map((p) => p.indexOf(pos)));
          if (siapa.size === 1 && siapaAwal.size >= 2) { dapat = { ...t, pos, orang: [...siapa][0], awal: [...siapaAwal] }; break; }
        }
        if (dapat) break;
      }
      if (!dapat) continue;
      const lain = dapat.awal.filter((o) => o !== dapat.orang && o !== dapat.o);
      const sisanya = r.acak([...Array(n).keys()].filter((o) => o !== dapat.orang && !lain.includes(o) && o !== dapat.o));
      const salah = [];
      for (const o of lain) if (salah.length < 4) salah.push(S(nama[o], 'pola-sebagian', `${nama[o]} memang bisa menempati ${ctx.pos(dapat.pos)} jika syarat tambahan diabaikan.`));
      for (const o of sisanya) if (salah.length < 4) salah.push(S(nama[o], 'salah-urutan', `${nama[o]} tidak mungkin menempati ${ctx.pos(dapat.pos)} pada susunan yang memenuhi semua ketentuan.`));
      if (salah.length < 4 && !salah.some((s) => s.t === nama[dapat.o])) salah.push(S(nama[dapat.o], 'info-pengganggu', `${nama[dapat.o]} sudah dipastikan menempati ${ctx.pos(dapat.k)}.`));
      if (salah.length < 4) continue;
      const contoh = dapat.sub[0];
      return {
        subaspek: 'Penalaran analitis', w: 90,
        teks: `${pembuka} Ketentuannya:\n${daftarSyarat}\nJika ${nama[dapat.o]} mendapat ${ctx.pos(dapat.k)}, siapakah yang mendapat ${ctx.pos(dapat.pos)}?`,
        benar: nama[dapat.orang], salah,
        jl: `Dengan tambahan ${nama[dapat.o]} di ${ctx.pos(dapat.k)}, susunan yang memenuhi semua ketentuan ${dapat.sub.length === 1 ? 'hanya' : 'adalah'} ${dapat.sub.map(urutTeks).join('; ')}. Pada ${dapat.sub.length === 1 ? 'susunan itu' : 'semua susunan itu'}, ${ctx.pos(dapat.pos)} selalu ditempati ${nama[dapat.orang]}. Contoh: ${urutTeks(contoh)}.`,
        jc: 'Tempatkan syarat tambahan lebih dulu, lalu ketentuan "tepat sebelum" dan "posisi pasti", baru ketentuan yang longgar. Sisa posisi biasanya langsung terkunci.',
        pu: 'Pengecoh adalah orang yang bisa menempati posisi itu tanpa syarat tambahan, jadi tampak benar jika syarat "jika" dilupakan.',
        kl: 'Jika salah: syarat tambahan pada pertanyaan tidak dipakai, atau ketentuan dicek sebagian.',
      };
    }

    // tipe 'pasti': pernyataan yang pasti benar
    const pernyataan = [];
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (x !== y) {
      pernyataan.push({ t: `${nama[x]} ${ctx.seb} ${nama[y]}.`, f: (p) => p[x] < p[y] });
    }
    for (let x = 0; x < n; x++) for (let k = 0; k < n; k++) pernyataan.push({ t: `${nama[x]} mendapat ${ctx.pos(k)}.`, f: (p) => p[x] === k });
    const disebut = new Set(syarat.map((s) => s.t));
    const pasti = r.acak(pernyataan.filter((s) => !disebut.has(s.t) && sol.every(s.f)));
    const mungkin = r.acak(pernyataan.filter((s) => sol.some(s.f) && !sol.every(s.f)));
    const tidak = r.acak(pernyataan.filter((s) => !sol.some(s.f)));
    if (!pasti.length || mungkin.length < 3 || tidak.length < 1) continue;
    const salah = [
      ...mungkin.slice(0, 3).map((s) => S(s.t.replace(/\.$/, ''), 'generalisasi', 'Mungkin benar pada sebagian susunan, tetapi tidak pasti.')),
      S(tidak[0].t.replace(/\.$/, ''), 'konsep-keliru', 'Tidak mungkin terjadi pada susunan yang memenuhi semua ketentuan.'),
    ];
    return {
      subaspek: 'Penalaran analitis', w: 90,
      teks: `${pembuka} Ketentuannya:\n${daftarSyarat}\nPernyataan manakah yang pasti benar?`,
      benar: pasti[0].t.replace(/\.$/, ''), salah,
      jl: `Susunan yang memenuhi semua ketentuan: ${sol.map(urutTeks).join('; ')}. Pada semua susunan itu, ${pasti[0].t.replace(/\.$/, '')}. Pernyataan lain hanya benar pada sebagian susunan atau tidak pernah benar.`,
      jc: 'Gabungkan ketentuan yang saling terkait menjadi satu rangkaian (misalnya A sebelum B, B tepat sebelum C → A … B C), lalu cek pernyataan terhadap rangkaian itu.',
      pu: 'Pengecoh "mungkin benar" adalah jebakan utama: benar pada satu contoh susunan, tetapi tidak pada semua.',
      kl: 'Jika salah: belum membedakan "mungkin benar" dan "pasti benar". Pasti benar berarti berlaku di semua susunan yang sah.',
    };
  }
  throw new Error('gagal membuat soal analitis');
}
