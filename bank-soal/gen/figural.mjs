// Pembuat soal TIU figural bergambar (serial, analogi gambar, penalaran matriks).
// Gambar memakai renderer packages/inti/src/figur.js, sehingga tidak perlu rilis aplikasi baru.
// Setiap soal punya deskripsi teks lengkap sebagai alternatif bagi pembaca layar.

const S = (t, j, a, g) => ({ t, j, a, g });
const sama = (x, y) => JSON.stringify(x) === JSON.stringify(y);

// ---------- Serial ----------
const KUADRAN = ['KiA', 'KaA', 'KaB', 'KiB']; // searah jarum jam
const NAMA_KUADRAN = { KiA: 'kiri-atas', KaA: 'kanan-atas', KaB: 'kanan-bawah', KiB: 'kiri-bawah' };
const ARAH = { 0: 'atas (utara)', 45: 'timur laut', 90: 'kanan (timur)', 135: 'tenggara', 180: 'bawah (selatan)', 225: 'barat daya', 270: 'kiri (barat)', 315: 'barat laut' };
const md = (a, n) => ((a % n) + n) % n;

function serial(r) {
  for (;;) {
    const L0 = r.int(0, 3), sL = r.pilih([1, -1]);
    const T0 = r.int(0, 3), sT = r.pilih([1, -1]);
    if (sL === sT ? L0 === T0 : md(L0 - T0, 2) === 0) continue;
    const pw = r.pilih(['selang', 'dua', 'tiga']);
    const w0 = r.int(0, 1);
    const sP = r.pilih([45, 90, 135, -45, -90, 135]);
    const P0 = r.pilih([0, 45, 90, 180, 270]);
    const warnaKe = (n) => {
      const k = pw === 'selang' ? n % 2 : pw === 'dua' ? Math.floor(n / 2) % 2 : (n % 3 === 2 ? 1 : 0);
      return (k + w0) % 2 ? 'hitam' : 'putih';
    };
    const sel = (n, ubah = {}) => ({
      lingkaran: KUADRAN[md(L0 + sL * (ubah.dL ?? n), 4)],
      segitiga: KUADRAN[md(T0 + sT * (ubah.dT ?? n), 4)],
      warna: ubah.warna ?? warnaKe(n),
      panah: md(P0 + (ubah.arahBalik ? -sP : sP) * (ubah.dP ?? n), 360),
    });
    const tampil = 4;
    const target = r.pilih([5, 6, 7, 8]); // nomor gambar (1-based)
    const n = target - 1;
    const benar = sel(n);
    const balikW = benar.warna === 'hitam' ? 'putih' : 'hitam';
    const kandidat = [
      [sel(n, { arahBalik: true }), 'salah-tanda', 'Arah putaran panah dibalik.'],
      [sel(n, { warna: balikW }), 'pola-sebagian', 'Posisi dan panah benar, tetapi pola warna segitiga tidak dilacak.'],
      [sel(n, { dL: n - 1, dT: n - 1 }), 'salah-urutan', 'Posisi bangun dihitung satu langkah terlalu sedikit.'],
      [sel(n - 4), 'pola-sebagian', 'Menganggap semua unsur berulang setiap 4 gambar, padahal warna atau panah punya periode lain.'],
      [sel(n, { dP: n - 1 }), 'salah-hitung', 'Putaran panah kurang satu langkah.'],
      [sel(n, { dL: n + 1 }), 'salah-urutan', 'Lingkaran digeser satu langkah terlalu jauh.'],
      [{ ...benar, lingkaran: benar.segitiga, segitiga: benar.lingkaran }, 'salah-urutan', 'Posisi lingkaran dan segitiga tertukar.'],
    ];
    const salah = [];
    for (const [g, j, a] of kandidat) if (g.lingkaran !== g.segitiga && !sama(g, benar) && !salah.some((s) => sama(s.g, g)) && salah.length < 4) salah.push(S(teksSerial(g), j, a, g));
    if (salah.length < 4) continue;
    const urutan = Array.from({ length: tampil }, (_, i) => ({ label: String(i + 1), sel: sel(i) }));
    if (target > tampil + 1) urutan.push({ pemisah: '…' });
    urutan.push({ label: String(target), sel: null });
    const ketWarna = pw === 'selang' ? 'berganti setiap gambar' : pw === 'dua' ? 'berganti setiap dua gambar' : 'hitam pada setiap gambar ketiga';
    const putar = `${Math.abs(sP)}° ${sP > 0 ? 'searah' : 'berlawanan arah'} jarum jam`;
    return {
      subaspek: 'Serial', w: 90,
      teks: `Perhatikan Gambar 1 sampai ${tampil}. Setiap gambar berupa persegi empat kuadran berisi lingkaran, segitiga, dan panah di tengah. Jika pola berlanjut dengan aturan yang sama, gambar manakah yang tepat sebagai Gambar ${target}?`,
      deskripsi: 'Persegi dibagi empat kuadran: kiri-atas, kanan-atas, kanan-bawah, kiri-bawah. Di tengahnya ada panah.\n' +
        urutan.filter((u) => u.sel).map((u) => `Gambar ${u.label}: ${teksSerial(u.sel)}.`).join('\n') + `\nBagaimana Gambar ${target}?`,
      gambar: { jenis: 'serial', urutan },
      benar: teksSerial(benar), benarG: benar, salah,
      jl: `1) Lingkaran bergeser 1 kuadran ${sL > 0 ? 'searah' : 'berlawanan arah'} jarum jam setiap gambar; Gambar ${target} di ${NAMA_KUADRAN[benar.lingkaran]}. 2) Segitiga bergeser 1 kuadran ${sT > 0 ? 'searah' : 'berlawanan arah'} jarum jam; Gambar ${target} di ${NAMA_KUADRAN[benar.segitiga]}. 3) Warna segitiga ${ketWarna}; Gambar ${target} ${benar.warna.toUpperCase()}. 4) Panah berputar ${putar}; setelah ${n} langkah menunjuk ${ARAH[benar.panah]}.`,
      jc: 'Lacak setiap unsur dalam satu baris tersendiri dan cari periodenya (posisi 4, warna 2/3/4, panah 360° dibagi besar putaran). Lalu lompat langsung ke gambar yang ditanya.',
      pu: 'Pilihan [[1]]: hanya arah putaran panah yang berbeda, sehingga mudah terpilih jika arah tidak dicek.',
      kl: 'Jika salah: hanya melacak sebagian aturan. Biasakan menulis satu baris per unsur.',
    };
  }
}
function teksSerial(c) {
  return `lingkaran di ${NAMA_KUADRAN[c.lingkaran]}, segitiga ${c.warna.toUpperCase()} di ${NAMA_KUADRAN[c.segitiga]}, panah menunjuk ${ARAH[c.panah]}`;
}

// ---------- Analogi gambar ----------
const BANGUN = { 3: 'segitiga', 4: 'persegi', 5: 'segilima', 6: 'segienam' };
const NAMA_GARIS = { 'diag-turun': 'diagonal dari kiri-atas ke kanan-bawah', 'diag-naik': 'diagonal dari kanan-atas ke kiri-bawah', horizontal: 'horizontal', vertikal: 'vertikal' };
const PUTAR = { 'diag-turun': 'diag-naik', 'diag-naik': 'diag-turun', horizontal: 'vertikal', vertikal: 'horizontal' };
const BENTUK = ['lingkaran', 'persegi', 'segitiga'];

function teksAnalogi(c) {
  return `${BANGUN[c.sisi]} besar berisi ${c.jumlah} ${c.bentuk} kecil ${c.warna.toUpperCase()}, garis ${NAMA_GARIS[c.garis]}`;
}

function analogi(r) {
  for (;;) {
    const dS = r.pilih([1, -1, 2, -1]);
    const dJ = r.pilih([1, -1, 2, -2]);
    const flip = r() < 0.6, rot = r() < 0.6;
    if (!flip && !rot) continue;
    const terap = (c, o = {}) => ({
      sisi: c.sisi + (o.sisiBalik ? -dS : o.sisiTetap ? 0 : dS),
      bentuk: c.bentuk,
      jumlah: c.jumlah + (o.jumlahBalik ? -dJ : o.jumlahTetap ? 0 : dJ),
      warna: (o.warnaSalah ? !flip : flip) ? (c.warna === 'hitam' ? 'putih' : 'hitam') : c.warna,
      garis: (o.garisSalah ? !rot : rot) ? PUTAR[c.garis] : c.garis,
    });
    const acakSel = () => ({ sisi: r.int(3, 6), bentuk: r.pilih(BENTUK), jumlah: r.int(1, 5), warna: r.pilih(['hitam', 'putih']), garis: r.pilih(Object.keys(NAMA_GARIS)) });
    const P = acakSel(); const Q = terap(P);
    const R = acakSel();
    if (R.bentuk === P.bentuk || R.sisi === P.sisi) continue;
    const ok = (c) => c.sisi >= 3 && c.sisi <= 6 && c.jumlah >= 1 && c.jumlah <= 5;
    if (!ok(Q)) continue;
    const benar = terap(R);
    if (!ok(benar)) continue;
    const kandidat = [
      [terap(R, { sisiBalik: true }), 'salah-tanda', `Arah perubahan jumlah sisi bangun luar dibalik.`],
      [terap(R, { jumlahBalik: true }), 'salah-tanda', 'Arah perubahan jumlah isi dibalik.'],
      [terap(R, { warnaSalah: true }), 'pola-sebagian', flip ? 'Lupa aturan pembalikan warna isi.' : 'Membalik warna, padahal pada P ke Q warna isi tetap.'],
      [terap(R, { garisSalah: true }), 'pola-sebagian', rot ? 'Lupa bahwa garis diputar 90°.' : 'Memutar garis, padahal pada P ke Q garis tidak berubah.'],
      [terap(R, { jumlahTetap: true }), 'pola-sebagian', 'Lupa mengubah jumlah isi.'],
      [{ ...Q }, 'info-pengganggu', 'Menyalin gambar Q, padahal yang dicari pasangan R.'],
      [terap(R, { sisiTetap: true }), 'pola-sebagian', 'Lupa mengubah bangun luar.'],
    ];
    const salah = [];
    for (const [g, j, a] of kandidat) if (ok(g) && !sama(g, benar) && !salah.some((s) => sama(s.g, g)) && salah.length < 4) salah.push(S(teksAnalogi(g), j, a, g));
    if (salah.length < 4) continue;
    const aturan = [
      `Bangun luar: ${P.sisi} sisi → ${Q.sisi} sisi (${dS > 0 ? 'bertambah' : 'berkurang'} ${Math.abs(dS)}), jadi ${R.sisi} → ${benar.sisi} sisi (${BANGUN[benar.sisi]}).`,
      `Jumlah isi: ${P.jumlah} → ${Q.jumlah} (${dJ > 0 ? 'bertambah' : 'berkurang'} ${Math.abs(dJ)}), jadi ${R.jumlah} → ${benar.jumlah}.`,
      flip ? `Warna isi dibalik: ${R.warna} → ${benar.warna}.` : 'Warna isi tetap.',
      rot ? `Garis diputar 90°: ${NAMA_GARIS[R.garis]} → ${NAMA_GARIS[benar.garis]}.` : 'Garis tetap.',
    ];
    return {
      subaspek: 'Analogi gambar', w: 75,
      teks: 'Hubungan gambar P dengan Q sama dengan hubungan gambar R dengan gambar yang dicari. Gambar manakah yang tepat?',
      deskripsi: `Gambar P: ${teksAnalogi(P)}.\nGambar Q: ${teksAnalogi(Q)}.\nGambar R: ${teksAnalogi(R)}.\nP berhubungan dengan Q seperti R berhubungan dengan ....`,
      gambar: { jenis: 'analogi', urutan: [{ label: 'P', sel: P }, { pemisah: ':' }, { label: 'Q', sel: Q }, { pemisah: '=' }, { label: 'R', sel: R }, { pemisah: ':' }, { label: '?', sel: null }] },
      benar: teksAnalogi(benar), benarG: benar, salah,
      jl: aturan.map((a, i) => `${i + 1}) ${a}`).join(' '),
      jc: 'Buat daftar atribut (bangun luar, jumlah isi, warna, garis), tentukan perubahan P → Q untuk tiap atribut, lalu coret pilihan satu atribut sekaligus.',
      pu: 'Pengecoh dibuat hanya berbeda satu atribut dari jawaban, jadi semua atribut wajib dicek.',
      kl: 'Jika salah: melacak atribut tidak sistematis atau tertukar arah perubahan.',
    };
  }
}

// ---------- Penalaran matriks ----------
function teksMatriks(c) { return `${c.bentuk} ${c.warna.toUpperCase()} ${c.titik} titik`; }

function matriks(r) {
  for (;;) {
    const bentukBaris = r.acak(BENTUK);
    const geser = r.pilih([1, 2]);
    const bentuk = (i, j) => bentukBaris[(j + geser * i) % 3];
    const aturanTitik = r.pilih(['jumlah', 'selisih', 'konstan']);
    const titik = [];
    let K = 0;
    for (let i = 0; i < 3; i++) {
      let a, b, c;
      if (aturanTitik === 'jumlah') { a = r.int(1, 4); b = r.int(1, 7 - a); c = a + b; }
      else if (aturanTitik === 'selisih') { a = r.int(3, 7); b = r.int(1, a - 1); c = a - b; }
      else { K = K || r.int(7, 10); a = r.int(1, 5); b = r.int(1, Math.min(6, K - a - 1)); c = K - a - b; }
      titik.push([a, b, c]);
    }
    if (titik.flat().some((v) => v < 1 || v > 7)) continue;
    const aturanWarna = r.pilih(['permutasi', 'ganjil']);
    const perm = r.acak([0, 1, 2]);
    const warna = (i, j) => (aturanWarna === 'permutasi' ? (perm[i] === j ? 'hitam' : 'putih') : (titik[i][j] % 2 ? 'hitam' : 'putih'));
    const sel = Array.from({ length: 9 }, (_, k) => { const i = Math.floor(k / 3), j = k % 3; return { bentuk: bentuk(i, j), warna: warna(i, j), titik: titik[i][j] }; });
    if (aturanWarna === 'ganjil' && new Set(sel.map((s) => s.warna)).size < 2) continue;
    const benar = sel[8];
    const [a, b] = titik[2];
    const titikSalah = aturanTitik === 'jumlah' ? Math.abs(a - b) || a * b : aturanTitik === 'selisih' ? a + b : benar.titik + 1;
    const lain = BENTUK.filter((x) => x !== benar.bentuk);
    const balik = benar.warna === 'hitam' ? 'putih' : 'hitam';
    const kandidat = [
      [{ ...benar, warna: balik }, 'pola-sebagian', aturanWarna === 'permutasi' ? 'Lupa aturan warna: tepat satu bangun hitam di setiap baris dan kolom.' : 'Lupa aturan warna: bangun hitam jika jumlah titiknya ganjil.'],
      [{ ...benar, bentuk: lain[0] }, 'pola-sebagian', 'Tidak memakai aturan bahwa setiap bangun muncul tepat sekali di setiap baris.'],
      [{ ...benar, titik: titikSalah, warna: aturanWarna === 'ganjil' ? (titikSalah % 2 ? 'hitam' : 'putih') : benar.warna }, 'salah-tanda', aturanTitik === 'jumlah' ? 'Mengurangkan titik, padahal kolom 3 = kolom 1 + kolom 2.' : aturanTitik === 'selisih' ? 'Menjumlahkan titik, padahal kolom 3 = kolom 1 − kolom 2.' : 'Salah menghitung jumlah titik per baris.'],
      [{ ...sel[5] }, 'info-pengganggu', 'Meniru sel di atasnya, padahal setiap baris punya isi sendiri.'],
      [{ ...benar, bentuk: lain[1] }, 'pola-sebagian', 'Memilih bangun yang sudah muncul di baris ini.'],
      [{ ...benar, titik: benar.titik + 1 }, 'salah-hitung', 'Salah menghitung titik.'],
    ];
    const salah = [];
    for (const [g, j, al] of kandidat) if (g.titik >= 1 && g.titik <= 7 && !sama(g, benar) && !salah.some((s) => sama(s.g, g)) && salah.length < 4) salah.push(S(teksMatriks(g), j, al, g));
    if (salah.length < 4) continue;
    const grid = sel.map((c, k) => (k === 8 ? null : c));
    const baris = [0, 1, 2].map((i) => `Baris ${i + 1}: ${[0, 1, 2].map((j) => (i === 2 && j === 2 ? '?' : teksMatriks(sel[i * 3 + j]))).join(' | ')}`).join('\n');
    const ketTitik = aturanTitik === 'jumlah' ? `kolom 3 = kolom 1 + kolom 2, jadi ${a} + ${b} = ${benar.titik}` : aturanTitik === 'selisih' ? `kolom 3 = kolom 1 − kolom 2, jadi ${a} − ${b} = ${benar.titik}` : `jumlah titik setiap baris selalu ${K}, jadi ${K} − ${a} − ${b} = ${benar.titik}`;
    const ketWarna = aturanWarna === 'permutasi' ? `tepat satu bangun hitam di setiap baris dan kolom; baris 3 dan kolom 3 belum punya, jadi ${benar.warna}` : `bangun hitam jika jumlah titiknya ganjil, jadi ${benar.titik} titik berwarna ${benar.warna}`;
    return {
      subaspek: 'Penalaran matriks', w: 90,
      teks: 'Perhatikan matriks 3 × 3 berikut. Setiap sel berisi bangun berwarna dengan sejumlah titik. Gambar manakah yang tepat untuk mengisi tanda tanya?',
      deskripsi: `Matriks 3 × 3 (dibaca per baris, kiri ke kanan):\n${baris}\nBangun yang tepat untuk mengisi tanda tanya adalah ....`,
      gambar: { jenis: 'matriks', sel: grid },
      benar: teksMatriks(benar), benarG: benar, salah,
      jl: `1) Bangun: setiap baris memuat lingkaran, persegi, dan segitiga tepat sekali; baris 3 belum punya ${benar.bentuk}. 2) Titik: ${ketTitik}. 3) Warna: ${ketWarna}.`,
      jc: 'Mulai dari atribut paling cepat (bangun yang belum muncul), lalu angka titik, terakhir warna untuk membedakan dua pilihan tersisa.',
      pu: 'Pilihan [[1]] paling menjebak karena bangun dan titiknya sudah benar; aturan warna mudah terlewat.',
      kl: 'Jika salah: berhenti setelah menemukan dua aturan. Pada matriks, selalu cek setiap atribut yang berbeda antar sel.',
    };
  }
}

export const buatFigural = (jenis, r) => ({ serial, analogi, matriks })[jenis](r);
