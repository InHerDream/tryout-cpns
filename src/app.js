import { PAKET } from '../data/paket-01.js';
import { hitungSkor, SUBTES } from './skor.js';
import { diagnosis, rencanaLatihan, LABEL_KATEGORI } from './diagnosis.js';
import { gambarSoal, gambarSel } from './figur.js';

{
  const KUNCI_SIMPAN = 'tryout-paket-01';
  const SOAL = PAKET.soal; // urutan TWK, TIU, TKP seperti CAT
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const gabung = (xs) => (xs.length < 3 ? xs.join(' dan ') : `${xs.slice(0, -1).join(', ')}, dan ${xs.at(-1)}`);
  const nomorDari = (id) => SOAL.findIndex((q) => q.id === id) + 1;

  const kosong = () => ({ fase: 'mulai', jawaban: {}, ragu: {}, waktu: {}, idx: 0, mulaiPada: null, menit: '' });
  let state = kosong();
  let masukSoal = null; // timestamp saat soal aktif mulai dilihat
  let tik = null;

  function simpan() {
    try { localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(state)); } catch { /* penyimpanan tidak tersedia */ }
  }
  function muat() {
    try { const s = JSON.parse(localStorage.getItem(KUNCI_SIMPAN)); return s && s.fase ? { ...kosong(), ...s } : null; } catch { return null; }
  }

  function tampil(fase) {
    $('memuat').hidden = true;
    for (const f of ['mulai', 'ujian', 'hasil']) $('layar-' + f).hidden = f !== fase;
    $('status-ujian').hidden = fase !== 'ujian';
    $('progres').hidden = fase !== 'ujian';
    if (fase !== 'ujian') tutupPanel(false);
    window.scrollTo(0, 0);
  }

  // ---------- Layar mulai ----------
  function renderMulai() {
    const info = SUBTES.map((s) => {
      const daftar = SOAL.filter((q) => q.subtes === s);
      const aspek = [...new Set(daftar.map((q) => q.aspek))];
      return `<div class="komp-baris"><b>${s}</b><div class="komp-bar">${daftar.map(() => '<i style="flex:1"></i>').join('')}</div><span>${daftar.length} soal</span>
        <div class="komp-aspek">${esc(aspek.join(' · '))}</div></div>`;
    }).join('');
    $('komposisi').innerHTML = info + `<div class="komp-durasi"><span>${SOAL.length} soal</span><span>${PAKET.durasiDetik / 60} menit</span></div>`;
    const tersimpan = muat();
    $('btn-lanjut').hidden = !(tersimpan && tersimpan.fase === 'ujian' && sisaDetik(tersimpan) > 0);
    tampil('mulai');
  }

  // ---------- Ujian ----------
  const sisaDetik = (s = state) => Math.max(0, Math.round(PAKET.durasiDetik - (Date.now() - s.mulaiPada) / 1000));

  function catatWaktu() {
    if (masukSoal == null) return;
    const q = SOAL[state.idx];
    state.waktu[q.id] = (state.waktu[q.id] || 0) + (Date.now() - masukSoal) / 1000;
    masukSoal = Date.now();
  }

  function mulaiUjian(lanjut) {
    if (!lanjut) { state = kosong(); state.fase = 'ujian'; state.mulaiPada = Date.now(); }
    simpan();
    tampil('ujian');
    masukSoal = Date.now();
    renderSoal();
    clearInterval(tik);
    tik = setInterval(perbaruiTimer, 1000);
    perbaruiTimer();
  }

  function perbaruiTimer() {
    const s = sisaDetik();
    const el = $('timer');
    el.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    el.classList.toggle('mepet', s <= 300);
    if (s <= 0) submit();
  }

  function tampilOpsi(q, o) {
    return q.gambar ? `${gambarSel(q.gambar.jenis, o.gambar, o.teks)}<span class="sr">${esc(o.teks)}</span>` : `<span>${esc(o.teks)}</span>`;
  }

  function labelSoal(q) {
    return `${q.subtes} · ${q.aspek}${q.subaspek ? ' · ' + q.subaspek : ''}`;
  }

  function renderSoal() {
    const q = SOAL[state.idx];
    $('soal-nomor').textContent = `Soal ${state.idx + 1}`;
    $('soal-label').textContent = labelSoal(q);
    $('soal-teks').textContent = q.teks;
    $('soal-gambar').hidden = !q.gambar;
    $('soal-gambar').innerHTML = q.gambar ? gambarSoal(q.gambar) : '';
    $('soal-opsi').classList.toggle('opsi-gambar', !!q.gambar);
    $('soal-target').hidden = !q.targetDetik;
    $('soal-target').textContent = q.targetDetik ? `Target waktu: ${q.targetDetik} detik` : '';
    const dipilih = state.jawaban[q.id];
    $('soal-opsi').innerHTML = q.opsi.map((o) =>
      `<button role="radio" aria-checked="${o.huruf === dipilih}" data-huruf="${o.huruf}"><b>${o.huruf}</b>${tampilOpsi(q, o)}</button>`).join('');
    $('cek-ragu').checked = !!state.ragu[q.id];
    $('btn-sebelum').disabled = state.idx === 0;
    $('btn-berikut').textContent = state.idx === SOAL.length - 1 ? 'Ke ringkasan' : 'Berikutnya';
    renderGrid();
  }

  function perbaruiProgres() {
    const n = SOAL.filter((q) => state.jawaban[q.id]).length;
    $('progres-teks').textContent = `${n}/${SOAL.length} dijawab`;
    $('progres-isi').style.width = `${(n / SOAL.length) * 100}%`;
    $('btn-daftar').textContent = `Soal ${state.idx + 1}/${SOAL.length}`;
  }

  // Di ponsel, daftar nomor soal tampil sebagai lembar dari bawah.
  const modePonsel = () => matchMedia('(max-width: 860px)').matches;
  function bukaPanel() {
    if (!modePonsel()) return;
    $('panel-nomor').classList.add('buka');
    $('latar-panel').hidden = false;
    $('btn-daftar').setAttribute('aria-expanded', 'true');
    $('btn-tutup-panel').focus();
  }
  function tutupPanel(kembalikanFokus = true) {
    if (!$('panel-nomor').classList.contains('buka')) return;
    $('panel-nomor').classList.remove('buka');
    $('latar-panel').hidden = true;
    $('btn-daftar').setAttribute('aria-expanded', 'false');
    if (kembalikanFokus) $('btn-daftar').focus();
  }

  function renderGrid() {
    perbaruiProgres();
    let html = '';
    let sebelumnya = null;
    SOAL.forEach((q, i) => {
      if (q.subtes !== sebelumnya) { html += `<div class="pemisah">${q.subtes}</div>`; sebelumnya = q.subtes; }
      const kelas = [state.ragu[q.id] ? 'ragu' : state.jawaban[q.id] ? 'dijawab' : '', i === state.idx ? 'aktif' : ''].join(' ');
      html += `<button class="${kelas}" data-idx="${i}" aria-label="Soal ${i + 1}">${i + 1}</button>`;
    });
    $('grid-nomor').innerHTML = html;
  }

  function pindah(idx) {
    if (idx < 0 || idx >= SOAL.length) return;
    catatWaktu();
    state.idx = idx;
    simpan();
    renderSoal();
    $('konfirmasi').hidden = true;
  }

  function bukaKonfirmasi() {
    catatWaktu();
    const belum = SOAL.filter((q) => !state.jawaban[q.id]).length;
    const ragu = SOAL.filter((q) => state.ragu[q.id]).length;
    $('konfirmasi-teks').textContent = `${belum} soal belum dijawab dan ${ragu} soal ditandai ragu-ragu. Setelah submit, jawaban tidak bisa diubah.`;
    $('konfirmasi').hidden = false;
    bukaPanel();
    $('btn-kirim').focus();
  }

  function submit() {
    if (state.fase !== 'ujian') return;
    catatWaktu();
    clearInterval(tik);
    masukSoal = null;
    state.fase = 'hasil';
    state.selesaiPada = Date.now();
    simpan();
    renderHasil();
  }

  // ---------- Hasil ----------
  function renderHasil() {
    const h = hitungSkor(SOAL, state.jawaban);
    $('total-skor').textContent = h.total;
    $('total-maks').textContent = `/ ${h.maksTotal}`;
    const st = $('status');
    st.className = 'status ' + (h.lolosSemua ? 'lolos' : 'gagal');
    st.textContent = h.lolosSemua ? 'Lolos ambang batas' : 'Belum lolos';
    const gagal = SUBTES.filter((s) => !h[s].lolos);
    $('fokus').textContent = h.lolosSemua
      ? 'Ketiga subtes melewati ambang batas. Tingkatkan selisih aman, terutama pada subtes dengan persentase terendah.'
      : `Fokus latihan di ${gabung(gagal)}. Satu subtes di bawah ambang batas sudah membuat hasil SKD tidak lolos.`;

    $('bar-subtes').innerHTML = SUBTES.map((s) => {
      const r = h[s];
      const persen = (r.skor / r.maks) * 100;
      const ambang = (r.ambang / r.maks) * 100;
      return `<div class="bar-baris"><b>${s}</b>
        <div class="bar-trek" role="img" aria-label="${s} ${r.skor} dari ${r.maks}, ambang ${r.ambang}">
          <div class="bar-isi ${r.lolos ? 'ok' : ''}" style="width:${persen}%"></div>
          <span class="bar-ambang" style="left:calc(${ambang}% - 1px)"></span></div>
        <span class="bar-info ${r.lolos ? 'ok' : 'bad'}">${r.lolos ? 'LOLOS' : 'KURANG ' + r.kurang}</span>
        <span class="bar-angka">Skor ${r.skor} dari ${r.maks} · ambang ${r.ambang}</span></div>`;
    }).join('');

    const tbody = $('tabel-salah').querySelector('tbody');
    tbody.innerHTML = h.salah.map((s) => {
      const q = SOAL.find((x) => x.id === s.id);
      const kunci = s.subtes === 'TKP' ? `Skor ${s.skorDidapat} (terbaik ${s.terbaik})` : s.kunci;
      return `<tr><td data-l="No.">${nomorDari(s.id)}</td><td data-l="Subtes">${s.subtes}</td><td data-l="Aspek">${esc(q.aspek)}</td>
        <td data-l="Jawaban Anda" class="bad">${s.dipilih ?? 'Kosong'}</td><td data-l="Kunci / skor">${kunci}</td></tr>`;
    }).join('');
    $('tabel-salah').hidden = h.salah.length === 0;
    $('semua-benar').hidden = h.salah.length !== 0;

    renderDiagnosis(h);
    $('menit').value = state.menit || '';
    if (state.menit) buatRencana(state.menit, h);
    else $('rencana').innerHTML = '';
    for (const b of document.querySelectorAll('.tab button')) b.setAttribute('aria-selected', 'false');
    $('pembahasan').innerHTML = '<p class="kecil">Pilih subtes untuk membuka pembahasan.</p>';
    tampil('hasil');
    bukaBagian(state.bagian ?? null, false);
  }

  function renderDiagnosis(h) {
    const d = diagnosis(SOAL, state.jawaban, state.waktu);
    $('diag-ringkas').textContent = d.ringkasan;
    const gagal = SUBTES.filter((s) => !h[s].lolos);
    const serius = $('diag-serius');
    serius.hidden = gagal.length === 0;
    serius.textContent = gagal.length
      ? `Kelemahan serius: ${gabung(gagal.map((s) => `${s} kurang ${h[s].kurang} poin dari ambang`))}. Ini perlu jadi prioritas sebelum menambah materi lain.`
      : '';
    const maks = Math.max(1, ...Object.values(d.kategori));
    const teratas = Object.entries(d.kategori).sort((a, b) => b[1] - a[1])[0][0];
    $('diag-kategori').innerHTML = Object.entries(d.kategori).map(([k, n]) =>
      `<div class="kat-baris ${k === teratas && n > 0 ? 'top' : ''}"><span>${LABEL_KATEGORI[k]}</span>
        <div class="kat-trek"><i style="width:${(n / maks) * 100}%"></i></div><b>${n}</b></div>`).join('');
    $('diag-pola').innerHTML = d.polaTeratas.length
      ? d.polaTeratas.map((p) => `<li>${esc(p.label)} <span class="kecil">(${p.jumlah} soal)</span></li>`).join('')
      : '<li>Belum ada pola kesalahan.</li>';
    $('diag-butir').innerHTML = d.butir.length
      ? d.butir.map((b) => `<li><span><b>No. ${nomorDari(b.id)}</b><br><span class="tag">${b.subtes} · ${b.detik} dtk</span></span>
          <span>${b.dipilih ? `Memilih ${b.dipilih}: ` : ''}${esc(b.penyimpangan)} <span class="tag">(${LABEL_KATEGORI[b.kategori]})</span></span></li>`).join('')
      : '<li><span></span><span>Tidak ada penyimpangan yang perlu dianalisis.</span></li>';
  }

  function buatRencana(menit, h) {
    const d = diagnosis(SOAL, state.jawaban, state.waktu);
    const err = $('rencana-error');
    try {
      const r = rencanaLatihan(d, h, menit);
      err.hidden = true;
      $('rencana').innerHTML = r.map((hari) => `<div class="hari"><h3>Hari ${hari.hari}: ${esc(hari.fokus)}</h3>
        <p class="kecil">${esc(hari.catatan)}</p>
        <ol>${hari.blok.map((b) => `<li><b>${b.menit} mnt</b><span>${esc(b.kegiatan)}</span></li>`).join('')}</ol></div>`).join('');
      state.menit = String(menit);
      simpan();
    } catch (e) {
      err.hidden = false;
      err.textContent = e.message;
      $('rencana').innerHTML = '';
    }
  }

  // Diagnosis dan pembahasan hanya tampil setelah peserta memilih salah satunya.
  function bukaBagian(bagian, gulir = true) {
    for (const nama of ['diagnosis', 'pembahasan']) {
      $('bagian-' + nama).hidden = nama !== bagian;
      $('btn-buka-' + nama).setAttribute('aria-pressed', String(nama === bagian));
    }
    if (!bagian) return;
    state.bagian = bagian;
    simpan();
    if (bagian === 'pembahasan' && !document.querySelector('.tab button[aria-selected=true]')) renderPembahasan('TWK');
    if (gulir) $('bagian-' + bagian).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  // ---------- Pembahasan ----------
  function opsiTeks(q, huruf) { return q.opsi.find((o) => o.huruf === huruf)?.teks ?? ''; }

  function pembahasanTIU(q) {
    const p = q.pembahasan;
    return `<dl>
      <dt>Jalur lengkap</dt><dd>${esc(p.jalurLengkap)}</dd>
      <dt>Jalur tercepat</dt><dd>${esc(p.jalurCepat)}</dd>
      <dt>Pengecoh paling menjebak</dt><dd>${esc(p.pengecohUtama)}</dd>
      <dt>Letak jebakan tiap pengecoh</dt><dd><ul>${q.opsi.filter((o) => o.huruf !== q.kunci).map((o) => `<li><b>${o.huruf}.</b> ${esc(o.alasan)}</li>`).join('')}</ul></dd>
      <dt>Kelemahan yang tersingkap</dt><dd>${esc(p.kelemahan)}</dd></dl>`;
  }
  function pembahasanTWK(q) {
    const p = q.pembahasan;
    return `<dl>
      <dt>Konsep atau pasal</dt><dd>${esc(p.dasar)}</dd>
      <dt>Alasan pilihan lain keliru</dt><dd><ul>${Object.entries(p.alasanSalah).map(([h, t]) => `<li><b>${h}.</b> ${esc(t)} ${esc(q.opsi.find((o) => o.huruf === h).alasan)}</li>`).join('')}</ul></dd>
      <dt>Kata kunci pemicu</dt><dd>${esc(p.kataKunci)}</dd></dl>
      <div class="hafal"><b>Untuk dihafal:</b> ${esc(p.ringkasan)}</div>`;
  }
  function pembahasanTKP(q, dipilih) {
    const p = q.pembahasan;
    const urut = [...q.opsi].sort((a, b) => b.skor - a.skor);
    const kurang = (q.opsi.find((o) => o.huruf === dipilih)?.skor ?? 0) < 5;
    return `<ul class="skor-opsi">${urut.map((o) => `<li class="${o.huruf === dipilih ? 'dipilih' : ''}"><b>${o.huruf}</b><span class="s">${o.skor}</span><span>${esc(p.alasanSkor[o.huruf])}</span></li>`).join('')}</ul>
      <dl><dt>Pola skor 5 (${esc(q.aspek)})</dt><dd>${esc(p.polaSkor5)}</dd></dl>
      ${kurang ? `<div class="hafal"><b>Rumus ${esc(q.aspek.toLowerCase())}:</b> ${esc(p.rumus)}</div>` : ''}`;
  }

  function renderPembahasan(subtes) {
    for (const b of document.querySelectorAll('.tab button')) b.setAttribute('aria-selected', String(b.dataset.tab === subtes));
    const daftar = SOAL.filter((q) => q.subtes === subtes);
    let kepalaTKP = '';
    if (subtes === 'TKP') {
      const h = hitungSkor(SOAL, state.jawaban);
      kepalaTKP = `<p class="tkp-total">Skor TKP Anda: ${h.TKP.skor} dari ${h.TKP.maks}</p>`;
    }
    $('pembahasan').innerHTML = kepalaTKP + daftar.map((q) => {
      const dipilih = state.jawaban[q.id] ?? null;
      const benar = q.subtes === 'TKP' ? q.opsi.find((o) => o.huruf === dipilih)?.skor === 5 : dipilih === q.kunci;
      const status = q.subtes === 'TKP'
        ? `Jawaban Anda: ${dipilih ?? 'kosong'}${dipilih ? ` (skor ${q.opsi.find((o) => o.huruf === dipilih).skor})` : ' (skor 0)'}`
        : `Jawaban Anda: ${dipilih ?? 'kosong'} · Kunci: ${q.kunci}`;
      const isi = q.subtes === 'TIU' ? pembahasanTIU(q) : q.subtes === 'TWK' ? pembahasanTWK(q) : pembahasanTKP(q, dipilih);
      return `<article class="pb ${benar ? '' : 'salah'}">
        <div class="pb-kepala"><b>No. ${nomorDari(q.id)}</b><span class="label">${esc(labelSoal(q))}</span><span class="${benar ? '' : 'error'}">${status}</span></div>
        <details><summary>Lihat soal</summary><p class="teks">${esc(q.teks)}</p>
          ${q.gambar ? `<div class="soal-gambar">${gambarSoal(q.gambar)}</div><div class="opsi opsi-gambar pb-opsi">${q.opsi.map((o) => `<div class="pb-op ${o.huruf === (q.kunci) ? 'kunci' : ''}"><b>${o.huruf}</b>${gambarSel(q.gambar.jenis, o.gambar, o.teks)}</div>`).join('')}</div>
          <p class="teks"><b>Deskripsi gambar:</b> ${esc(q.deskripsi)}</p>` : ''}
          <ul>${q.opsi.map((o) => `<li><b>${o.huruf}.</b> ${esc(o.teks)}</li>`).join('')}</ul></details>
        ${q.subtes !== 'TKP' ? `<p><b>Jawaban benar ${q.kunci}:</b> ${esc(opsiTeks(q, q.kunci))}</p>` : ''}
        ${isi}</article>`;
    }).join('');
  }

  // ---------- Event ----------
  $('btn-mulai').addEventListener('click', () => mulaiUjian(false));
  $('btn-lanjut').addEventListener('click', () => { state = muat(); mulaiUjian(true); });
  $('btn-sebelum').addEventListener('click', () => pindah(state.idx - 1));
  $('btn-berikut').addEventListener('click', () => state.idx === SOAL.length - 1 ? bukaKonfirmasi() : pindah(state.idx + 1));
  $('soal-opsi').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-huruf]');
    if (!b) return;
    const q = SOAL[state.idx];
    state.jawaban[q.id] = state.jawaban[q.id] === b.dataset.huruf ? undefined : b.dataset.huruf;
    if (!state.jawaban[q.id]) delete state.jawaban[q.id];
    simpan();
    renderSoal();
  });
  $('cek-ragu').addEventListener('change', (e) => {
    const q = SOAL[state.idx];
    if (e.target.checked) state.ragu[q.id] = true; else delete state.ragu[q.id];
    simpan();
    renderGrid();
  });
  $('grid-nomor').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-idx]');
    if (b) { pindah(Number(b.dataset.idx)); tutupPanel(false); }
  });
  $('btn-daftar').addEventListener('click', bukaPanel);
  $('btn-tutup-panel').addEventListener('click', () => tutupPanel());
  $('latar-panel').addEventListener('click', () => tutupPanel());
  $('btn-selesai').addEventListener('click', bukaKonfirmasi);
  for (const b of document.querySelectorAll('.pilih-btn')) b.addEventListener('click', () => bukaBagian(b.dataset.bagian));
  $('btn-batal').addEventListener('click', () => { $('konfirmasi').hidden = true; masukSoal = Date.now(); });
  $('btn-kirim').addEventListener('click', submit);
  document.querySelector('.tab').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (b) renderPembahasan(b.dataset.tab);
  });
  $('form-rencana').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('menit').value.trim();
    buatRencana(v === '' ? NaN : Number(v), hitungSkor(SOAL, state.jawaban));
  });
  $('btn-ulang').addEventListener('click', () => {
    $('btn-ulang').hidden = true;
    $('ulang-konfirmasi').hidden = false;
    $('btn-ulang-batal').focus();
  });
  $('btn-ulang-batal').addEventListener('click', () => {
    $('ulang-konfirmasi').hidden = true;
    $('btn-ulang').hidden = false;
    $('btn-ulang').focus();
  });
  $('btn-ulang-ya').addEventListener('click', () => {
    try { localStorage.removeItem(KUNCI_SIMPAN); } catch { /* abaikan */ }
    state = kosong();
    $('ulang-konfirmasi').hidden = true;
    $('btn-ulang').hidden = false;
    renderMulai();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { tutupPanel(); return; }
    if (state.fase !== 'ujian' || e.target.closest('input,textarea') || $('panel-nomor').classList.contains('buka')) return;
    const h = e.key.toUpperCase();
    if (['A', 'B', 'C', 'D', 'E'].includes(h)) $('soal-opsi').querySelector(`[data-huruf="${h}"]`)?.click();
    else if (e.key === 'ArrowRight') pindah(state.idx + 1);
    else if (e.key === 'ArrowLeft') pindah(state.idx - 1);
  });

  // ---------- Boot ----------
  const tersimpan = muat();
  if (tersimpan?.fase === 'ujian') {
    state = tersimpan;
    if (sisaDetik() > 0) mulaiUjian(true); else { state.fase = 'ujian'; submit(); }
  } else if (tersimpan?.fase === 'hasil') {
    state = tersimpan;
    renderHasil();
  } else {
    renderMulai();
  }
}
