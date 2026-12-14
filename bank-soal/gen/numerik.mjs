// Pembuat soal TIU numerik HOTS. Setiap templat menghitung jawabannya sendiri,
// dan setiap pengecoh berasal dari satu kesalahan nyata yang diberi label.
// Teks [[0]] merujuk huruf jawaban benar, [[1]]..[[4]] merujuk pengecoh (diganti saat paket dirakit).
import { fmt, rp, lcm, gcd, pecahan, C, bulat, NAMA } from '../lib/alat.mjs';

const S = (t, j, a) => ({ t, j, a });

// ---------- Soal cerita dan berhitung ----------
const cerita = {
  diskon(r) {
    for (;;) {
      const H = r.int(6, 18) * 50000;
      const d1 = r.pilih([10, 15, 20, 25, 30]);
      const d2 = r.pilih([5, 10, 15, 20]);
      const O = r.pilih([15000, 20000, 25000, 30000]);
      const akhir = (H * (100 - d1) * (100 - d2)) / 10000;
      const M = r.pilih([Math.ceil(akhir / 50000) * 50000, Math.ceil((akhir + 1) / 25000) * 25000]);
      if (!bulat(akhir) || akhir % 500 || M <= akhir || M > H) continue;
      const tambah = (H * (100 - d1 - d2)) / 100;
      const benar = akhir + O;
      const salah = [
        S(rp(akhir), 'info-pengganggu', `Memeriksa syarat gratis ongkir memakai harga awal ${rp(H)}, padahal syaratnya memakai harga setelah semua diskon.`),
        S(rp(tambah + O), 'konsep-keliru', `Menjumlahkan dua diskon menjadi ${d1 + d2}%, padahal diskon kedua dihitung dari harga setelah diskon pertama.`),
        S(rp(tambah), 'konsep-keliru', `Menjumlahkan diskon menjadi ${d1 + d2}% sekaligus menganggap ongkir gratis.`),
        S(rp((H * (100 - d1)) / 100 + (((H * (100 - d1)) / 100) < M ? O : 0)), 'pola-sebagian', 'Hanya menerapkan diskon pertama.'),
      ];
      const toko = r.pilih(['Sebuah toko daring', 'Sebuah lokapasar', 'Toko perlengkapan kantor', 'Sebuah toko elektronik']);
      const nama = r.pilih(NAMA);
      return {
        subaspek: 'Soal cerita multi-langkah', w: 75,
        teks: `${toko} memberi diskon ${d1}% untuk semua barang, lalu diskon tambahan ${d2}% yang dihitung dari harga setelah diskon pertama. Ongkos kirim ${rp(O)} digratiskan jika total belanja setelah semua diskon minimal ${rp(M)}. ${nama} membeli barang seharga ${rp(H)}. Berapa yang harus ${nama} bayar?`,
        benar: rp(benar), salah,
        jl: `1) Diskon pertama: ${fmt(H)} × ${(100 - d1) / 100} = ${fmt((H * (100 - d1)) / 100)}. 2) Diskon kedua dari harga baru: × ${(100 - d2) / 100} = ${fmt(akhir)}. 3) Cek syarat ongkir: ${fmt(akhir)} < ${fmt(M)}, jadi ongkir tetap dibayar. 4) Total: ${fmt(akhir)} + ${fmt(O)} = ${rp(benar)}.`,
        jc: `Diskon bertingkat = kalikan faktornya: ${(100 - d1) / 100} × ${(100 - d2) / 100}. Hitung harga akhir, langsung bandingkan dengan syarat ${rp(M)}, lalu tambah ongkir bila belum memenuhi.`,
        pu: `Pilihan [[1]]: hitungan diskonnya benar, tetapi syarat gratis ongkir dicek dengan harga awal.`,
        kl: 'Jika salah: membaca syarat kurang teliti (informasi pengganggu) atau keliru konsep diskon bertingkat.',
      };
    }
  },

  pipa(r) {
    for (;;) {
      const a = r.pilih([4, 6, 8, 10, 12]);
      const b = r.pilih([6, 8, 9, 12, 15, 18]);
      const c = r.pilih([12, 18, 24, 36]);
      if (a === b || c <= b) continue;
      const L = lcm(lcm(a, b), c);
      const A = L / a, B = L / b, Cc = L / c;
      const t1 = r.int(1, 3);
      const isi1 = t1 * (A + B);
      if (isi1 >= L) continue;
      const sisa = L - isi1;
      if (sisa % (B - Cc)) continue;
      const x = sisa / (B - Cc);
      if (x > 30 || x === t1) continue;
      const lupaC = sisa / B;
      const tambahC = sisa / (B + Cc);
      const opsi = [S(`${fmt(x + t1)} jam`, 'info-pengganggu', `Menjawab total waktu sejak awal (${t1} + ${x}), padahal yang ditanya "berapa jam lagi".`),
        S(`${bulat(lupaC) ? fmt(lupaC) : fmt(Math.round(lupaC * 10) / 10)} jam`, 'pola-sebagian', 'Lupa bahwa pipa pembuang ikut mengurangi isi bak.'),
        S(`${bulat(tambahC) ? fmt(tambahC) : fmt(Math.round(tambahC * 10) / 10)} jam`, 'salah-tanda', 'Menganggap pipa pembuang ikut mengisi (lajunya dijumlahkan).'),
        S(`${fmt(L / (B - Cc))} jam`, 'pola-sebagian', 'Menghitung dari bak kosong, melupakan isi yang sudah masuk pada tahap pertama.')];
      return {
        subaspek: 'Soal cerita multi-langkah', w: 90,
        teks: `Pipa A dapat mengisi penuh sebuah bak dalam ${a} jam, pipa B dalam ${b} jam, sedangkan pipa C dapat mengosongkan bak penuh dalam ${c} jam. Bak kosong diisi dengan pipa A dan B bersamaan selama ${t1} jam. Setelah itu pipa A ditutup dan pipa C dibuka, sementara pipa B tetap mengalir. Berapa jam lagi bak tersebut penuh?`,
        benar: `${fmt(x)} jam`, salah: opsi,
        jl: `1) Anggap volume bak = KPK(${a}, ${b}, ${c}) = ${L} liter. Laju A = ${A}, B = ${B}, C = −${Cc} liter/jam. 2) Tahap 1: ${t1} × (${A} + ${B}) = ${isi1} liter, sisa ${sisa}. 3) Tahap 2: laju ${B} − ${Cc} = ${B - Cc} liter/jam. 4) Waktu = ${sisa} ÷ ${B - Cc} = ${x} jam.`,
        jc: 'Pakai volume KPK agar semua laju menjadi bilangan bulat, lalu hitung per tahap.',
        pu: 'Pilihan [[1]]: hitungannya benar sampai akhir, lalu ditambah waktu tahap pertama karena salah membaca yang ditanya.',
        kl: 'Jika salah: tanda laju pembuang (ketelitian), lupa tahap (konsep), atau salah membaca pertanyaan (pengecoh).',
      };
    }
  },

  pekerja(r) {
    for (;;) {
      const a = r.pilih([10, 12, 15, 18, 20, 24]);
      const b = r.pilih([12, 15, 20, 24, 30, 36]);
      const c = r.pilih([15, 20, 30, 36, 40, 60]);
      if (new Set([a, b, c]).size < 3) continue;
      const L = lcm(lcm(a, b), c);
      const A = L / a, B = L / b, Cc = L / c;
      const t1 = r.int(2, 6);
      const isi = t1 * (A + B);
      if (isi >= L) continue;
      const sisa = L - isi;
      if (sisa % (B + Cc)) continue;
      const x = sisa / (B + Cc);
      if (x < 2) continue;
      const total = t1 + x;
      const [n1, n2, n3] = r.ambil(NAMA, 3);
      const pekerjaan = r.pilih(['menginput data arsip kependudukan', 'memindai dokumen kepegawaian', 'menyusun katalog perpustakaan daerah', 'memverifikasi berkas bantuan sosial']);
      const salahBt = sisa / B;
      const opsi = [
        S(`${fmt(x)} hari`, 'info-pengganggu', `Hanya menghitung lama tahap kedua (${x} hari), padahal yang ditanya total waktu.`),
        S(`${bulat(salahBt) ? fmt(t1 + salahBt) : fmt(Math.round((t1 + salahBt) * 10) / 10)} hari`, 'pola-sebagian', `Lupa bahwa ${n3} ikut bekerja pada tahap kedua.`),
        S(`${fmt(Math.round((L / (A + B + Cc)) * 10) / 10)} hari`, 'konsep-keliru', 'Menganggap ketiganya bekerja bersama sejak awal.'),
        S(`${fmt(total + 1)} hari`, 'salah-hitung', 'Salah menghitung sisa pekerjaan setelah tahap pertama.'),
      ];
      return {
        subaspek: 'Soal cerita multi-langkah', w: 90,
        teks: `${n1} dapat menyelesaikan pekerjaan ${pekerjaan} sendirian dalam ${a} hari, ${n2} dalam ${b} hari, dan ${n3} dalam ${c} hari. ${n1} dan ${n2} mulai bekerja bersama. Setelah ${t1} hari, ${n1} dipindahtugaskan dan digantikan oleh ${n3}, yang bekerja bersama ${n2} sampai selesai. Berapa hari total waktu penyelesaian pekerjaan itu?`,
        benar: `${fmt(total)} hari`, salah: opsi,
        jl: `1) Anggap pekerjaan = KPK(${a}, ${b}, ${c}) = ${L} satuan. Laju: ${n1} ${A}, ${n2} ${B}, ${n3} ${Cc} satuan/hari. 2) Tahap 1: ${t1} × ${A + B} = ${isi}, sisa ${sisa}. 3) Tahap 2: ${sisa} ÷ (${B} + ${Cc}) = ${x} hari. 4) Total ${t1} + ${x} = ${total} hari.`,
        jc: 'Ubah semua ke satuan kerja KPK, kurangi hasil tahap 1, bagi sisa dengan laju tim baru, lalu jangan lupa tambahkan hari tahap 1.',
        pu: 'Pilihan [[1]]: angka tahap kedua sudah benar, tetapi pertanyaannya meminta total waktu.',
        kl: 'Jika salah: kurang teliti membaca yang ditanya, atau belum terbiasa memecah soal kerja menjadi tahap.',
      };
    }
  },

  orangHari(r) {
    for (;;) {
      const N = r.pilih([12, 15, 18, 20, 24, 30]);
      const D = r.pilih([20, 24, 30, 36, 40, 45]);
      const k = r.int(4, Math.floor(D / 2));
      const m = r.pilih([3, 4, 5, 6, 8, 10, 12]);
      const sisa = N * (D - k);
      if (sisa % (N + m)) continue;
      const hariBaru = sisa / (N + m);
      const lebihCepat = D - k - hariBaru;
      if (lebihCepat < 2) continue;
      const salahAwal = (N * D) / (N + m);
      const proyek = r.pilih(['pembangunan pos pelayanan terpadu', 'rehabilitasi saluran irigasi desa', 'pengaspalan jalan lingkungan', 'renovasi gedung arsip']);
      const opsi = [
        S(`${fmt(hariBaru)} hari`, 'info-pengganggu', 'Itu lama sisa pekerjaan setelah penambahan pekerja, bukan selisih dari rencana.'),
        S(`${fmt(k + hariBaru)} hari`, 'info-pengganggu', 'Itu total waktu penyelesaian, bukan berapa hari lebih cepat.'),
        S(`${bulat(salahAwal) ? fmt(D - salahAwal) : fmt(Math.round((D - salahAwal) * 10) / 10)} hari`, 'konsep-keliru', 'Menganggap pekerja tambahan sudah bekerja sejak hari pertama.'),
        S(`${fmt(lebihCepat + 1)} hari`, 'salah-hitung', 'Salah menghitung sisa pekerjaan dalam satuan orang-hari.'),
      ];
      return {
        subaspek: 'Soal cerita multi-langkah', w: 90,
        teks: `Proyek ${proyek} direncanakan selesai dalam ${D} hari oleh ${N} pekerja. Setelah ${k} hari bekerja sesuai rencana, ditambahkan ${m} pekerja dengan kemampuan yang sama. Proyek tersebut selesai berapa hari lebih cepat dari rencana?`,
        benar: `${fmt(lebihCepat)} hari`, salah: opsi,
        jl: `1) Total pekerjaan = ${N} × ${D} = ${N * D} orang-hari. 2) Setelah ${k} hari, sisa = ${N} × ${D - k} = ${sisa} orang-hari. 3) Dengan ${N + m} pekerja: ${sisa} ÷ ${N + m} = ${hariBaru} hari. 4) Rencana sisa ${D - k} hari, terlaksana ${hariBaru} hari, jadi lebih cepat ${lebihCepat} hari.`,
        jc: `Sisa pekerjaan berbanding terbalik dengan jumlah pekerja: ${D - k} × ${N}/${N + m} = ${hariBaru}. Selisihnya ${lebihCepat}.`,
        pu: 'Pilihan [[1]] dan [[2]] adalah angka antara yang benar tetapi bukan yang ditanya.',
        kl: 'Jika salah: belum memakai konsep orang-hari, atau berhenti di angka antara.',
      };
    }
  },

  susul(r) {
    for (;;) {
      const v1 = r.pilih([30, 36, 40, 45, 48, 50, 60]);
      const v2 = r.pilih([45, 50, 60, 72, 75, 80, 90]);
      const d = r.pilih([15, 20, 30, 40, 45]);
      if (v2 <= v1) continue;
      const jarakDepan = (v1 * d) / 60;
      const tMenit = (jarakDepan / (v2 - v1)) * 60;
      if (!bulat(tMenit) || tMenit > 240) continue;
      const jam0 = r.int(6, 9), mnt0 = r.pilih([0, 15, 30]);
      const jam = (base, plus) => { const t = base + plus; return `pukul ${String(Math.floor(t / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`; };
      const berangkatA = jam0 * 60 + mnt0;
      const berangkatB = berangkatA + d;
      const benar = jam(berangkatB, tMenit);
      const papasan = (jarakDepan / (v1 + v2)) * 60;
      const [n1, n2] = r.ambil(NAMA, 2);
      const salah = [
        S(jam(berangkatA, tMenit), 'info-pengganggu', `Menambahkan waktu kejar ke jam berangkat ${n1}, padahal waktu kejar dihitung sejak ${n2} berangkat.`),
        S(jam(berangkatB, Math.round(papasan)), 'konsep-keliru', 'Menjumlahkan kecepatan seperti kasus berpapasan, padahal keduanya searah.'),
        S(jam(berangkatB, tMenit + d), 'salah-hitung', 'Menghitung selisih waktu dua kali.'),
        S(jam(berangkatB, Math.round(tMenit / 2)), 'salah-hitung', 'Salah mengonversi jarak awal (menit ke jam).'),
      ];
      return {
        subaspek: 'Soal cerita multi-langkah', w: 90,
        teks: `${n1} berangkat dari kantor menuju lokasi kegiatan ${jam(berangkatA, 0)} dengan kecepatan rata-rata ${v1} km/jam. ${d} menit kemudian, ${n2} menyusul melalui jalan yang sama dengan kecepatan rata-rata ${v2} km/jam. Jika lokasi kegiatan cukup jauh, pada pukul berapa ${n2} menyusul ${n1}?`,
        benar, salah,
        jl: `1) Saat ${n2} berangkat, ${n1} sudah menempuh ${v1} × ${d}/60 = ${fmt(jarakDepan)} km. 2) Searah, jadi selisih kecepatan ${v2} − ${v1} = ${v2 - v1} km/jam. 3) Waktu kejar = ${fmt(jarakDepan)} ÷ ${v2 - v1} jam = ${tMenit} menit. 4) ${jam(berangkatB, 0)} + ${tMenit} menit = ${benar}.`,
        jc: 'Kasus susul-menyusul: jarak awal dibagi selisih kecepatan. Waktu yang didapat dihitung dari keberangkatan penyusul.',
        pu: 'Pilihan [[1]]: hitungan benar, tetapi titik awal waktunya keliru.',
        kl: 'Jika salah: tertukar rumus berpapasan dan menyusul, atau salah titik awal waktu.',
      };
    }
  },

  rataRata(r) {
    for (;;) {
      const n = r.pilih([20, 24, 25, 30, 32, 35, 40]);
      const rata = r.int(68, 80);
      const k = r.pilih([4, 5, 6, 8, 10]);
      const r2 = rata + r.pilih([1, 2, -1, -2]);
      const x = ((n + k) * r2 - n * rata) / k;
      if (!bulat(x) || x > 100 || x < 40 || x === r2) continue;
      const salahA = r2 + (r2 - rata);
      const salahB = (n * r2 - n * rata) / k + rata;
      const salahC = ((n + k) * r2 - n * rata) / (n + k);
      const cands = [
        S(fmt(salahA), 'konsep-keliru', 'Menganggap rata-rata baru adalah titik tengah antara rata-rata lama dan rata-rata kelompok baru.'),
        S(fmt(Math.round(salahB * 10) / 10), 'pola-sebagian', 'Lupa bahwa jumlah data bertambah setelah kelompok baru bergabung.'),
        S(fmt(Math.round(salahC * 10) / 10), 'salah-hitung', 'Membagi selisih jumlah nilai dengan seluruh peserta, bukan dengan jumlah peserta baru.'),
        S(fmt(x + (x > 60 ? -2 : 2)), 'salah-hitung', 'Salah menghitung jumlah nilai total.'),
      ];
      const kel = r.pilih(['peserta pelatihan dasar', 'pegawai yang mengikuti uji kompetensi', 'peserta seleksi magang']);
      return {
        subaspek: 'Soal cerita multi-langkah', w: 75,
        teks: `Rata-rata nilai ${n} ${kel} adalah ${rata}. Setelah nilai ${k} peserta susulan digabungkan, rata-rata seluruh peserta menjadi ${r2}. Berapa rata-rata nilai ${k} peserta susulan tersebut?`,
        benar: fmt(x), salah: cands,
        jl: `1) Jumlah awal = ${n} × ${rata} = ${n * rata}. 2) Jumlah gabungan = ${n + k} × ${r2} = ${(n + k) * r2}. 3) Jumlah nilai susulan = ${(n + k) * r2 - n * rata}. 4) Rata-rata = ${(n + k) * r2 - n * rata} ÷ ${k} = ${x}.`,
        jc: `Setiap peserta lama "bergeser" ${r2 - rata} poin, total ${n * (r2 - rata)}. Pergeseran itu ditanggung ${k} peserta baru: ${r2} + ${n * (r2 - rata)}/${k} = ${x}.`,
        pu: 'Pilihan [[1]]: terlihat logis karena simetris, tetapi rata-rata gabungan tertimbang oleh jumlah data.',
        kl: 'Jika salah: belum memakai konsep jumlah = rata-rata × banyak data.',
      };
    }
  },

  untungRugi(r) {
    const [p, kel] = r.pilih([[20, 120000], [25, 150000], [20, 240000], [25, 300000], [10, 990000]]);
    const S0 = kel * r.int(5, 12);
    const c1 = S0 / (1 + p / 100), c2 = S0 / (1 - p / 100);
    if (!bulat(c1) || !bulat(c2)) return cerita.untungRugi(r);
    const hasil = 2 * S0 - c1 - c2;
    const barang = r.pilih(['dua unit laptop bekas', 'dua sepeda motor bekas', 'dua unit printer', 'dua lemari arsip']);
    const salahHitung = 2 * S0 - c1 - S0 * (1 + p / 100);
    return {
      subaspek: 'Perbandingan dan persentase', w: 75,
      teks: `Koperasi pegawai menjual ${barang} dengan harga masing-masing ${rp(S0)}. Penjualan unit pertama untung ${p}% dari harga beli, sedangkan unit kedua rugi ${p}% dari harga beli. Secara keseluruhan, koperasi mengalami ....`,
      benar: `Rugi ${rp(-hasil)}`,
      salah: [
        S('Tidak untung dan tidak rugi', 'tampak-normatif', 'Mengira untung dan rugi dengan persentase sama saling meniadakan, padahal basis harga belinya berbeda.'),
        S(`Untung ${rp(-hasil)}`, 'salah-tanda', 'Nilai benar, tetapi arah (untung/rugi) terbalik.'),
        S(`Rugi ${rp(Math.round(-salahHitung))}`, 'konsep-keliru', 'Menghitung harga beli unit kedua dengan menambah persentase pada harga jual, bukan membagi.'),
        S(`Rugi ${rp((S0 * p * p) / 10000)}`, 'salah-hitung', 'Memakai harga jual sebagai basis persentase.'),
      ],
      jl: `1) Unit 1: harga beli = ${fmt(S0)} ÷ ${1 + p / 100} = ${fmt(c1)}. 2) Unit 2: harga beli = ${fmt(S0)} ÷ ${1 - p / 100} = ${fmt(c2)}. 3) Total beli ${fmt(c1 + c2)}, total jual ${fmt(2 * S0)}. 4) Rugi ${rp(-hasil)}.`,
      jc: 'Jika dua barang dijual dengan harga sama, satu untung p% dan satu rugi p%, hasilnya selalu rugi. Tinggal hitung besarnya.',
      pu: 'Pilihan [[1]]: jebakan klasik. Persentase sama tetapi basisnya berbeda, jadi tidak saling meniadakan.',
      kl: 'Jika salah: basis persentase (harga beli vs harga jual) belum dibedakan.',
    };
  },

  naikTurun(r) {
    const [a, b, hasil] = r.pilih([[25, 20, 0], [20, 20, -4], [50, 40, -10], [10, 10, -1], [30, 20, 4], [25, 10, 12.5], [40, 25, 5], [20, 25, -10], [60, 25, 20], [50, 20, 20]]);
    const benda = r.pilih(['harga cabai di pasar induk', 'tarif sewa ruang pertemuan', 'harga satu rim kertas', 'harga tiket bus antarkota']);
    const urut = r() < 0.5;
    const ket = (h) => (h === 0 ? 'Tidak berubah' : h > 0 ? `Naik ${fmt(h)}%` : `Turun ${fmt(-h)}%`);
    const opsiMungkin = [
      [ket(a - b), 'konsep-keliru', 'Mengurangkan persentase secara langsung, padahal penurunan dihitung dari harga yang sudah naik.'],
      [ket(-hasil === 0 ? 1 : -hasil), 'salah-tanda', 'Besarnya hampir tepat, tetapi arah perubahan dibalik.'],
      [ket(hasil + (hasil >= 0 ? 2 : -2)), 'salah-hitung', 'Salah mengalikan faktor perubahan.'],
      [ket(Math.round(((a - b) / 2) * 10) / 10 || 3), 'salah-hitung', 'Merata-ratakan persentase perubahan.'],
      [ket((a * b) / 100), 'salah-tanda', 'Hanya menghitung hasil kali persentase dan salah menentukan arahnya.'],
    ];
    const benar = ket(hasil);
    const salah = [];
    for (const [t, j, al] of opsiMungkin) if (t !== benar && !salah.some((s) => s.t === t)) salah.push(S(t, j, al));
    return {
      subaspek: 'Perbandingan dan persentase', w: 60,
      teks: urut
        ? `Pada bulan Maret, ${benda} naik ${a}% dibandingkan Februari. Pada bulan April, harganya turun ${b}% dibandingkan Maret. Dibandingkan Februari, harga pada bulan April ....`
        : `Pada awal semester, ${benda} naik ${a}%. Beberapa bulan kemudian, harga tersebut turun ${b}% dari harga setelah kenaikan. Dibandingkan harga sebelum kenaikan, harga terakhir ....`,
      benar, salah: salah.slice(0, 4),
      jl: `Misalkan harga awal 100. Setelah naik ${a}%: ${100 + a}. Setelah turun ${b}% dari ${100 + a}: ${fmt(((100 + a) * (100 - b)) / 100)}. Dibandingkan 100: ${benar.toLowerCase()}.`,
      jc: `Kalikan faktornya: ${(100 + a) / 100} × ${(100 - b) / 100} = ${fmt(((100 + a) * (100 - b)) / 10000)}.`,
      pu: 'Pilihan [[1]]: hasil pengurangan persentase langsung, kesalahan yang paling sering.',
      kl: 'Jika salah: perubahan persentase berturut-turut belum dihitung dengan faktor perkalian.',
    };
  },

  larutan(r) {
    for (;;) {
      const V = r.pilih([20, 30, 40, 50, 60, 80]);
      const p = r.pilih([20, 25, 30, 40, 45, 50, 60]);
      const q = r.pilih([10, 12, 15, 20, 24, 25, 30]);
      if (q >= p) continue;
      const air = (V * p) / q - V;
      if (!bulat(air) || air <= 0 || air > 200) continue;
      const salahA = (V * (p - q)) / 100;
      const salahB = (V * q) / p;
      const zat = r.pilih(['larutan disinfektan', 'larutan pupuk cair', 'larutan gula untuk uji laboratorium', 'cairan pembersih']);
      const pilihan = [
        S(`${fmt((V * p) / q)} liter`, 'info-pengganggu', 'Itu volume akhir larutan, bukan banyak air yang ditambahkan.'),
        S(`${fmt(salahA)} liter`, 'konsep-keliru', 'Mengalikan volume dengan selisih persentase, padahal yang tetap adalah banyak zat terlarut.'),
        S(`${fmt(Math.round(salahB * 10) / 10)} liter`, 'konsep-keliru', 'Membalik perbandingan konsentrasi.'),
        S(`${fmt(air + V / 10 * (air % 2 ? 1 : 2))} liter`, 'salah-hitung', 'Salah menghitung banyak zat terlarut.'),
      ];
      return {
        subaspek: 'Soal cerita multi-langkah', w: 75,
        teks: `Petugas memiliki ${V} liter ${zat} dengan kadar ${p}%. Untuk pemakaian rutin, kadarnya harus diturunkan menjadi ${q}% dengan menambahkan air. Berapa liter air yang harus ditambahkan?`,
        benar: `${fmt(air)} liter`, salah: pilihan,
        jl: `1) Zat terlarut tetap: ${p}% × ${V} = ${fmt((V * p) / 100)} liter. 2) Volume akhir agar kadar ${q}%: ${fmt((V * p) / 100)} ÷ ${q / 100} = ${fmt((V * p) / q)} liter. 3) Air ditambahkan = ${fmt((V * p) / q)} − ${V} = ${fmt(air)} liter.`,
        jc: `Kadar berbanding terbalik dengan volume: volume akhir = ${V} × ${p}/${q}. Kurangi volume awal.`,
        pu: 'Pilihan [[1]]: volume akhir sudah benar, tetapi lupa dikurangi volume awal.',
        kl: 'Jika salah: belum memakai prinsip "zat terlarut tetap" pada pengenceran.',
      };
    }
  },

  peluang(r) {
    for (;;) {
      const m = r.int(3, 6), b = r.int(2, 5), h = r.int(1, 4);
      const n = m + b + h;
      const jenis = r.pilih(['beda', 'satuMerah', 'sama']);
      const tot = C(n, 2);
      let num, ket, jl;
      if (jenis === 'beda') { num = m * b + m * h + b * h; ket = 'keduanya berbeda warna'; jl = `Pasangan beda warna = ${m}×${b} + ${m}×${h} + ${b}×${h} = ${num}.`; }
      else if (jenis === 'satuMerah') { num = tot - C(n - m, 2); ket = 'sekurang-kurangnya satu bola merah'; jl = `Komplemen: tanpa merah = C(${n - m},2) = ${C(n - m, 2)}. Jadi ${tot} − ${C(n - m, 2)} = ${num}.`; }
      else { num = C(m, 2) + C(b, 2) + C(h, 2); ket = 'keduanya berwarna sama'; jl = `Pasangan sama warna = C(${m},2) + C(${b},2) + C(${h},2) = ${num}.`; }
      const benar = pecahan(num, tot);
      const dengan = jenis === 'beda' ? 2 * (m * b + m * h + b * h) : jenis === 'satuMerah' ? n * n - (n - m) * (n - m) : m * m + b * b + h * h;
      const cand = [
        [pecahan(dengan, n * n), 'konsep-keliru', 'Menghitung seolah bola dikembalikan, padahal diambil sekaligus.'],
        [pecahan(jenis === 'satuMerah' ? m * (n - m) : tot - num, tot), 'pola-sebagian', jenis === 'satuMerah' ? 'Hanya menghitung tepat satu merah, lupa kasus dua merah.' : 'Menghitung kejadian komplemennya.'],
        [pecahan(num, n * (n - 1)), 'salah-hitung', 'Membagi dengan permutasi, padahal pasangan dihitung tanpa urutan.'],
        [pecahan(num, tot + n), 'salah-hitung', 'Salah menghitung banyak cara mengambil 2 bola.'],
        [pecahan(m, n), 'pola-sebagian', 'Hanya melihat peluang satu kali ambil.'],
      ];
      const salah = [];
      for (const [t, j, a] of cand) if (t !== benar && !salah.some((s) => s.t === t) && salah.length < 4) salah.push(S(t, j, a));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Peluang', w: 75,
        teks: `Sebuah kotak undian berisi ${m} bola merah, ${b} bola biru, dan ${h} bola hijau. Dua bola diambil sekaligus secara acak. Peluang terambil ${ket} adalah ....`,
        benar, salah,
        jl: `1) Banyak cara mengambil 2 dari ${n} bola = C(${n},2) = ${tot}. 2) ${jl} 3) Peluang = ${num}/${tot} = ${benar}.`,
        jc: jenis === 'satuMerah' ? 'Kata "sekurang-kurangnya" hampir selalu lebih cepat lewat komplemen.' : 'Hitung pasangan per warna, jangan lupa ambil sekaligus = kombinasi.',
        pu: 'Pilihan [[1]]: menganggap pengambilan dengan pengembalian.',
        kl: 'Jika salah: belum membedakan kombinasi dan permutasi, atau pengambilan dengan/tanpa pengembalian.',
      };
    }
  },

  panitia(r) {
    for (;;) {
      const p = r.int(4, 7), w = r.int(3, 6), k = r.pilih([3, 4]);
      const jenis = r.pilih(['minimal', 'tepat', 'ketua']);
      let benar, teksSyarat, jl, cand;
      if (jenis === 'minimal') {
        benar = C(p + w, k) - C(p, k);
        teksSyarat = `sekurang-kurangnya satu orang perempuan`;
        jl = `Total tanpa syarat C(${p + w},${k}) = ${C(p + w, k)}. Tanpa perempuan sama sekali C(${p},${k}) = ${C(p, k)}. Jadi ${C(p + w, k)} − ${C(p, k)} = ${benar}.`;
        cand = [[C(p + w, k), 'pola-sebagian', 'Mengabaikan syarat sekurang-kurangnya satu perempuan.'], [w * C(p + w - 1, k - 1), 'konsep-keliru', 'Memilih satu perempuan dulu lalu sisanya bebas, sehingga banyak susunan terhitung ganda.'], [C(p, k), 'salah-tanda', 'Itu banyak susunan tanpa perempuan, kebalikan dari yang ditanya.'], [C(w, 1) * C(p, k - 1), 'pola-sebagian', 'Hanya menghitung kasus tepat satu perempuan.']];
      } else if (jenis === 'tepat') {
        benar = C(w, 2) * C(p, k - 2);
        teksSyarat = `tepat dua orang perempuan`;
        jl = `Pilih 2 perempuan dari ${w}: C(${w},2) = ${C(w, 2)}. Pilih ${k - 2} laki-laki dari ${p}: C(${p},${k - 2}) = ${C(p, k - 2)}. Dikalikan: ${benar}.`;
        cand = [[C(w, 2) + C(p, k - 2), 'konsep-keliru', 'Menjumlahkan, padahal kedua pilihan terjadi bersamaan (dikalikan).'], [w * (w - 1) * C(p, k - 2), 'konsep-keliru', 'Memakai permutasi untuk memilih perempuan, padahal urutan tidak penting.'], [C(p + w, k), 'pola-sebagian', 'Mengabaikan syarat tepat dua perempuan.'], [C(w, 2) * C(p + w - 2, k - 2), 'pola-sebagian', 'Sisa anggota dipilih dari semua orang, sehingga bisa lebih dari dua perempuan.']];
      } else {
        benar = (p + w) * (p + w - 1) * C(p + w - 2, k - 2);
        teksSyarat = `satu orang menjadi ketua, satu orang menjadi sekretaris, dan sisanya anggota biasa`;
        jl = `Ketua: ${p + w} cara. Sekretaris: ${p + w - 1} cara. Anggota biasa (tanpa urutan): C(${p + w - 2},${k - 2}) = ${C(p + w - 2, k - 2)}. Total ${benar}.`;
        cand = [[C(p + w, k), 'pola-sebagian', 'Mengabaikan bahwa jabatan ketua dan sekretaris berbeda.'], [(p + w) * (p + w - 1) * (p + w - 2) * (k === 4 ? p + w - 3 : 1), 'konsep-keliru', 'Menganggap semua anggota berurutan (permutasi penuh).'], [C(p + w, 2) * C(p + w - 2, k - 2), 'pola-sebagian', 'Ketua dan sekretaris dipilih tanpa memperhatikan urutan jabatan.'], [(p + w) * (p + w - 1), 'pola-sebagian', 'Lupa memilih anggota biasa.']];
      }
      const salah = [];
      for (const [t, j, a] of cand) if (t !== benar && !salah.some((s) => s.t === fmt(t)) && salah.length < 4) salah.push(S(fmt(t), j, a));
      if (salah.length < 4) continue;
      const unit = r.pilih(['tim penyusun standar pelayanan', 'panitia seleksi pegawai teladan', 'tim audit internal', 'panitia peringatan hari jadi kabupaten']);
      return {
        subaspek: 'Kaidah pencacahan', w: 90,
        teks: `Sebuah unit kerja memiliki ${p} pegawai laki-laki dan ${w} pegawai perempuan. Akan dibentuk ${unit} beranggotakan ${k} orang dengan syarat ${teksSyarat}. Banyak susunan yang mungkin adalah ....`,
        benar: fmt(benar), salah,
        jl, jc: jenis === 'minimal' ? '"Sekurang-kurangnya" = total dikurangi kasus yang tidak memenuhi.' : 'Tentukan dulu apakah urutan berpengaruh (jabatan berbeda) atau tidak.',
        pu: 'Pilihan [[1]] adalah hasil yang muncul jika satu syarat diabaikan atau diperlakukan keliru.',
        kl: 'Jika salah: membedakan kombinasi dan permutasi, serta kapan dikalikan atau dijumlahkan.',
      };
    }
  },

  umur(r) {
    for (;;) {
      const p = r.int(2, 7), q = r.int(1, 6), rr = r.int(1, 6), s = r.int(1, 6);
      const t = r.pilih([4, 5, 6, 8, 10, 12]);
      if (gcd(p, q) !== 1 || gcd(rr, s) !== 1) continue;
      const den = s * p - rr * q;
      if (den === 0) continue;
      const k = (t * (s - rr)) / den;
      if (!bulat(k) || k <= 0) continue;
      const A = p * k, B = q * k;
      if (A - t <= 0 || B - t <= 0 || A > 80 || B > 80 || A === B) continue;
      if ((A - t) * s !== (B - t) * rr) continue;
      const [n1, n2] = r.ambil(NAMA, 2);
      const cand = [[B, 'info-pengganggu', `Itu umur ${n2} sekarang.`], [A - t, 'info-pengganggu', `Itu umur ${n1} ${t} tahun lalu.`], [A + B, 'salah-hitung', 'Menjumlahkan kedua umur.'], [A + t, 'salah-tanda', `Menambah ${t} tahun, padahal kondisi kedua terjadi di masa lalu.`], [k, 'pola-sebagian', 'Berhenti pada nilai pengali perbandingan.']];
      const salah = [];
      for (const [v, j, a] of cand) if (v !== A && !salah.some((x) => x.t === `${v} tahun`) && salah.length < 4) salah.push(S(`${v} tahun`, j, a));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Perbandingan dan persentase', w: 75,
        teks: `Perbandingan umur ${n1} dan ${n2} saat ini adalah ${p} : ${q}. ${t} tahun yang lalu, perbandingan umur mereka ${rr} : ${s}. Berapa umur ${n1} saat ini?`,
        benar: `${A} tahun`, salah,
        jl: `1) Misalkan umur ${n1} = ${p}k dan ${n2} = ${q}k. 2) (${p}k − ${t}) : (${q}k − ${t}) = ${rr} : ${s}, sehingga ${s}(${p}k − ${t}) = ${rr}(${q}k − ${t}). 3) ${den}k = ${t * (s - rr)}, k = ${k}. 4) Umur ${n1} = ${p} × ${k} = ${A} tahun.`,
        jc: `Uji pilihan: umur ${n1} harus kelipatan ${p}. Untuk ${A}: ${n2} = ${B}; ${t} tahun lalu ${A - t} : ${B - t} = ${rr} : ${s}. Cocok.`,
        pu: 'Pilihan [[1]] dan [[2]]: angka yang benar untuk orang atau waktu yang berbeda.',
        kl: 'Jika salah: tertukar subjek atau waktu yang ditanya.',
      };
    }
  },

  bagiUang(r) {
    for (;;) {
      const a = r.int(2, 5), b = r.int(2, 6), c = r.int(2, 6), d = r.int(2, 7);
      if (gcd(a, b) !== 1 || gcd(c, d) !== 1 || b === c) continue;
      const A = a * c, B = b * c, Cc = b * d;
      const g = gcd(gcd(A, B), Cc);
      const [x, y, z] = [A / g, B / g, Cc / g];
      const satuan = r.pilih([50000, 100000, 150000, 200000]);
      const T = (x + y + z) * satuan;
      const benar = z * satuan;
      const salahRasio = (d / (a + b + d)) * T;
      const [n1, n2, n3] = r.ambil(NAMA, 3);
      const cand = [[y * satuan, 'info-pengganggu', `Itu bagian ${n2}.`], [salahRasio, 'konsep-keliru', `Langsung menggabungkan ${a} : ${b} dan ${c} : ${d} menjadi ${a} : ${b} : ${d} tanpa menyamakan bagian ${n2}.`], [x * satuan, 'info-pengganggu', `Itu bagian ${n1}.`], [(z * satuan) + satuan, 'salah-hitung', 'Salah menyamakan perbandingan.']];
      const salah = [];
      for (const [v, j, al] of cand) if (bulat(v) && v !== benar && !salah.some((s) => s.t === rp(v)) && salah.length < 4) salah.push(S(rp(v), j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Perbandingan dan persentase', w: 75,
        teks: `Dana hibah sebesar ${rp(T)} dibagikan kepada tiga kelompok usaha milik ${n1}, ${n2}, dan ${n3}. Perbandingan bagian ${n1} dan ${n2} adalah ${a} : ${b}, sedangkan perbandingan bagian ${n2} dan ${n3} adalah ${c} : ${d}. Berapa bagian ${n3}?`,
        benar: rp(benar), salah,
        jl: `1) Samakan bagian ${n2}: ${a} : ${b} = ${A} : ${B}, dan ${c} : ${d} = ${B} : ${Cc}. 2) Gabungan ${n1} : ${n2} : ${n3} = ${A} : ${B} : ${Cc} = ${x} : ${y} : ${z}. 3) Bagian ${n3} = ${z}/${x + y + z} × ${fmt(T)} = ${rp(benar)}.`,
        jc: `Kalikan silang agar suku ${n2} sama (KPK ${b} dan ${c}), lalu bagi total.`,
        pu: 'Pilihan [[2]]: menggabungkan dua perbandingan tanpa menyamakan suku tengah.',
        kl: 'Jika salah: belum menyamakan suku bersama pada perbandingan berantai.',
      };
    }
  },

  venn(r) {
    for (;;) {
      const N = r.pilih([60, 80, 90, 100, 120, 150]);
      const a = r.int(Math.floor(N * 0.35), Math.floor(N * 0.7));
      const b = r.int(Math.floor(N * 0.3), Math.floor(N * 0.65));
      const c = r.int(3, Math.floor(N * 0.2));
      const both = a + b + c - N;
      if (both <= 2 || both >= Math.min(a, b) - 2) continue;
      const hanyaA = a - both, hanyaB = b - both;
      const [X, Y] = r.pilih([['pelatihan analisis data', 'pelatihan penulisan naskah dinas'], ['kelas bahasa Inggris', 'kelas komputer'], ['vaksinasi influenza', 'pemeriksaan kesehatan berkala'], ['lomba inovasi', 'lomba kebersihan unit']]);
      const cand = [[both, 'info-pengganggu', 'Itu banyak pegawai yang mengikuti keduanya.'], [hanyaB, 'info-pengganggu', `Itu banyak yang hanya mengikuti ${Y}.`], [a - c, 'konsep-keliru', 'Mengurangkan data yang tidak berkaitan.'], [N - b, 'pola-sebagian', `Lupa bahwa ${c} pegawai tidak mengikuti keduanya.`], [a + b - N, 'salah-hitung', 'Menghitung irisan tanpa memperhitungkan yang tidak ikut keduanya.']];
      const salah = [];
      for (const [v, j, al] of cand) if (v > 0 && v !== hanyaA && !salah.some((s) => s.t === `${v} orang`) && salah.length < 4) salah.push(S(`${v} orang`, j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Himpunan', w: 75,
        teks: `Dari ${N} pegawai sebuah dinas, ${a} orang mengikuti ${X}, ${b} orang mengikuti ${Y}, dan ${c} orang tidak mengikuti keduanya. Berapa pegawai yang hanya mengikuti ${X}?`,
        benar: `${hanyaA} orang`, salah,
        jl: `1) Yang mengikuti minimal satu = ${N} − ${c} = ${N - c}. 2) Irisan = ${a} + ${b} − ${N - c} = ${both}. 3) Hanya ${X} = ${a} − ${both} = ${hanyaA} orang.`,
        jc: `Hanya ${X} = (semua yang ikut sesuatu) − (yang ikut ${Y}) = ${N - c} − ${b} = ${hanyaA}.`,
        pu: 'Pilihan [[1]]: irisan sudah benar, tetapi yang ditanya "hanya" satu kegiatan.',
        kl: 'Jika salah: belum memisahkan "mengikuti" dan "hanya mengikuti".',
      };
    }
  },

  tiket(r) {
    for (;;) {
      const pd = r.pilih([15000, 20000, 25000, 30000, 35000]);
      const pa = r.pilih([8000, 10000, 12000, 15000]);
      if (pa >= pd) continue;
      const d = r.int(40, 160), a = r.int(30, 140);
      const n = d + a, R = d * pd + a * pa;
      const tempat = r.pilih(['museum daerah', 'taman wisata milik pemda', 'pertunjukan seni budaya', 'kebun raya daerah']);
      const cand = [[d, 'info-pengganggu', 'Itu banyak tiket dewasa.'], [Math.round(R / (pd + pa)), 'konsep-keliru', 'Membagi total pendapatan dengan jumlah kedua harga.'], [a + 10, 'salah-hitung', 'Salah mengurangkan persamaan.'], [n - Math.round(R / pd), 'konsep-keliru', 'Menganggap semua tiket berharga dewasa lalu mengurangkan.']];
      const salah = [];
      for (const [v, j, al] of cand) if (v > 0 && v !== a && !salah.some((s) => s.t === `${v} lembar`) && salah.length < 4) salah.push(S(`${v} lembar`, j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Soal cerita multi-langkah', w: 75,
        teks: `Pada suatu hari, ${tempat} menjual ${n} lembar tiket dengan pendapatan ${rp(R)}. Harga tiket dewasa ${rp(pd)} dan tiket anak ${rp(pa)}. Berapa lembar tiket anak yang terjual?`,
        benar: `${a} lembar`, salah,
        jl: `1) Misal d = dewasa, a = anak. d + a = ${n} dan ${fmt(pd)}d + ${fmt(pa)}a = ${fmt(R)}. 2) Kalikan persamaan pertama dengan ${fmt(pd)}: ${fmt(pd)}d + ${fmt(pd)}a = ${fmt(n * pd)}. 3) Kurangkan: ${fmt(pd - pa)}a = ${fmt(n * pd - R)}, a = ${a}.`,
        jc: `Andaikan semua tiket dewasa: ${fmt(n * pd)}. Kelebihannya ${fmt(n * pd - R)} berasal dari selisih harga ${fmt(pd - pa)} per tiket anak, jadi ${a} tiket anak.`,
        pu: 'Pilihan [[1]]: hitungan benar tetapi tertukar kategori tiket.',
        kl: 'Jika salah: belum lancar menyusun sistem persamaan dari soal cerita.',
      };
    }
  },

  pergiPulang(r) {
    const [v1, v2] = r.pilih([[40, 60], [30, 60], [60, 90], [45, 90], [20, 30], [36, 45], [40, 120], [50, 75], [60, 40], [72, 48]]);
    const h = (2 * v1 * v2) / (v1 + v2);
    const kend = r.pilih(['mobil dinas', 'bus antarkota', 'kendaraan operasional', 'sepeda motor']);
    const tujuan = r.pilih(['kantor kecamatan', 'lokasi posyandu', 'gudang logistik', 'balai desa']);
    const cand = [[(v1 + v2) / 2, 'konsep-keliru', 'Merata-ratakan kecepatan langsung, padahal waktu tempuh pergi dan pulang berbeda.'], [Math.abs(v2 - v1), 'salah-hitung', 'Mengurangkan kecepatan.'], [h + 4, 'salah-hitung', 'Salah menghitung total waktu.'], [Math.max(v1, v2) - 5, 'generalisasi', 'Menebak dari kecepatan yang lebih besar.']];
    const salah = [];
    for (const [v, j, al] of cand) if (v !== h && v > 0 && !salah.some((s) => s.t === `${fmt(v)} km/jam`) && salah.length < 4) salah.push(S(`${fmt(v)} km/jam`, j, al));
    const L = lcm(v1, v2);
    return {
      subaspek: 'Soal cerita multi-langkah', w: 60,
      teks: `Sebuah ${kend} berangkat ke ${tujuan} dengan kecepatan rata-rata ${v1} km/jam dan kembali melalui jalan yang sama dengan kecepatan rata-rata ${v2} km/jam. Kecepatan rata-rata untuk seluruh perjalanan pergi-pulang adalah ....`,
      benar: `${fmt(h)} km/jam`, salah,
      jl: `1) Misalkan jarak = ${L} km. 2) Waktu pergi ${L}/${v1} = ${L / v1} jam, pulang ${L}/${v2} = ${L / v2} jam. 3) Kecepatan rata-rata = total jarak ÷ total waktu = ${2 * L} ÷ ${L / v1 + L / v2} = ${fmt(h)} km/jam.`,
      jc: `Untuk jarak sama: 2 × v1 × v2 ÷ (v1 + v2) = 2 × ${v1} × ${v2} ÷ ${v1 + v2} = ${fmt(h)}.`,
      pu: 'Pilihan [[1]]: rata-rata biasa, jebakan paling umum.',
      kl: 'Jika salah: kecepatan rata-rata harus dihitung dari total jarak dan total waktu.',
    };
  },

  komposisi(r) {
    for (;;) {
      const p = r.pilih([60, 65, 70, 75, 80]);
      const q = r.pilih([50, 55, 60, 64, 70]);
      const k = r.pilih([10, 12, 15, 20, 24, 30]);
      if (q >= p) continue;
      const N = (q * k) / (p - q);
      if (!bulat(N) || N < 20 || N > 400) continue;
      const kel = r.pilih([['pegawai laki-laki', 'pegawai perempuan baru'], ['pegawai berstatus PNS', 'pegawai PPPK baru'], ['peserta dari dalam kota', 'peserta dari luar kota'], ['anggota senior', 'anggota baru']]);
      const cand = [[N + k, 'info-pengganggu', 'Itu jumlah setelah penambahan, bukan jumlah awal.'], [N - k, 'salah-tanda', 'Menganggap pegawai baru mengurangi jumlah, bukan menambah.'], [Math.round((k * 100) / (p - q)), 'konsep-keliru', 'Menganggap selisih persentase setara langsung dengan tambahan orang.'], [Math.round((q * k) / p), 'salah-hitung', 'Salah menyusun persamaan.']];
      const salah = [];
      for (const [v, j, al] of cand) if (bulat(v) && v !== N && !salah.some((s) => s.t === `${fmt(v)} orang`) && salah.length < 4) salah.push(S(`${fmt(v)} orang`, j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Perbandingan dan persentase', w: 75,
        teks: `Di sebuah instansi, ${p}% dari seluruh pegawainya adalah ${kel[0]}. Setelah ${k} ${kel[1]} bergabung (dan tidak ada yang keluar), persentase ${kel[0]} menjadi ${q}%. Berapa jumlah pegawai sebelum penambahan?`,
        benar: `${fmt(N)} orang`, salah,
        jl: `1) Jumlah ${kel[0]} tetap: ${p}% × N. 2) Setelah penambahan: ${p}% × N = ${q}% × (N + ${k}). 3) ${p - q}% × N = ${q}% × ${k}, N = ${q} × ${k} ÷ ${p - q} = ${fmt(N)}.`,
        jc: `Kelompok yang tidak berubah adalah kunci. Uji pilihan: ${p}% × ${fmt(N)} = ${fmt((p * N) / 100)}, dan ${fmt((p * N) / 100)} ÷ ${fmt(N + k)} = ${q}%.`,
        pu: 'Pilihan [[1]]: angka yang benar untuk keadaan sesudah, bukan sebelum.',
        kl: 'Jika salah: belum mencari besaran yang tetap sebelum dan sesudah perubahan.',
      };
    }
  },

  hitungCepat(r) {
    for (;;) {
      const a = r.pilih([0.25, 0.125, 0.75, 0.375, 0.2, 0.6]);
      const pa = r.pilih([16, 24, 32, 40, 48, 64, 72, 80, 96]);
      const [fp, fq] = r.pilih([[3, 8], [5, 8], [2, 3], [3, 4], [4, 5], [5, 6], [7, 8]]);
      const pb = r.pilih([24, 48, 72, 96, 120, 144]);
      const pc = r.pilih([12.5, 37.5, 62.5, 87.5, 25, 75]);
      const pq = r.pilih([16, 32, 48, 64, 80, 96]);
      const A = a * pa, B = (fp * pb) / fq, Cc = (pc * pq) / 100;
      if (![A, B, Cc].every(bulat)) continue;
      const hasil = A + B - Cc;
      const desA = fmt(a);
      const cand = [[A + B + Cc, 'salah-tanda', 'Mengubah tanda kurang menjadi tambah pada suku terakhir.'], [A + (fp * pb) / (fq + 1) - Cc, 'salah-hitung', 'Salah mengubah pecahan biasa.'], [A + B - (pc * pq) / 10, 'salah-hitung', 'Salah menggeser koma persen.'], [hasil + 2, 'salah-hitung', 'Salah menjumlahkan di langkah akhir.'], [(A + B) - Cc / 2, 'salah-hitung', 'Salah menghitung persen.']];
      const salah = [];
      for (const [v, j, al] of cand) if (v !== hasil && !salah.some((x) => x.t === fmt(v)) && salah.length < 4) salah.push(S(fmt(v), j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Berhitung sederhana', w: 60,
        teks: `Hasil dari ${desA} × ${pa} + ${fp}/${fq} × ${pb} − ${fmt(pc)}% × ${pq} adalah ....`,
        benar: fmt(hasil), salah,
        jl: `${desA} × ${pa} = ${fmt(A)}; ${fp}/${fq} × ${pb} = ${fmt(B)}; ${fmt(pc)}% × ${pq} = ${fmt(Cc)}. Hasil: ${fmt(A)} + ${fmt(B)} − ${fmt(Cc)} = ${fmt(hasil)}.`,
        jc: `Hafalkan padanan pecahan: 0,125 = 1/8, 0,375 = 3/8, 12,5% = 1/8, 37,5% = 3/8, 62,5% = 5/8, 87,5% = 7/8. Setelah itu semua suku bisa dihitung di kepala.`,
        pu: 'Pilihan [[1]]: tanda operasi terakhir terlewat, kesalahan paling sering saat terburu-buru.',
        kl: 'Jika salah: belum hafal padanan desimal, pecahan, dan persen yang umum.',
      };
    }
  },
  jam(r) {
    for (;;) {
      const h = r.int(1, 11), m = r.pilih([10, 20, 24, 30, 36, 40, 48, 50]);
      let sudut = Math.abs(30 * h - 5.5 * m);
      if (sudut > 180) sudut = 360 - sudut;
      if (!bulat(sudut * 2)) continue;
      let salahA = Math.abs(30 * h - 6 * m); if (salahA > 180) salahA = 360 - salahA;
      const cand = [[salahA, 'pola-sebagian', 'Lupa bahwa jarum jam ikut bergerak seiring berjalannya menit.'], [360 - sudut, 'konsep-keliru', 'Menghitung sudut refleks (lebih dari 180°), padahal yang diminta sudut terkecil.'], [Math.abs(30 * h - 5 * m) > 180 ? 360 - Math.abs(30 * h - 5 * m) : Math.abs(30 * h - 5 * m), 'salah-hitung', 'Salah menghitung kecepatan jarum menit (6° per menit).'], [sudut + 15, 'salah-hitung', 'Salah menghitung pergeseran jarum jam.']];
      const salah = [];
      for (const [v, j, al] of cand) if (v !== sudut && !salah.some((s) => s.t === `${fmt(v)}°`) && salah.length < 4) salah.push(S(`${fmt(v)}°`, j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Berhitung', w: 60,
        teks: `Rapat koordinasi dimulai tepat pukul ${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}. Berapa besar sudut terkecil yang dibentuk jarum jam dan jarum menit pada jam dinding analog saat itu?`,
        benar: `${fmt(sudut)}°`, salah,
        jl: `1) Jarum menit: ${m} × 6° = ${6 * m}°. 2) Jarum jam: ${h} × 30° + ${m} × 0,5° = ${fmt(30 * h + 0.5 * m)}°. 3) Selisih ${fmt(Math.abs(30 * h - 5.5 * m))}°${Math.abs(30 * h - 5.5 * m) > 180 ? `, sudut terkecil 360° − itu = ${fmt(sudut)}°` : ''}.`,
        jc: 'Rumus cepat: |30 × jam − 5,5 × menit|, lalu ambil yang ≤ 180°.',
        pu: 'Pilihan [[1]]: lupa pergeseran jarum jam sebesar 0,5° per menit.',
        kl: 'Jika salah: jarum jam tidak diam di angka jam, tetapi bergerak 0,5° per menit.',
      };
    }
  },

  bunga(r) {
    for (;;) {
      const M = r.pilih([2, 3, 4, 5, 6, 8, 10, 12]) * 1000000;
      const b = r.pilih([4, 5, 6, 8, 9, 12]);
      const t = r.pilih([3, 4, 6, 8, 9, 10]);
      const pajak = r.pilih([10, 20]);
      const bunga = (M * b * t) / 1200;
      const bersih = (bunga * (100 - pajak)) / 100;
      if (!bulat(bersih) || bersih % 100) continue;
      const benar = M + bersih;
      const cand = [[M + bunga, 'pola-sebagian', 'Lupa memotong pajak bunga.'], [M + (M * b * (100 - pajak)) / 10000, 'konsep-keliru', 'Memakai bunga setahun penuh, padahal hanya beberapa bulan.'], [((M + bunga) * (100 - pajak)) / 100, 'konsep-keliru', 'Memotong pajak dari seluruh saldo, padahal pajak hanya dari bunga.'], [M + bunga - (M * pajak) / 1000, 'salah-hitung', 'Salah menghitung besarnya pajak.']];
      const salah = [];
      for (const [v, j, al] of cand) if (bulat(v) && v !== benar && !salah.some((s) => s.t === rp(v)) && salah.length < 4) salah.push(S(rp(v), j, al));
      if (salah.length < 4) continue;
      const n = r.pilih(NAMA);
      return {
        subaspek: 'Perbandingan dan persentase', w: 75,
        teks: `${n} menabung ${rp(M)} di bank dengan bunga tunggal ${b}% per tahun. Bunga yang diterima dikenai pajak ${pajak}%. Berapa saldo tabungan ${n} setelah ${t} bulan jika tidak ada penarikan dan biaya lain?`,
        benar: rp(benar), salah,
        jl: `1) Bunga ${t} bulan = ${b}% × ${t}/12 × ${fmt(M)} = ${fmt(bunga)}. 2) Pajak ${pajak}% dari bunga = ${fmt((bunga * pajak) / 100)}. 3) Bunga bersih ${fmt(bersih)}. 4) Saldo = ${fmt(M)} + ${fmt(bersih)} = ${rp(benar)}.`,
        jc: `Bunga bersih = ${b}% × ${(100 - pajak) / 100} × ${t}/12 × modal.`,
        pu: 'Pilihan [[1]]: hitungan bunga benar, tetapi pajaknya terlewat.',
        kl: 'Jika salah: urutan potongan (pajak hanya atas bunga) atau satuan waktu (bulan vs tahun).',
      };
    }
  },
};

// ---------- Deret ----------
const deret = {
  selangSeling(r) {
    for (;;) {
      const a = r.int(2, 6), k = r.pilih([2, 3]);
      const b = r.int(3, 12), d0 = r.int(2, 5), dd = r.pilih([1, 2, 3]);
      const ganjil = [a, a * k, a * k * k, a * k ** 3, a * k ** 4];
      const genap = [b]; let d = d0;
      for (let i = 0; i < 4; i++) { genap.push(genap[i] + d); d += dd; }
      if (ganjil[3] > 400) continue;
      const tampil = [ganjil[0], genap[0], ganjil[1], genap[1], ganjil[2], genap[2], ganjil[3], genap[3]];
      const s9 = ganjil[4], s10 = genap[4];
      const dTerakhir = genap[3] - genap[2];
      const cand = [[`${s10}, ${s9}`, 'salah-urutan', 'Kedua nilai benar tetapi urutannya tertukar: suku ke-9 milik deret posisi ganjil.'], [`${s9}, ${genap[3] + dTerakhir}`, 'pola-sebagian', 'Selisih deret genap dianggap tetap, padahal selisihnya ikut bertambah.'], [`${ganjil[3] + (ganjil[3] - ganjil[2])}, ${s10}`, 'konsep-keliru', 'Deret ganjil dianggap aritmetika, padahal geometri (dikali).'], [`${s9}, ${s10 + dd}`, 'salah-hitung', 'Salah menghitung pertambahan selisih.'], [`${genap[3] + dTerakhir}, ${s9}`, 'salah-urutan', 'Membaca deret sebagai satu pola.']];
      const benar = `${s9}, ${s10}`;
      const salah = [];
      for (const [t, j, al] of cand) if (t !== benar && !salah.some((s) => s.t === t) && salah.length < 4) salah.push(S(t, j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Deret campuran', w: 60,
        teks: `Tentukan dua suku berikutnya dari deret: ${tampil.join(', ')}, ..., ...`,
        benar, salah,
        jl: `1) Posisi ganjil: ${ganjil.slice(0, 4).join(', ')} (×${k}), suku ke-9 = ${s9}. 2) Posisi genap: ${genap.slice(0, 4).join(', ')} dengan selisih ${genap[1] - genap[0]}, ${genap[2] - genap[1]}, ${genap[3] - genap[2]} (bertambah ${dd}), suku ke-10 = ${genap[3]} + ${dTerakhir + dd} = ${s10}.`,
        jc: 'Jika deret naik-turun tidak wajar, pisahkan menjadi dua deret selang-seling.',
        pu: 'Pilihan [[1]]: nilainya benar tetapi urutannya tertukar.',
        kl: 'Jika salah: belum terbiasa memecah deret selang-seling atau tergesa menentukan urutan.',
      };
    }
  },
  tingkatDua(r) {
    for (;;) {
      const a = r.int(1, 20), d0 = r.int(1, 6), dd = r.int(2, 5);
      const s = [a]; let d = d0;
      for (let i = 0; i < 7; i++) { s.push(s[i] + d); d += dd; }
      const benar = s[6];
      const salahA = s[5] + (s[5] - s[4]);
      const cand = [[salahA, 'pola-sebagian', 'Mengulang selisih terakhir, padahal selisihnya bertambah tetap.'], [s[5] + (s[5] - s[4]) + 2 * dd, 'salah-hitung', 'Menambah pertambahan selisih dua kali.'], [s[7], 'salah-urutan', 'Melompat satu suku.'], [benar - 1, 'salah-hitung', 'Salah menjumlahkan.'], [benar + dd - 1, 'salah-hitung', 'Salah menghitung selisih tingkat dua.']];
      const salah = [];
      for (const [v, j, al] of cand) if (v !== benar && !salah.some((x) => x.t === fmt(v)) && salah.length < 4) salah.push(S(fmt(v), j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Deret bertingkat', w: 60,
        teks: `Suku berikutnya dari deret ${s.slice(0, 6).join(', ')}, ... adalah ....`,
        benar: fmt(benar), salah,
        jl: `Selisih: ${s.slice(1, 6).map((v, i) => v - s[i]).join(', ')}. Selisihnya bertambah ${dd}, jadi selisih berikutnya ${s[6] - s[5]}. Suku berikutnya ${s[5]} + ${s[6] - s[5]} = ${benar}.`,
        jc: 'Jika selisih tingkat satu tidak tetap, cek selisih dari selisih.',
        pu: 'Pilihan [[1]]: memakai selisih terakhir lagi.',
        kl: 'Jika salah: belum memeriksa selisih tingkat dua.',
      };
    }
  },
  fibonacci(r) {
    for (;;) {
      const a = r.int(1, 6), b = r.int(2, 9), c = r.pilih([0, 0, 1, -1, 2]);
      const s = [a, b];
      for (let i = 2; i < 8; i++) s.push(s[i - 1] + s[i - 2] + c);
      if (s[7] > 300) continue;
      const benar = s[6];
      const cand = [[s[5] + s[4], 'pola-sebagian', 'Melewatkan konstanta tambahan pada setiap langkah.'], [s[5] + (s[5] - s[4]), 'konsep-keliru', 'Mengira deret aritmetika bertingkat.'], [2 * s[5], 'konsep-keliru', 'Mengira deret dikali 2.'], [benar + 2, 'salah-hitung', 'Salah menjumlahkan.'], [s[7], 'salah-urutan', 'Melompat satu suku.']];
      const salah = [];
      for (const [v, j, al] of cand) if (v !== benar && !salah.some((x) => x.t === fmt(v)) && salah.length < 4) salah.push(S(fmt(v), j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Deret penjumlahan suku', w: 60,
        teks: `Suku berikutnya dari deret ${s.slice(0, 6).join(', ')}, ... adalah ....`,
        benar: fmt(benar), salah,
        jl: `Setiap suku = jumlah dua suku sebelumnya${c ? ` ${c > 0 ? 'ditambah' : 'dikurangi'} ${Math.abs(c)}` : ''}. Contoh: ${s[2]} = ${s[0]} + ${s[1]}${c ? ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}` : ''}. Jadi ${s[4]} + ${s[5]}${c ? ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}` : ''} = ${benar}.`,
        jc: 'Jika selisih tidak berpola, coba jumlahkan dua suku berurutan.',
        pu: c ? 'Pilihan [[1]]: menjumlahkan dua suku tanpa konstanta tambahan.' : 'Pilihan [[1]] dan [[2]] muncul bila pola dicari dari selisih.',
        kl: 'Jika salah: pola deret belum dicoba dari hubungan antar dua suku sebelumnya.',
      };
    }
  },
  kaliTambah(r) {
    for (;;) {
      const a = r.int(1, 7), m = r.pilih([2, 3]), c = r.pilih([-3, -2, -1, 1, 2, 3, 4]);
      const s = [a];
      for (let i = 1; i < 7; i++) s.push(s[i - 1] * m + c);
      if (s[5] > 900 || s.some((v) => v <= 0)) continue;
      const benar = s[5];
      const cand = [[s[4] * m, 'pola-sebagian', `Hanya mengalikan ${m} tanpa ${c > 0 ? 'menambah' : 'mengurangi'} ${Math.abs(c)}.`], [s[4] + (s[4] - s[3]), 'konsep-keliru', 'Mengira selisihnya tetap.'], [s[4] * m - c, 'salah-tanda', 'Tanda konstanta dibalik.'], [s[4] + 2 * (s[4] - s[3]), 'konsep-keliru', 'Mengira selisihnya berlipat dua.'], [benar + m, 'salah-hitung', 'Salah mengalikan.']];
      const salah = [];
      for (const [v, j, al] of cand) if (v !== benar && !salah.some((x) => x.t === fmt(v)) && salah.length < 4) salah.push(S(fmt(v), j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Deret perkalian', w: 60,
        teks: `Suku berikutnya dari deret ${s.slice(0, 5).join(', ')}, ... adalah ....`,
        benar: fmt(benar), salah,
        jl: `Pola: suku berikutnya = suku sebelumnya × ${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)}. Contoh ${s[1]} = ${s[0]} × ${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)}. Jadi ${s[4]} × ${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)} = ${benar}.`,
        jc: 'Jika suku tumbuh hampir berlipat, cek "dikali lalu ditambah/dikurangi".',
        pu: 'Pilihan [[1]]: hanya bagian perkalian dari pola.',
        kl: 'Jika salah: pola gabungan kali-tambah belum dikenali.',
      };
    }
  },
  huruf(r) {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (;;) {
      const a = r.int(0, 8), d0 = r.int(1, 3), dd = r.pilih([1, 1, 2]);
      const pos = [a]; let d = d0;
      for (let i = 0; i < 7; i++) { pos.push(pos[i] + d); d += dd; }
      if (pos[6] > 25 + 26) continue;
      const L = (p) => A[((p % 26) + 26) % 26];
      const tampil = pos.slice(0, 5).map(L);
      const benar = `${L(pos[5])}, ${L(pos[6])}`;
      const cand = [[`${L(pos[4] + (pos[4] - pos[3]))}, ${L(pos[4] + 2 * (pos[4] - pos[3]))}`, 'pola-sebagian', 'Memakai lompatan terakhir berulang, padahal lompatannya bertambah.'], [`${L(pos[5])}, ${L(pos[6] + 1)}`, 'salah-hitung', 'Salah menghitung lompatan berikutnya.'], [`${L(pos[5] - 1)}, ${L(pos[6] - 1)}`, 'salah-hitung', 'Menghitung huruf awal sebagai lompatan pertama.'], [`${L(pos[6])}, ${L(pos[5])}`, 'salah-urutan', 'Urutan tertukar.'], [`${L(pos[5] + 1)}, ${L(pos[6] + 2)}`, 'salah-hitung', 'Salah menghitung posisi huruf.']];
      const salah = [];
      for (const [t, j, al] of cand) if (t !== benar && !salah.some((x) => x.t === t) && salah.length < 4) salah.push(S(t, j, al));
      if (salah.length < 4) continue;
      return {
        subaspek: 'Deret huruf', w: 60,
        teks: `Dua huruf berikutnya dari deret ${tampil.join(', ')}, ..., ... adalah ....`,
        benar, salah,
        jl: `Ubah huruf menjadi urutan alfabet: ${pos.slice(0, 5).map((p) => (p % 26) + 1).join(', ')}. Lompatan ${pos.slice(1, 5).map((p, i) => p - pos[i]).join(', ')} bertambah ${dd}. Lompatan berikutnya ${pos[5] - pos[4]} dan ${pos[6] - pos[5]}${pos[6] > 25 ? ' (setelah Z kembali ke A)' : ''}, menghasilkan ${benar}.`,
        jc: 'Tulis nomor urut alfabet di bawah setiap huruf. Hafalkan patokan E = 5, J = 10, O = 15, T = 20.',
        pu: 'Pilihan [[1]]: lompatannya dianggap tetap.',
        kl: 'Jika salah: belum mengubah huruf menjadi angka sebelum mencari pola.',
      };
    }
  },
  pangkat(r) {
    for (;;) {
      const tipe = r.pilih(['kuadrat', 'kubik', 'kuadratKurang']);
      const n0 = r.int(1, 5), c = r.int(-3, 5);
      const f = (n) => (tipe === 'kuadrat' ? n * n + c : tipe === 'kubik' ? n ** 3 + c : n * n - n + c);
      const s = Array.from({ length: 6 }, (_, i) => f(n0 + i));
      const hilang = r.int(2, 4);
      const benar = s[hilang];
      const tampil = s.map((v, i) => (i === hilang ? 'x' : v));
      const cand = [[(s[hilang - 1] + s[hilang + 1]) / 2, 'konsep-keliru', 'Mengambil nilai tengah dua suku di sekitarnya, seolah deretnya aritmetika.'], [benar + 1, 'salah-hitung', 'Salah menghitung konstanta.'], [benar - 2, 'salah-hitung', 'Salah menghitung pangkat.'], [s[hilang - 1] + (s[hilang - 1] - s[hilang - 2]), 'pola-sebagian', 'Mengulang selisih sebelumnya.'], [benar + 3, 'salah-hitung', 'Salah menambahkan selisih.']];
      const salah = [];
      for (const [v, j, al] of cand) if (bulat(v) && v !== benar && !salah.some((x) => x.t === fmt(v)) && salah.length < 4) salah.push(S(fmt(v), j, al));
      if (salah.length < 4) continue;
      const rum = tipe === 'kuadrat' ? `n² ${c >= 0 ? '+' : '−'} ${Math.abs(c)}` : tipe === 'kubik' ? `n³ ${c >= 0 ? '+' : '−'} ${Math.abs(c)}` : `n² − n ${c >= 0 ? '+' : '−'} ${Math.abs(c)}`;
      return {
        subaspek: 'Deret pangkat', w: 75,
        teks: `Nilai x pada deret ${tampil.join(', ')} adalah ....`,
        benar: fmt(benar), salah,
        jl: `Suku-suku mengikuti rumus ${rum} untuk n = ${n0}, ${n0 + 1}, ${n0 + 2}, dan seterusnya. Suku ke-${hilang + 1} memakai n = ${n0 + hilang}, sehingga x = ${benar}. Cek: suku sesudahnya ${s[hilang + 1]} juga cocok.`,
        jc: 'Jika selisih terus membesar dengan pola ganjil (3, 5, 7, ...) curigai kuadrat; selisih 7, 19, 37 curigai kubik.',
        pu: 'Pilihan [[1]]: rata-rata dua suku tetangga, yang hanya benar untuk deret aritmetika.',
        kl: 'Jika salah: belum hafal kuadrat dan kubik bilangan kecil sebagai patokan.',
      };
    }
  },
};

// ---------- Perbandingan kuantitatif ----------
const RELASI = ['P > Q', 'P < Q', 'P = Q', 'Hubungan P dan Q tidak dapat ditentukan', 'P = 2Q'];
const pk = {
  persenSimetri(r) {
    for (;;) {
      const a = r.int(12, 48), b = r.pilih([120, 150, 160, 180, 240, 250]);
      const c = r.pilih([96, 98, 102, 104]);
      const P = (a * b) / 100, Q = (b * a) / 100;
      const d = r.pilih([a + 1, a - 1, a + 2]);
      const R = (d * c) / 100;
      if (!bulat(P)) continue;
      const cmp = R > P ? 'P = Q < R' : R < P ? 'P = Q > R' : null;
      if (!cmp) continue;
      const opsi = ['P = Q > R', 'P = Q < R', 'P > Q > R', 'P < Q = R', 'Hubungan tidak dapat ditentukan'];
      const benar = cmp;
      const salah = opsi.filter((o) => o !== benar).map((o) => (o === 'P = Q > R' || o === 'P = Q < R'
        ? S(o, 'generalisasi', `Membulatkan ${c} menjadi 100 sehingga R tampak ${fmt(d)}, padahal nilainya ${fmt(R)}.`)
        : o === 'Hubungan tidak dapat ditentukan' ? S(o, 'konsep-keliru', 'Mengira persentase dengan basis berbeda tidak bisa dibandingkan.')
          : S(o, 'salah-hitung', 'Tidak menyadari bahwa a% dari b sama dengan b% dari a.')));
      return {
        subaspek: 'Perbandingan kuantitatif', w: 60,
        teks: `Diketahui P = ${a}% dari ${b}, Q = ${b}% dari ${a}, dan R = ${d}% dari ${c}. Hubungan yang tepat antara P, Q, dan R adalah ....`,
        benar, salah,
        jl: `P = ${fmt(P)}, Q = ${fmt(Q)}, R = ${d}% × ${c} = ${fmt(R)}. Jadi ${benar}.`,
        jc: `a% dari b selalu sama dengan b% dari a, jadi P = Q tanpa hitung. R ≈ ${d}% dari 100 = ${d}, dikoreksi ${c > 100 ? 'naik' : 'turun'} sedikit menjadi ${fmt(R)}. Bandingkan dengan ${fmt(P)}.`,
        pu: 'Pilihan yang memakai pembulatan basis 100 adalah jebakan utama karena selisihnya kecil.',
        kl: 'Jika salah: penaksiran terlalu kasar atau belum hafal sifat simetri persentase.',
      };
    }
  },
  akar(r) {
    for (;;) {
      const a = r.int(2, 6), b = r.int(-8, 12), x = r.int(-4, 9);
      const rhs = a * x - b;
      const rr = r.int(2, 9);
      const kasus = Math.abs(x) < rr ? 'tak' : x > rr ? 'besar' : x === rr ? 'samaAtau' : 'kecil';
      if (kasus === 'samaAtau' || x === -rr) continue;
      const benar = kasus === 'tak' ? 'Hubungan P dan Q tidak dapat ditentukan' : kasus === 'besar' ? 'P > Q' : 'P < Q';
      const salah = RELASI.filter((o) => o !== benar).map((o) => (o === 'Hubungan P dan Q tidak dapat ditentukan'
        ? S(o, 'generalisasi', 'Q memang punya dua kemungkinan, tetapi keduanya ada di sisi yang sama terhadap P.')
        : o === 'P > Q' || o === 'P < Q' ? S(o, 'pola-sebagian', `Hanya memakai akar positif Q = ${rr}, lupa Q = −${rr} juga memenuhi.`)
          : S(o, 'salah-hitung', 'Salah menyelesaikan persamaan.')));
      return {
        subaspek: 'Perbandingan kuantitatif', w: 60,
        teks: `Jika ${a}P ${b >= 0 ? '−' : '+'} ${Math.abs(b)} = ${rhs} dan Q² = ${rr * rr}, maka ....`,
        benar, salah,
        jl: `1) ${a}P = ${rhs + b}, P = ${x}. 2) Q² = ${rr * rr}, jadi Q = ${rr} atau Q = −${rr}. 3) ${kasus === 'tak' ? `P = ${x} lebih kecil dari ${rr} tetapi lebih besar dari −${rr}, sehingga hubungannya tidak dapat ditentukan.` : kasus === 'besar' ? `P = ${x} lebih besar dari keduanya, jadi P > Q.` : `P = ${x} lebih kecil dari keduanya, jadi P < Q.`}`,
        jc: 'Begitu melihat bentuk kuadrat, langsung tulis dua kemungkinan tanda, lalu bandingkan dengan P.',
        pu: 'Jebakan utama: lupa akar negatif dari bentuk kuadrat.',
        kl: 'Jika salah: belum otomatis memeriksa dua akar pada persamaan kuadrat.',
      };
    }
  },
  pecahanBanding(r) {
    for (;;) {
      const a = r.int(2, 9), b = r.int(a + 1, 13), c = r.int(2, 9), d = r.int(c + 1, 13);
      if (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a * d === b * c) continue;
      const P = a / b, Q = c / d;
      if (Math.abs(P - Q) > 0.05) continue;
      const e = r.pilih([0.2, 0.3, 0.4, 0.5, 0.6]);
      const Pv = P, Qv = Q;
      const R = Math.round(((P + Q) / 2) * 1000) / 1000;
      const urut = [['P', Pv], ['Q', Qv], ['R', R]].sort((x, y) => x[1] - y[1]).map((x) => x[0]);
      if (R === Pv || R === Qv) continue;
      const benar = `${urut[0]} < ${urut[1]} < ${urut[2]}`;
      const semua = ['P < Q < R', 'P < R < Q', 'Q < P < R', 'Q < R < P', 'R < P < Q', 'R < Q < P'];
      const salah = r.ambil(semua.filter((o) => o !== benar), 4).map((o) => S(o, o.split(' < ')[1] === urut[1] ? 'salah-urutan' : 'salah-hitung', 'Penaksiran desimal pecahan kurang teliti.'));
      void e;
      return {
        subaspek: 'Perbandingan kuantitatif', w: 75,
        teks: `Diketahui P = ${a}/${b}, Q = ${c}/${d}, dan R = ${fmt(R)}. Urutan yang benar dari yang terkecil adalah ....`,
        benar, salah,
        jl: `P = ${a}/${b} ≈ ${fmt(Math.round(P * 10000) / 10000)}, Q = ${c}/${d} ≈ ${fmt(Math.round(Q * 10000) / 10000)}, R = ${fmt(R)}. Urutan: ${benar}.`,
        jc: `Bandingkan P dan Q dengan kali silang: ${a} × ${d} = ${a * d} vs ${c} × ${b} = ${b * c}. R terletak di antara keduanya bila sama dengan rata-ratanya.`,
        pu: 'Pengecoh dibuat dengan selisih sangat kecil; menaksir satu desimal saja tidak cukup.',
        kl: 'Jika salah: gunakan kali silang untuk pecahan, dan hitung desimal sampai tiga angka.',
      };
    }
  },
};

export const TEMPLAT_CERITA = Object.keys(cerita);
export const TEMPLAT_DERET = Object.keys(deret);
export const TEMPLAT_PK = Object.keys(pk);
// Ulangi sampai lima pilihan berbeda dan semua angka sah.
function valid(f, r) {
  for (let i = 0; i < 500; i++) {
    const q = f(r);
    const semua = [q.benar, ...q.salah.map((x) => x.t)];
    if (q.salah.length === 4 && new Set(semua).size === 5 && !/NaN|undefined|Infinity/.test(JSON.stringify(q))) return q;
  }
  throw new Error('templat gagal menghasilkan soal sah');
}
export const buatCerita = (nama, r) => valid(cerita[nama], r);
export const buatDeret = (nama, r) => valid(deret[nama], r);
export const buatPK = (nama, r) => valid(pk[nama], r);
