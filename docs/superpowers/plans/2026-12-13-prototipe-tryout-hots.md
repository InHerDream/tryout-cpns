# Prototipe Tryout SKD HOTS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Halaman web statis untuk mengerjakan 1 paket tryout SKD HOTS (10 TIU, 8 TWK, 8 TKP, 30 menit) lengkap dengan hasil, pembahasan, diagnosis, dan rencana 3 hari.

**Architecture:** Data soal di `data/paket-01.js` (objek JS, skema = calon tabel Supabase). Logika murni (skor, diagnosis, rencana) di modul ES terpisah yang diuji dengan `node --test`. UI vanilla JS satu halaman, tanpa build, state di localStorage.

**Tech Stack:** HTML, CSS, JavaScript ES modules, Node 20+ `node:test` untuk uji.

**Spec:** `docs/superpowers/specs/2026-12-13-prototipe-tryout-hots-design.md`

## Global Constraints
- Skor TIU/TWK: benar 5, salah/kosong 0. TKP: skor opsi 1–5, kosong 0.
- Ambang mini = ambang resmi × (maks mini / maks resmi): TWK 65/150, TIU 80/175, TKP 166/225, dibulatkan ke atas.
- Durasi 1800 detik; habis waktu = submit otomatis.
- Kunci, skor TKP, dan pembahasan tidak ada di DOM sebelum submit.
- Rujukan pasal/sejarah ditandai "(verifikasi di sumber resmi)". Label "Soal latihan buatan, bukan soal asli ujian".
- Bahasa Indonesia baku. Desain orisinal, tanpa merek situs acuan.

## Review Focus
- Waktu habis saat soal belum dijawab: dihitung kosong (0), bukan error.
- Reload halaman di tengah ujian: jawaban dan sisa waktu dipulihkan.
- Semua kosong: hasil tetap tampil, diagnosis menyebut "belum ada jawaban untuk dianalisis".
- Durasi latihan harian kosong/bukan angka: tombol rencana menolak dengan pesan.
- Semua benar: diagnosis tidak mengarang kelemahan.

---

### Task 1: Bank soal paket 01

**Files:** Create `data/paket-01.js`, `tests/data.test.js`

**Interfaces — Produces:** `export const PAKET` = `{id, judul, durasiDetik:1800, soal:Soal[]}`.
`Soal` = `{id, subtes:'TIU'|'TWK'|'TKP', aspek, teks, targetDetik?, opsi:[{huruf:'A'..'E', teks, skor?, jebakan?}], kunci?, pembahasan:{...}}`.
TIU pembahasan: `{jalurLengkap, jalurCepat, pengecohUtama, kelemahan}`. TWK: `{dasar, alasanSalah, kataKunci, ringkasan}`. TKP: `{alasanSkor:{A..E}, polaSkor5, rumus}`.
`jebakan` pada opsi salah TIU/TWK, salah satu dari: `salah-hitung`, `salah-urutan`, `info-pengganggu`, `salah-tanda`, `generalisasi`, `pola-sebagian`, `konsep-keliru`, `tampak-normatif`, `ejaan`.

- [ ] Tulis `tests/data.test.js`: jumlah TIU 10 (numerik 4, verbal 3, figural 3), TWK 8, TKP 8; tiap soal 5 opsi A–E; TIU/TWK punya `kunci` dan setiap opsi non-kunci punya `jebakan`; TIU `targetDetik` ≤ 90; TKP skor tiap soal adalah permutasi {1,2,3,4,5}; aspek TKP mencakup keenam aspek.
- [ ] Jalankan `node --test tests/*.test.js` → FAIL (modul belum ada).
- [ ] Tulis soal. Verifikasi setiap hitungan TIU dengan skrip terpisah.
- [ ] `node --test tests/*.test.js` → PASS. Commit.

### Task 2: Skor dan status ambang

**Files:** Create `src/skor.js`, `tests/skor.test.js`

**Interfaces — Produces:** `hitungSkor(soal, jawaban:{[id]:huruf}) -> {TIU:{skor,maks,ambang,lolos,kurang}, TWK:{...}, TKP:{...}, total, maksTotal, lolosSemua, salah:[{id,subtes,dipilih,kunci|skorDidapat}]}`.

- [ ] Tes: semua benar → TIU 50/50, TWK 40/40, TKP 40/40; semua kosong → 0 dan `lolosSemua=false`; ambang mini TIU = ceil(80×50/175)=23, TWK = ceil(65×40/150)=18, TKP = ceil(166×40/225)=30; TKP opsi skor 4 masuk `salah` dengan skorDidapat 4.
- [ ] FAIL → implement → PASS. Commit.

### Task 3: Diagnosis dan rencana 3 hari

**Files:** Create `src/diagnosis.js`, `tests/diagnosis.test.js`

**Interfaces — Consumes:** hasil `hitungSkor`, `PAKET.soal`, `waktu:{[id]:detik}`. **Produces:** `diagnosis(soal, jawaban, waktu) -> {kategori:{konsep,ketelitian,waktu,pengecoh}, penyimpangan:[{id,teks}], polaTeratas:[string] (≤3), ringkasan}`; `rencanaLatihan(diagnosis, hasil, menitPerHari:number) -> [{hari, blok:[{menit,kegiatan}]}]` (3 hari, total menit per hari = input).
Aturan kategori: soal salah dengan waktu > targetDetik×1,5 → `waktu`; jebakan `salah-hitung|salah-tanda|salah-urutan|ejaan` → `ketelitian`; `info-pengganggu|tampak-normatif|pola-sebagian` → `pengecoh`; `konsep-keliru|generalisasi` dan TKP skor ≤2 → `konsep`; kosong → `waktu`.

- [ ] Tes: aturan kategori di atas; semua benar → `polaTeratas` kosong dan ringkasan tanpa kelemahan; `rencanaLatihan(...,0)` dan `NaN` melempar Error; jumlah menit per hari = input.
- [ ] FAIL → implement → PASS. Commit.

### Task 4: UI halaman tryout

**Files:** Create `index.html`, `styles.css`, `src/app.js`

**Interfaces — Consumes:** `PAKET`, `hitungSkor`, `diagnosis`, `rencanaLatihan`.
Layar: Mulai → Ujian (timer, grid nomor berwarna per status, ragu-ragu, sebelum/berikut, submit dengan konfirmasi di halaman, bukan `confirm()`) → Hasil (total /130, status lolos, bar per subtes dengan penanda ambang seperti acuan, daftar soal salah + jawaban dipilih, tombol Pembahasan per subtes, diagnosis, input menit → rencana 3 hari). State di localStorage `tryout-paket-01`.

- [ ] Jalankan `python3 -m http.server` lalu skrip Playwright: kerjakan paket dengan jawaban campuran, submit, buka ketiga pembahasan, isi 60 menit, pastikan rencana muncul; reload di tengah ujian memulihkan jawaban; tanpa error konsol. Screenshot layar hasil.
- [ ] Commit, push ke `claude/project-thread-5dtftp`, terbitkan sebagai artifact privat.
