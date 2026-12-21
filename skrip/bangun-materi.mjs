// Membangun halaman Materi Belajar SKD (pastiasn.id/materi) dari materi/isi/*.html ke web/materi/.
// Hasilnya ikut di-commit, lalu disalin ke dist/ oleh skrip/bangun-situs.mjs seperti halaman statis lain.
// Jalankan: npm run materi:bangun
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { kelompok as kelompokSemua } from '../materi/daftar.mjs';

const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folderIsi = path.join(akar, 'materi', 'isi');
const keluar = path.join(akar, 'web', 'materi');
const situs = 'https://pastiasn.id';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Baca semua halaman beserta metadatanya: <!--meta {...} --> di baris pertama.
const semua = [];
for (const k of kelompokSemua) {
  for (const slug of k.halaman) {
    const berkas = path.join(folderIsi, `${slug}.html`);
    if (!existsSync(berkas)) {
      if (process.env.MATERI_SEBAGIAN) continue; // pratinjau saat sebagian halaman belum ditulis
      throw new Error(`Isi materi belum ada: ${berkas}`);
    }
    const mentah = readFileSync(berkas, 'utf8');
    const m = mentah.match(/^\s*<!--meta\s*(\{[\s\S]*?\})\s*-->/);
    if (!m) throw new Error(`Metadata tidak ditemukan di ${slug}.html`);
    const meta = JSON.parse(m[1]);
    for (const f of ['judul', 'ringkas']) if (!meta[f]) throw new Error(`${slug}: metadata "${f}" kosong`);
    let isi = mentah.slice(m[0].length).trim();
    // Beri id pada setiap <h2> agar bisa dijadikan daftar isi.
    const toc = [];
    let n = 0;
    isi = isi.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (_, attr = '', teks) => {
      const idAda = attr.match(/id="([^"]+)"/);
      const id = idAda ? idAda[1] : `b${++n}`;
      toc.push({ id, teks: teks.replace(/<[^>]+>/g, '') });
      return idAda ? `<h2${attr}>${teks}</h2>` : `<h2 id="${id}"${attr}>${teks}</h2>`;
    });
    const kata = isi.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    semua.push({ slug, kelompok: k, meta, isi, toc, menit: Math.max(3, Math.round(kata / 180)) });
  }
}

const kelompok = kelompokSemua
  .map((k) => ({ ...k, halaman: k.halaman.filter((s) => semua.some((y) => y.slug === s)) }))
  .filter((k) => k.halaman.length);

const gaya = readFileSync(path.join(akar, 'materi', 'gaya.css'), 'utf8');
const skrip = readFileSync(path.join(akar, 'materi', 'latihan.js'), 'utf8');

function kepala({ judul, deskripsi, kanonik }) {
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(judul)}</title>
<meta name="description" content="${esc(deskripsi)}">
<link rel="canonical" href="${situs}${kanonik}">
<meta property="og:title" content="${esc(judul)}">
<meta property="og:description" content="${esc(deskripsi)}">
<meta property="og:image" content="${situs}/aset/og.jpg">
<meta name="theme-color" content="#f5f4ef">
<script>try{if(localStorage.getItem("pasti-asn:tema")==="gelap")document.documentElement.setAttribute("data-tema","gelap")}catch(e){}</script>
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600&family=Nunito:wght@700;800&display=swap" rel="stylesheet">
<style>${gaya}</style>
</head>
<body>
<header class="kepala"><div class="pil"><a class="merek" href="/"><img src="/aset/lambang.png" alt="" width="36" height="36">Pasti ASN</a><nav class="kanan"><a class="tautan" href="/materi/">Materi</a><button class="tema" type="button" aria-label="Ganti tema terang atau gelap"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button><a class="masuk" href="/app/">Coba tryout</a></nav></div></header>`;
}

const kaki = `<footer class="kaki"><div class="lebar">
<p>Materi ini disusun tim Pasti ASN sebagai bahan belajar mandiri SKD CPNS. Pasti ASN adalah layanan latihan independen, tidak berafiliasi dengan BKN atau instansi pemerintah. Rujukan pasal dan aturan selalu cek ulang di sumber resmi.</p>
<p><a href="/">Beranda</a> · <a href="/materi/">Materi Belajar</a> · <a href="/app/">Tryout</a> · <a href="/faq">FAQ</a> · <a href="/privasi">Kebijakan Privasi</a> · <a href="/kontak">Kontak</a></p>
</div></footer>
<script>${skrip}</script>
</body>
</html>
`;

const labelSubtes = { TWK: 'twk', TIU: 'tiu', TKP: 'tkp', Dasar: 'dasar' };

rmSync(keluar, { recursive: true, force: true });
mkdirSync(keluar, { recursive: true });

semua.forEach((h, i) => {
  const sebelum = semua[i - 1];
  const sesudah = semua[i + 1];
  const navSamping = kelompok.map((k) => `<div class="grup"><p class="grup-judul">${esc(k.judul)}</p><ul>${k.halaman.map((s) => {
    const x = semua.find((y) => y.slug === s);
    return `<li><a href="/materi/${s}/"${s === h.slug ? ' aria-current="page"' : ''}>${esc(x.meta.judulPendek || x.meta.judul)}</a></li>`;
  }).join('')}</ul></div>`).join('');
  const html = kepala({ judul: `${h.meta.judul} | Materi SKD Pasti ASN`, deskripsi: h.meta.ringkas, kanonik: `/materi/${h.slug}/` }) + `
<div class="tata lebar">
<aside class="samping" aria-label="Semua materi"><details class="menu-materi"><summary>Semua materi</summary>${navSamping}</details></aside>
<main class="lembar">
<nav class="remah" aria-label="Lokasi"><a href="/materi/">Materi</a> <span>›</span> ${esc(h.kelompok.judul)}</nav>
<p class="label ${labelSubtes[h.kelompok.subtes] || ''}">${esc(h.kelompok.subtes === 'Dasar' ? 'Mulai di sini' : h.kelompok.subtes)}${h.meta.kelompok && h.meta.kelompok !== h.kelompok.subtes ? ' · ' + esc(h.meta.kelompok) : ''}</p>
<h1>${esc(h.meta.judul)}</h1>
<p class="ringkas-atas">${esc(h.meta.ringkas)}</p>
<p class="info">± ${h.menit} menit baca${h.meta.bobot ? ' · ' + esc(h.meta.bobot) : ''}</p>
${h.toc.length > 2 ? `<nav class="daftar-isi" aria-label="Daftar isi"><p>Di halaman ini</p><ol>${h.toc.map((t) => `<li><a href="#${t.id}">${esc(t.teks)}</a></li>`).join('')}</ol></nav>` : ''}
<article class="isi">
${h.isi}
</article>
<div class="ajak"><div><p class="ajak-judul">Sudah paham? Uji dirimu dengan soal waktu nyata.</p><p>Kerjakan tryout SKD lengkap 110 soal, lalu lihat diagnosis subtes yang perlu dikejar.</p></div><a class="tombol" href="/app/">Mulai tryout</a></div>
<nav class="lanjut" aria-label="Materi sebelum dan sesudah">
${sebelum ? `<a class="sebelum" href="/materi/${sebelum.slug}/"><span>Sebelumnya</span>${esc(sebelum.meta.judul)}</a>` : '<span></span>'}
${sesudah ? `<a class="sesudah" href="/materi/${sesudah.slug}/"><span>Berikutnya</span>${esc(sesudah.meta.judul)}</a>` : ''}
</nav>
</main>
</div>` + kaki;
  mkdirSync(path.join(keluar, h.slug), { recursive: true });
  writeFileSync(path.join(keluar, h.slug, 'index.html'), html);
});

// Halaman indeks /materi/
const indeks = kepala({
  judul: 'Materi Belajar SKD CPNS: TWK, TIU, TKP | Pasti ASN',
  deskripsi: 'Belajar mandiri semua tipe soal SKD CPNS: teori singkat, jalur lengkap dan jalur tercepat, jebakan yang sering muncul, dan latihan interaktif untuk TWK, TIU, dan TKP.',
  kanonik: '/materi/',
}) + `
<main class="lebar indeks">
<section class="pembuka">
<p class="label dasar">Materi Belajar SKD</p>
<h1>Pahami polanya, bukan menghafal soalnya.</h1>
<p>Setiap tipe soal di tryout Pasti ASN punya halaman teorinya sendiri: konsep inti, <b>jalur lengkap</b> untuk memahami, <b>jalur tercepat</b> untuk hari ujian, jebakan yang sering muncul, dan latihan yang langsung dinilai.</p>
<div class="angka"><div><b>${semua.length}</b><span>topik</span></div><div><b>${semua.reduce((a, h) => a + (h.isi.match(/class="latihan"/g) || []).length, 0)}</b><span>latihan interaktif</span></div><div><b>3</b><span>subtes SKD</span></div></div>
</section>
${kelompok.map((k) => `<section class="grup-indeks" id="${k.id}">
<h2><span class="label ${labelSubtes[k.subtes] || ''}">${esc(k.subtes === 'Dasar' ? 'Mulai' : k.subtes)}</span> ${esc(k.judul)}</h2>
<div class="kartu-grid">${k.halaman.map((s) => {
  const x = semua.find((y) => y.slug === s);
  return `<a class="kartu" href="/materi/${s}/"><span class="kartu-judul">${esc(x.meta.judul)}</span><span class="kartu-isi">${esc(x.meta.ringkas)}</span><span class="kartu-info">± ${x.menit} menit · ${(x.isi.match(/class="latihan"/g) || []).length} latihan</span></a>`;
}).join('')}</div>
</section>`).join('\n')}
</main>` + kaki;
writeFileSync(path.join(keluar, 'index.html'), indeks);

// Peta situs: tambahkan halaman materi tanpa menggandakan.
const petaBerkas = path.join(akar, 'web', 'sitemap.xml');
let peta = readFileSync(petaBerkas, 'utf8').replace(/\s*<url><loc>https:\/\/pastiasn\.id\/materi\/[^<]*<\/loc><\/url>/g, '');
const baris = ['/materi/', ...semua.map((h) => `/materi/${h.slug}/`)].map((u) => `  <url><loc>${situs}${u}</loc></url>`).join('\n');
peta = peta.replace('</urlset>', `${baris}\n</urlset>`);
writeFileSync(petaBerkas, peta);

console.log(`Materi: ${semua.length} halaman ditulis ke web/materi/`);
