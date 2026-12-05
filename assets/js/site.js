// Skrip bersama semua halaman. Isi tetap terlihat tanpa JavaScript; skrip hanya menambah fungsi.
const WA = document.documentElement.dataset.wa || '6285747746260';
const SALAM = "Assalamu'alaikum Warahmatullahi Wabarakatuh.";

const waUrl = (text, number = WA) => 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);

function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast';
    t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('is-on'), 4200);
}

// Menu HP
const header = document.querySelector('.site-header');
const menuBtn = document.querySelector('.menu-btn');
if (header && menuBtn) {
  menuBtn.addEventListener('click', () => {
    const open = header.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Tutup' : 'Menu';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { menuBtn.click(); menuBtn.focus(); }
  });
}

// Salin poster paket ke clipboard supaya bisa langsung ditempel di WhatsApp
async function copyImage(path) {
  if (!navigator.clipboard || !window.ClipboardItem) return false;
  const blob = await (await fetch(path)).blob();
  const png = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/png');
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
  return true;
}

// Tombol "Daftar" / "Tanya": href sudah berisi link WhatsApp (berjalan tanpa JS);
// dengan JS, poster paket ikut disalin dulu.
document.querySelectorAll('[data-daftar]').forEach((a) => {
  a.addEventListener('click', async (e) => {
    const poster = a.dataset.poster;
    if (!poster) return;
    e.preventDefault();
    const win = window.open('about:blank', '_blank');
    let copied = false;
    try { copied = await copyImage(poster); } catch (_) {}
    toast(copied ? 'Poster paket tersalin. Tempel (paste) di WhatsApp.' : 'Membuka WhatsApp…');
    if (win) { win.opener = null; win.location.href = a.href; } else { window.location.href = a.href; }
  });
});

// Form kontak → WhatsApp
const form = document.getElementById('kontakForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => (form.elements[n]?.value || '').trim();
    let text = SALAM + '\n\n';
    text += 'Nama    : ' + v('nama') + '\n';
    text += 'WhatsApp: ' + v('tel') + '\n';
    if (v('email')) text += 'Email   : ' + v('email') + '\n';
    text += '\nPesan   :\n' + v('pesan');
    window.open(waUrl(text), '_blank', 'noopener,noreferrer');
    toast('Membuka WhatsApp dengan pesan Anda…');
  });
}

// Lightbox untuk galeri dan bukti testimoni (link tetap membuka gambar tanpa JS)
const lb = document.getElementById('lightbox');
if (lb && typeof lb.showModal === 'function') {
  const img = lb.querySelector('img') || lb.appendChild(document.createElement('img'));
  const cap = lb.querySelector('[data-lb-caption]');
  document.querySelectorAll('[data-lightbox]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      img.src = a.getAttribute('href');
      img.alt = a.dataset.title || '';
      cap.textContent = a.dataset.title || '';
      lb.showModal();
    });
  });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.querySelector('[data-lb-close]').addEventListener('click', () => lb.close());
  lb.addEventListener('close', () => { img.removeAttribute('src'); });
}

// Globe kantor: dimuat saat mendekati layar
const globe = document.getElementById('globeBox');
if (globe && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    try {
      const { mountGlobe } = await import('/assets/js/globe.js');
      const g = mountGlobe(globe, { labels: { pangkalpinang: 'Pangkalpinang', jakarta: 'Jakarta', makkah: 'Makkah' } });
      if (!g) globe.classList.add('no-webgl');
      else document.getElementById('globeHint')?.removeAttribute('hidden');
    } catch (_) { globe.classList.add('no-webgl'); }
  }, { rootMargin: '400px 0px' });
  io.observe(globe);
}
