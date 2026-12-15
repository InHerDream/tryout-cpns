// Membuat halaman pratinjau satu paket (soal, gambar, kunci, pembahasan) untuk diperiksa manusia.
// Jalankan: node bank-soal/pratinjau.mjs 1 > pratinjau.html  (atau: pengenalan)
import { readFileSync } from 'node:fs';
import { bagianSoal, gambarSel } from '../packages/inti/src/figur.js';

const arg = process.argv[2] ?? '1';
const nama = arg === 'pengenalan' || arg === '16' ? 'pengenalan' : `paket-${String(Number(arg)).padStart(2, '0')}`;
const pk = JSON.parse(readFileSync(new URL(`./hasil/${nama}.json`, import.meta.url)));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const br = (s) => esc(s).replace(/\n/g, '<br>');
const NAMA = { TWK: 'Tes Wawasan Kebangsaan', TIU: 'Tes Intelegensia Umum', TKP: 'Tes Karakteristik Pribadi' };

function gambar(q) {
  if (!q.gambar) return '';
  const b = bagianSoal(q.gambar);
  const isi = b.map((x) => (x.jenis === 'sel' ? `<span class="sel">${x.svg}</span>` : `<b class="pis">${esc(x.teks)}</b>`)).join('');
  return `<div class="gb ${q.gambar.jenis === 'matriks' ? 'mx' : ''}">${isi}</div>`;
}
function opsi(q) {
  return q.opsi.map((o) => {
    const ok = q.subtes === 'TKP' ? o.skor === 5 : o.huruf === q.kunci;
    const tanda = q.subtes === 'TKP' ? `<em class="sk s${o.skor}">${o.skor}</em>` : ok ? '<em class="sk s5">Kunci</em>' : '';
    const pic = o.gambar && q.gambar ? `<span class="og">${gambarSel(q.gambar.jenis, o.gambar, o.huruf)}</span>` : '';
    return `<li class="${ok ? 'ok' : ''}"><b>${o.huruf}.</b> ${pic}<span>${esc(o.teks)}</span> ${tanda}${o.jebakan ? `<small>Jebakan ${esc(o.jebakan)}: ${esc(o.alasan)}</small>` : ''}</li>`;
  }).join('');
}
function bahas(q) {
  const b = q.pembahasan ?? {};
  if (q.subtes === 'TWK') return `<p><b>Dasar.</b> ${br(b.dasar)}</p><p><b>Kata kunci.</b> ${br(b.kataKunci)}</p><p><b>Ringkasan.</b> ${br(b.ringkasan)}</p>`;
  if (q.subtes === 'TIU') return `<p><b>Jalur lengkap.</b> ${br(b.jalurLengkap)}</p><p><b>Jalur cepat.</b> ${br(b.jalurCepat)}</p><p><b>Pengecoh utama.</b> ${br(b.pengecohUtama)}</p>`;
  return `<p><b>Pola skor 5.</b> ${br(b.polaSkor5)}</p><p><b>Rumus.</b> ${br(b.rumus)}</p>`;
}
const blok = ['TWK', 'TIU', 'TKP'].map((s) => {
  const daftar = pk.soal.filter((q) => q.subtes === s);
  return `<section id="${s.toLowerCase()}"><h2>${s} · ${NAMA[s]} <span>${daftar.length} soal</span></h2>${daftar.map((q) => `
  <article><header><b>${q.kode}</b> <span>${esc(q.aspek)}${q.subaspek ? ' · ' + esc(q.subaspek) : ''}${q.dilema ? ' · ' + esc(q.dilema) : ''}</span></header>
  <p class="t">${br(q.teks)}</p>${gambar(q)}<ol>${opsi(q)}</ol><details><summary>Pembahasan</summary>${bahas(q)}</details></article>`).join('')}</section>`;
}).join('');

const css = `:root{color-scheme:light dark;--bg:light-dark(#fff,#0f1720);--ink:light-dark(#14202e,#e6edf3);--mut:light-dark(#5b6876,#9aa7b4);--line:light-dark(#e3e8ee,#26323f);--acc:#0a7a52;--card:light-dark(#f6f8fa,#16212c)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}
.top{background:var(--acc);color:#fff;padding:28px 16px}.top div,main{max-width:860px;margin:auto}h1{font-size:clamp(28px,5vw,44px);line-height:1.05;margin:0 0 8px}
.top p{margin:0;opacity:.92}nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}nav a{color:#fff;border:1px solid #ffffff88;border-radius:20px;padding:8px 14px;text-decoration:none}
main{padding:8px 16px 60px}h2{font-size:22px;margin:36px 0 8px;border-bottom:2px solid var(--acc);padding-bottom:6px}h2 span{color:var(--mut);font-weight:400;font-size:15px}
article{border:1px solid var(--line);border-radius:10px;padding:14px;margin:14px 0}header{font-size:14px;color:var(--mut)}header b{color:var(--acc)}
.t{margin:8px 0}ol{list-style:none;padding:0;margin:8px 0}li{padding:8px;border-radius:8px;display:flow-root}li.ok{background:color-mix(in srgb,var(--acc) 14%,transparent)}
li small{display:block;color:var(--mut);font-size:13px;margin-top:2px}.sk{font-style:normal;font-size:12px;border-radius:10px;padding:1px 8px;margin-left:6px;background:var(--card);border:1px solid var(--line)}.sk.s5{background:var(--acc);color:#fff;border-color:var(--acc)}
.gb{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0}.gb.mx{display:grid;grid-template-columns:repeat(3,76px);gap:0;width:max-content}
.sel{display:inline-block;width:76px;height:76px;border:1px solid var(--line);padding:4px;background:#fbfaf6}.pis{font-size:20px}.og{display:inline-block;width:48px;height:48px;vertical-align:middle;background:#fbfaf6;margin-right:6px}
svg{width:100%;height:100%}details{margin-top:6px}summary{cursor:pointer;color:var(--acc);font-weight:600;min-height:32px}details p{margin:6px 0;font-size:15px}`;
process.stdout.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pratinjau ${esc(pk.judul)}</title><meta name="claude:search" content="Pratinjau bank soal tryout SKD CPNS berisi seluruh soal satu paket beserta kunci, skor TKP, gambar figural, dan pembahasan. Dipakai untuk memeriksa mutu soal sebelum dipasang di aplikasi.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<div class="top"><div><h1>${esc(pk.judul)}</h1><p>110 soal sesuai kisi-kisi SKD 2026: 30 TWK, 35 TIU, 45 TKP. Kunci ditandai hijau, skor TKP tertera di setiap pilihan. Soal latihan buatan, bukan soal asli ujian.</p>
<nav><a href="#twk">TWK</a><a href="#tiu">TIU</a><a href="#tkp">TKP</a></nav></div></div><main>${blok}</main></body></html>`);
