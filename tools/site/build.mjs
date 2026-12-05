// Pembuat halaman statis. Jalankan dari akar repo: node tools/site/build.mjs
// Menulis HTML ke folder halaman (index.html, paket/…/index.html, dst.).
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, NAV, KANTOR, PAKET, LAYANAN, TESTIMONI } from './data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p) => (p.startsWith('/') ? p : '/' + p);
const SALAM = "Assalamu'alaikum Warahmatullahi Wabarakatuh.";
const wa = (text, number = SITE.wa) => 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);
const maskapai = (p) => p.facts.find((f) => f.k === 'Maskapai')?.v ?? '';

const ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.4-1.5-.9-.8-1.5-1.8-1.6-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>';

// ── Kerangka bersama ────────────────────────────────────────
function head({ title, description, path, extraHead = '' }) {
  const url = SITE.url + path;
  return `<!DOCTYPE html>
<html lang="id" data-wa="${SITE.wa}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#6e1f2e">
  <meta name="format-detection" content="telephone=no">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="/assets/icon-48.png" type="image/png" sizes="48x48">
  <link rel="apple-touch-icon" href="/assets/icon-180.png">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(SITE.name)}">
  <meta property="og:locale" content="id_ID">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE.url}/assets/og-image.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chivo+Mono:wght@500;800&family=Fraunces:opsz,wght@9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="/assets/css/site.css">
  <script async src="https://www.googletagmanager.com/gtag/js?id=${SITE.gtag}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${SITE.gtag}');</script>
${extraHead}</head>
<body>
<a class="skip" href="#isi">Langsung ke isi</a>
`;
}

function header(path) {
  const links = NAV.map((n) => `<a href="${n.href}"${path.startsWith(n.href) ? ' aria-current="page"' : ''}>${n.label}</a>`).join('\n        ');
  return `<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="${esc(SITE.name)}, ke beranda">
      <img src="/assets/logo.webp" alt="" width="72" height="48">
      <span class="brand-text"><span class="brand-name">Salamah Farhah</span><span class="brand-sub">Tour &amp; Travel</span></span>
    </a>
    <nav class="nav" id="nav" aria-label="Menu utama">
        ${links}
    </nav>
    <a class="btn btn--primary btn--sm" href="${wa(SALAM + '\n\nSaya ingin bertanya tentang paket umroh.')}" target="_blank" rel="noopener">Tanya via WhatsApp</a>
    <button class="btn btn--sm menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  </div>
</header>
<main id="isi">
`;
}

function footer() {
  const nav = NAV.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('');
  const soc = SITE.social.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener">${s.name}</a></li>`).join('');
  return `</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <img src="/assets/logo.webp" alt="" width="96" height="64" loading="lazy">
        <p>${esc(SITE.name)}. Penyelenggara perjalanan ibadah umroh berizin Kemenag.</p>
        <p class="foot-fig">PPIU ${SITE.ppiu}</p>
      </div>
      <div><h2>Halaman</h2><ul>${nav}<li><a href="/alamat/">Alamat kantor</a></li></ul></div>
      <div><h2>Kontak</h2><ul>
        <li><a href="${wa(SALAM)}" target="_blank" rel="noopener">WhatsApp ${SITE.waDisplay}</a></li>
        <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
        <li><a href="${wa(SALAM, SITE.waToko)}" target="_blank" rel="noopener">Toko oleh-oleh ${SITE.waTokoDisplay}</a></li>
      </ul></div>
      <div><h2>Media sosial</h2><ul>${soc}</ul></div>
    </div>
    <div class="foot-base">
      <span>© ${new Date().getFullYear()} ${esc(SITE.name)}</span>
      <span>Kantor di ${KANTOR.map((k) => k.kota).join(', ')}</span>
    </div>
  </div>
</footer>
<a class="wa-float" href="${wa(SALAM + '\n\nSaya ingin bertanya tentang paket umroh.')}" target="_blank" rel="noopener" aria-label="Chat WhatsApp">${ICON_WA}<span>WhatsApp</span></a>
<dialog class="lightbox" id="lightbox" aria-label="Gambar">
  <div class="lightbox-bar"><span data-lb-caption></span><button class="btn btn--sm" type="button" data-lb-close>Tutup</button></div>
  </dialog>
<script type="module" src="/assets/js/site.js"></script>
</body>
</html>
`;
}

const page = (opts, body) => head(opts) + header(opts.path) + body + footer();

function write(rel, html) {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log('  ' + rel + '  ' + (html.length / 1024).toFixed(1) + ' KB');
}

// ── Komponen ────────────────────────────────────────────────
const daftarLink = (p, cls = 'btn btn--primary btn--sm') =>
  `<a class="${cls}" href="${wa(SALAM + '\n\nSaya ingin mendaftar paket ' + p.daftar + '.')}" target="_blank" rel="noopener" data-daftar data-poster="${abs(p.poster)}">Daftar</a>`;

function board(list, { title = 'Keberangkatan 2027', note = 'Harga per orang' } = {}) {
  const rows = list.map((p) => `
        <tr>
          <td class="b-date">${esc(p.tanggal)}</td>
          <td class="b-name"><a href="/paket/${p.slug}/">${esc(p.judul)}, ${esc(p.hari)}</a><span class="b-sub">${esc(p.sorot)}</span></td>
          <td class="b-city">${esc(p.dari)}</td>
          <td class="b-air">${esc(maskapai(p))}</td>
          <td class="b-price">${esc(p.harga)}${p.dp ? `<span class="b-dp">${esc(p.dp)}</span>` : ''}</td>
          <td class="b-act">${daftarLink(p)}</td>
        </tr>`).join('');
  return `<div class="board">
    <div class="board-head"><h2 class="board-title">${title}</h2><span class="board-note">${note}</span></div>
    <table>
      <caption class="sr-only">${title}: tanggal, paket, kota keberangkatan, maskapai dan harga</caption>
      <thead><tr><th scope="col">Tanggal</th><th scope="col">Paket</th><th scope="col">Dari</th><th scope="col">Maskapai</th><th scope="col" style="text-align:right">Harga</th><th scope="col"><span class="sr-only">Daftar</span></th></tr></thead>
      <tbody>${rows}
      </tbody>
    </table>
    <div class="board-foot"><span>Tombol Daftar membuka WhatsApp dan menyalin poster paket.</span><a class="link" href="/paket/">Bandingkan isi paket</a></div>
  </div>`;
}

function quote(t) {
  return `<figure class="quote">
        <blockquote><p>${esc(t.q)}</p></blockquote>
        <figcaption>
          <span class="quote-who"><span class="quote-name">${esc(t.nama ?? 'Jamaah')}</span><span class="quote-grp">${esc(t.grup)}</span></span>
          <a class="link" href="/assets/Testimoni/testi${t.img}.webp" data-lightbox data-title="Chat asli dari ${esc(t.nama ?? 'jamaah')}">Lihat chat asli</a>
        </figcaption>
      </figure>`;
}

// ── Beranda ─────────────────────────────────────────────────
function beranda() {
  const jsonld = readFileSync(join(ROOT, 'tools/site/jsonld-beranda.json'), 'utf8').trim();
  const body = `
<section class="hero">
  <div class="wrap">
    <div class="hero-top">
      <h1>Umroh resmi dari Pangkalpinang dan Jakarta</h1>
      <div class="hero-side">
        <p>Berizin Kemenag, PPIU ${SITE.ppiu}. Didampingi sejak manasik sampai pulang.</p>
        <div class="actions">
          <a class="btn btn--primary" href="/paket/">Lihat semua paket</a>
          <a class="btn" href="${wa(SALAM + '\n\nSaya ingin bertanya tentang paket umroh.')}" target="_blank" rel="noopener">Tanya via WhatsApp</a>
        </div>
      </div>
    </div>
    ${board(PAKET)}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="head"><div><h2>Izin dan rekam jejak</h2><p class="lede">Bisa Anda periksa sebelum mendaftar.</p></div><a class="link" href="/tentang/">Tentang kami</a></div>
    <div class="plates">
      <article class="plate">
        <div class="plate-media is-logo"><img src="/assets/kemenag.webp" alt="Logo Kementerian Agama" loading="lazy" width="200" height="200"></div>
        <div class="plate-body"><h3>Izin PPIU Kemenag</h3><p class="plate-fig">${SITE.ppiu}</p><p>Terdaftar sebagai Penyelenggara Perjalanan Ibadah Umrah. Anggota ASPHIRASI.</p></div>
      </article>
      <article class="plate">
        <div class="plate-media"><img src="/assets/Galery/why/why1.webp" alt="Sertifikat mitra Saudi untuk Salamah Farhah Tour & Travel" loading="lazy"></div>
        <div class="plate-body"><h3>Provider visa resmi</h3><p>Terdaftar sebagai external agent yang dapat menerbitkan visa langsung, sehingga prosesnya lebih cepat.</p></div>
      </article>
      <article class="plate">
        <div class="plate-media"><img src="/assets/Galery/why/why2.webp" alt="Penghargaan dari Saudi untuk layanan visa umroh Salamah Farhah" loading="lazy"></div>
        <div class="plate-body"><h3>Penghargaan dari Saudi</h3><p>Apresiasi untuk layanan visa umroh kami.</p></div>
      </article>
    </div>
  </div>
</section>

<section class="section band-ink">
  <div class="wrap route">
    <div>
      <h2>Tiga kantor, satu rombongan</h2>
      <p class="lede">Berangkat dari Bangka atau Jakarta, disambut tim kami sendiri di Makkah.</p>
      <ol class="route-steps">
        ${KANTOR.map((k, i) => `<li><span class="route-n">0${i + 1}</span><span class="route-city">${k.kota} <small>, ${k.peran}</small></span><span class="route-addr">${k.alamat}</span></li>`).join('\n        ')}
      </ol>
      <a class="link" href="/alamat/">Alamat lengkap dan peta</a>
    </div>
    <div>
      <div class="globe-box" id="globeBox" aria-hidden="true"></div>
      <p class="globe-hint" id="globeHint" hidden>Geser bola dunia untuk memutar.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="head"><div><h2>Kata jamaah</h2><p class="lede">Diketik ulang dari pesan WhatsApp mereka. Chat aslinya bisa Anda lihat.</p></div><a class="link" href="/testimoni/">Semua testimoni</a></div>
    <div class="quotes">
      ${TESTIMONI.slice(0, 2).map(quote).join('\n      ')}
    </div>
  </div>
</section>

<section class="section band-2">
  <div class="wrap">
    <div class="head"><div><h2>Selain paket grup</h2></div><a class="link" href="/layanan/">Semua layanan</a></div>
    <div class="services">
      ${LAYANAN.map((l) => `<article class="service">
        <img src="${l.img}" alt="Poster ${esc(l.judul)}" loading="lazy" width="112" height="168">
        <div><h3>${esc(l.judul)}</h3><p>${esc(l.isi)}</p><a class="link" href="/layanan/#${l.slug}">${esc(l.aksi)}</a></div>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section band-ink">
  <div class="wrap cta">
    <div>
      <h2>Tanya dulu, daftar belakangan</h2>
      <p class="lede">Konsultasi lewat WhatsApp gratis. Ceritakan rencana Anda, kami bantu pilih paket dan tanggalnya.</p>
    </div>
    <div class="cta-side">
      <p class="cta-figure">${SITE.waDisplay}</p>
      <a class="btn btn--primary" href="${wa(SALAM + '\n\nSaya ingin konsultasi paket umroh.')}" target="_blank" rel="noopener">${ICON_WA} Chat WhatsApp</a>
    </div>
  </div>
</section>
`;
  return page({
    title: 'Salamah Farhah Tour & Travel | Umroh Resmi Kemenag dari Pangkalpinang & Jakarta',
    description: `Paket umroh 2027 dari Pangkalpinang dan Jakarta. Berizin Kemenag (PPIU ${SITE.ppiu}). Jadwal, harga dan isi paket lengkap, konsultasi gratis lewat WhatsApp.`,
    path: '/',
    extraHead: `  <script type="application/ld+json">\n${jsonld}\n  </script>\n`,
  }, body);
}

console.log('Membangun halaman:');
write('index.html', beranda());
