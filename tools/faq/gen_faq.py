#!/usr/bin/env python3
"""Buat faq/index.html (halaman Pertanyaan Umum) beserta data terstruktur FAQPage."""
import json, re, html, sys, os

OUT = sys.argv[1]
WA = "6285747746260"
WA_TXT = "Assalamu'alaikum. Kak, saya punya pertanyaan tentang umroh di Salamah Farhah."

FAQ = [
 ("tentang", "Tentang SaFar", [
  ("Apakah Salamah Farhah Tour Travel resmi?",
   "Ya. Kami adalah Penyelenggara Perjalanan Ibadah Umrah (PPIU) resmi dengan nomor izin <strong>27062200296520002</strong>, dan member aktif ASPHIRASI."),
  ("Bagaimana cara memastikan travel umroh benar-benar berizin?",
   "Cocokkan nama dan nomor PPIU travel dengan data resmi pemerintah di Siskopatuh (Sistem Komputerisasi Pengelolaan Terpadu Umrah dan Haji Khusus). Travel yang berizin wajib melaporkan setiap keberangkatan jamaahnya ke sistem tersebut."),
  ("Di mana kantor Salamah Farhah?",
   "Kantor pusat kami di Pangkalpinang, kantor perwakilan di Depok (Jakarta), dan perwakilan di Makkah. Alamat lengkap dan petunjuk arah ada di halaman <a href=\"/alamat/\">Alamat Kantor</a>."),
 ]),
 ("paket", "Paket & biaya", [
  ("Berapa biaya umroh 2027 di Salamah Farhah?",
   "Jadwal saat ini: Umroh Reguler 12 Januari 2027 dari Pangkalpinang Rp 35,1 juta; Umroh Awal Ramadhan 13 Februari 2027 dari Pangkalpinang Rp 39,9 juta atau dari Jakarta Rp 36,5 juta; dan Umroh I'tikaf Ramadhan 2027 dari Jakarta (16 hari, Lebaran di Makkah) Rp 43,9 juta. Semua harga per orang. Rincian tiap paket ada di <a href=\"/#paket\">daftar paket</a>."),
  ("Berapa uang muka (DP) untuk mendaftar?",
   "DP Rp 5 juta per orang untuk paket Umroh Reguler dan Umroh Awal Ramadhan. Untuk paket lain, tanyakan besaran DP kepada tim kami."),
  ("Ke rekening mana pembayaran dilakukan?",
   "Pembayaran hanya ke rekening perusahaan: <strong>Bank Syariah Indonesia (BSI) 7202701161 atas nama PT Salamah Farhah Tour Travel</strong>. Jangan transfer ke rekening pribadi siapa pun yang mengatasnamakan kami. Kirim bukti transfer ke WhatsApp resmi kami."),
  ("Apa saja yang sudah termasuk dalam harga paket?",
   "Umumnya sudah termasuk tiket pesawat pulang-pergi, visa umroh, hotel di Makkah dan Madinah, transportasi, muthowwif, handling bandara, air zamzam 5 liter, dan perlengkapan. Fasilitas setiap paket sedikit berbeda, misalnya asuransi, manasik, makan fullboard, atau city tour. Ketuk <em>Lihat detail</em> pada kartu paket untuk daftar lengkapnya."),
  ("Apa saja yang belum termasuk?",
   "Pembuatan paspor, vaksin, kelebihan bagasi, keperluan pribadi, dan biaya di luar program. Naik kereta cepat Makkah–Madinah juga belum termasuk, dengan biaya tambahan Rp 1.000.000 per perjalanan."),
  ("Saya tinggal di luar Pangkalpinang dan Jakarta. Bisa ikut?",
   "Bisa. Jadwal kami berangkat dari Pangkalpinang dan Jakarta. Jamaah dari kota lain dapat bergabung di salah satu kota tersebut. Hubungi kami untuk mengatur perjalanan Anda menuju titik keberangkatan."),
 ]),
 ("dokumen", "Dokumen & paspor", [
  ("Dokumen apa saja yang perlu disiapkan?",
   "Yang utama adalah paspor yang masih berlaku minimal 6 bulan dari tanggal keberangkatan, KTP, dan buku kuning (sertifikat vaksin internasional) yang mencatat vaksin meningitis dan polio. Daftar lengkapnya akan kami berikan saat Anda mendaftar."),
  ("Paspor saya akan habis dalam beberapa bulan. Apa yang harus dilakukan?",
   "Perpanjang paspor terlebih dahulu. Arab Saudi mensyaratkan paspor berlaku paling singkat 6 bulan dari tanggal keberangkatan. Urus paspor sedini mungkin, idealnya beberapa bulan sebelum jadwal berangkat."),
  ("Apakah perlu paspor khusus umroh atau surat rekomendasi Kemenag?",
   "Tidak. Paspor biasa bisa digunakan untuk umroh. Sejak 2023, pembuatan paspor untuk umroh juga tidak lagi memerlukan surat rekomendasi dari Kementerian Agama."),
 ]),
 ("kesehatan", "Kesehatan & vaksin", [
  ("Vaksin apa yang wajib untuk umroh?",
   "Jamaah dari Indonesia wajib vaksin meningitis (ACWY) dan vaksin polio. Bukti vaksinnya dicatat di buku kuning dan diperiksa saat keberangkatan. Aturan kesehatan bisa berubah sewaktu-waktu, jadi tim kami akan mengingatkan ketentuan terbaru menjelang keberangkatan."),
  ("Berapa lama vaksin meningitis berlaku?",
   "Bergantung pada jenisnya: 3 tahun untuk vaksin jenis polisakarida, dan 5 tahun untuk jenis konjugat. Jika sertifikat Anda masih berlaku, Anda tidak perlu vaksin ulang."),
  ("Apakah biaya vaksin sudah termasuk dalam paket?",
   "Belum. Vaksin meningitis dan polio dilakukan secara mandiri di fasilitas kesehatan yang melayani vaksinasi internasional."),
  ("Saya lansia atau punya penyakit kronis. Apakah bisa berangkat?",
   "Sampaikan kondisi kesehatan Anda kepada tim kami sejak awal pendaftaran, dan periksakan diri ke dokter sebelum berangkat. Dengan begitu kami bisa menyiapkan pendampingan yang sesuai selama perjalanan."),
 ]),
 ("perjalanan", "Persiapan & perjalanan", [
  ("Apakah ada manasik sebelum berangkat?",
   "Ya. Manasik termasuk dalam paket Umroh Reguler dan Umroh Awal Ramadhan. Di manasik Anda akan mempelajari tata cara umroh dan persiapan perjalanan."),
  ("Siapa yang mendampingi selama di Tanah Suci?",
   "Jamaah didampingi tour leader dan muthowwif (pembimbing ibadah). Kami juga punya perwakilan di Makkah yang siap membantu selama Anda di sana."),
  ("Berapa batas bagasi?",
   "Pada paket Umroh Reguler, bagasi 2 koli dengan total 23 kg. Kelebihan bagasi menjadi tanggungan jamaah. Ketentuan bagasi paket lain mengikuti maskapai. Tanyakan kepada kami sebelum berangkat."),
  ("Apa bedanya Umroh Awal Ramadhan dan Umroh I'tikaf Ramadhan?",
   "Umroh Awal Ramadhan berangkat 13 Februari 2027 selama 12 hari, di awal bulan puasa. Umroh I'tikaf Ramadhan berlangsung 16 hari di akhir Ramadhan untuk i'tikaf, dan Anda merayakan Idul Fitri di Makkah. Paket I'tikaf sudah termasuk sahur dan buka puasa di hotel, sedangkan paket Awal Ramadhan termasuk makan fullboard."),
 ]),
 ("daftar", "Pendaftaran", [
  ("Bagaimana cara mendaftar?",
   "Pilih paket di <a href=\"/#paket\">daftar paket</a>, ketuk <em>Daftar via WhatsApp</em>, lalu tim kami akan memandu langkah berikutnya: pembayaran DP dan pengumpulan dokumen. Anda juga bisa datang langsung ke kantor kami."),
  ("Bisa konsultasi dulu sebelum mendaftar?",
   "Tentu, konsultasi gratis. Hubungi kami lewat WhatsApp di <a href=\"https://wa.me/" + WA + "\">0857-4774-6260</a> atau datang ke kantor terdekat."),
 ]),
]

e = html.escape
def strip(s):
  return html.unescape(re.sub(r"<[^>]+>", "", s))

ld = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "url": "https://salamahfarhahtt.com/faq",
  "mainEntity": [
    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}}
    for _, _, items in FAQ for q, a in items
  ],
}
n_q = len(ld["mainEntity"])

chips = "".join(f'<a class="chip" href="#{cid}">{e(title)}</a>' for cid, title, _ in FAQ)
sections = ""
for cid, title, items in FAQ:
  qa = "".join(f'''
        <details class="qa">
          <summary>{e(q)}</summary>
          <div class="ans"><p>{a}</p></div>
        </details>''' for q, a in items)
  sections += f'''
    <section class="group" id="{cid}" aria-labelledby="h-{cid}">
      <h2 id="h-{cid}">{e(title)}</h2>
      <div class="list">{qa}
      </div>
    </section>
'''

wa_link = "https://wa.me/" + WA + "?text=" + __import__("urllib.parse").parse.quote(WA_TXT)

PAGE = f'''<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pertanyaan Umum Umroh | Salamah Farhah Tour & Travel</title>
  <meta name="description" content="Jawaban seputar umroh bersama Salamah Farhah Tour & Travel: izin PPIU, biaya dan DP paket 2027, paspor, vaksin meningitis dan polio, bagasi, manasik, dan cara mendaftar.">
  <link rel="canonical" href="https://salamahfarhahtt.com/faq">
  <meta property="og:title" content="Pertanyaan Umum Umroh | Salamah Farhah Tour & Travel">
  <meta property="og:description" content="Biaya, DP, dokumen, vaksin, dan persiapan umroh 2027 bersama Salamah Farhah.">
  <meta property="og:url" content="https://salamahfarhahtt.com/faq">
  <meta property="og:image" content="https://salamahfarhahtt.com/assets/logo11.png">
  <meta name="theme-color" content="#5A1010">
  <link rel="icon" href="/assets/logo11.png" type="image/png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-ZZ9M4KPWLD"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());
    gtag('config', 'G-ZZ9M4KPWLD');
  </script>

  <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
  </script>

  <style>
    :root {{
      --maroon: #8C1A1A; --maroon-deep: #5A1010;
      --gold: #C8860A; --gold-light: #E8A53A; --gold-pale: #FBF1D9;
      --ink: #14100B; --body: #3D2B1A; --muted: #8A7358;
      --line: #E6D9C2; --paper: #FBF8F1; --surface: #FFFFFF;
      --s1: .5rem; --s2: 1rem; --s3: 1.5rem; --s4: 2rem; --s5: 3rem; --s6: 4.5rem;
      --spring: cubic-bezier(.34, 1.56, .64, 1);
      --ease: cubic-bezier(.22, 1, .36, 1);
      --shadow-1: 0 1px 2px rgba(90,16,16,.06), 0 4px 14px -6px rgba(90,16,16,.12);
    }}
    *, *::before, *::after {{ box-sizing: border-box; }}
    html {{ -webkit-text-size-adjust: 100%; scroll-behavior: smooth; scroll-padding-top: 5rem; }}
    @media (prefers-reduced-motion: reduce) {{ html {{ scroll-behavior: auto; }} }}
    body {{ margin: 0; background: var(--paper); color: var(--body); font-family: 'Plus Jakarta Sans', system-ui, sans-serif; font-size: 1rem; line-height: 1.7; -webkit-font-smoothing: antialiased; }}
    a {{ color: inherit; }}
    img {{ display: block; max-width: 100%; }}

    .band {{
      position: relative; overflow: hidden; color: var(--gold-pale);
      background:
        radial-gradient(120% 90% at 100% 0%, rgba(232,165,58,.28) 0%, transparent 55%),
        radial-gradient(90% 120% at 0% 100%, rgba(20,16,11,.55) 0%, transparent 60%),
        var(--maroon-deep);
      padding: var(--s3) 16px var(--s5);
    }}
    .band::after {{
      content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .14; mix-blend-mode: overlay;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    }}
    .wrap {{ position: relative; z-index: 1; max-width: 46rem; margin: 0 auto; }}
    .home {{
      display: inline-flex; align-items: center; gap: .6rem; text-decoration: none; font-weight: 600; font-size: .9rem;
      color: var(--gold-pale); border-radius: 999px; padding: .35rem .9rem .35rem .35rem; background: rgba(251,241,217,.08);
      transition: transform .35s var(--spring), opacity .2s;
    }}
    .home img {{ width: 2.25rem; height: 2.25rem; border-radius: 50%; object-fit: cover; background: #fff; }}
    .home:hover {{ transform: translateX(-2px); opacity: .9; }}
    .home:active {{ transform: scale(.97); }}
    h1 {{
      font-family: 'Fraunces', Georgia, serif; font-weight: 600; font-size: clamp(2.4rem, 8vw, 3.75rem);
      line-height: 1.02; letter-spacing: -0.03em; color: #fff; margin: var(--s5) 0 var(--s2); max-width: 14ch;
    }}
    .lede {{ margin: 0; max-width: 34rem; color: rgba(251,241,217,.82); font-size: 1.05rem; }}

    .chips {{
      position: sticky; top: 0; z-index: 5; background: rgba(251,248,241,.94); backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--line);
    }}
    .chips-in {{ max-width: 46rem; margin: 0 auto; display: flex; gap: .5rem; overflow-x: auto; padding: .75rem 16px; scrollbar-width: none; }}
    .chips-in::-webkit-scrollbar {{ display: none; }}
    .chip {{
      flex: none; text-decoration: none; font-size: .86rem; font-weight: 600; color: var(--body);
      padding: .45rem .95rem; border-radius: 999px; background: var(--surface); border: 1px solid var(--line);
      transition: background-color .2s, color .2s, border-color .2s, transform .3s var(--spring);
    }}
    .chip:hover {{ border-color: rgba(200,134,10,.45); color: var(--ink); }}
    .chip:active {{ transform: scale(.96); }}
    .chip[aria-current="true"] {{ background: var(--maroon); border-color: var(--maroon); color: #fff; }}

    main {{ padding: var(--s4) 16px var(--s5); }}
    .group {{ max-width: 46rem; margin: 0 auto var(--s5); }}
    .group h2 {{
      font-family: 'Fraunces', Georgia, serif; font-weight: 600; font-size: clamp(1.5rem, 4.5vw, 1.9rem);
      line-height: 1.15; letter-spacing: -0.02em; color: var(--ink); margin: 0 0 var(--s2);
    }}
    .list {{ background: var(--surface); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow-1); overflow: hidden; }}
    .qa + .qa {{ border-top: 1px solid var(--line); }}
    .qa summary {{
      list-style: none; cursor: pointer; display: grid; grid-template-columns: 1fr auto; gap: 1rem; align-items: start;
      padding: 1.05rem 1.25rem; font-weight: 600; font-size: 1rem; line-height: 1.5; color: var(--ink);
      transition: background-color .2s;
    }}
    .qa summary::-webkit-details-marker {{ display: none; }}
    .qa summary::after {{
      content: ""; width: .6rem; height: .6rem; margin-top: .45rem; border-right: 2px solid var(--maroon); border-bottom: 2px solid var(--maroon);
      transform: rotate(45deg); transition: transform .35s var(--spring);
    }}
    .qa[open] summary::after {{ transform: rotate(-135deg); margin-top: .7rem; }}
    .qa summary:hover {{ background: #FDFAF3; }}
    .qa summary:focus-visible {{ outline: 3px solid var(--gold-light); outline-offset: -3px; }}
    .ans {{ padding: 0 1.25rem 1.2rem; }}
    .ans p {{ margin: 0; max-width: 62ch; }}
    .ans a {{ color: var(--maroon); font-weight: 600; text-underline-offset: 3px; }}
    .ans strong {{ color: var(--ink); }}

    .ask {{
      max-width: 46rem; margin: 0 auto; padding: var(--s4) var(--s3); border-radius: 20px; color: var(--gold-pale);
      background: radial-gradient(120% 120% at 100% 0%, rgba(232,165,58,.25) 0%, transparent 55%), var(--maroon-deep);
    }}
    .ask h2 {{ font-family: 'Fraunces', Georgia, serif; font-weight: 600; font-size: 1.6rem; line-height: 1.15; letter-spacing: -0.02em; color: #fff; margin: 0 0 .4rem; }}
    .ask p {{ margin: 0 0 var(--s3); color: rgba(251,241,217,.82); }}
    .btn {{
      display: inline-flex; align-items: center; gap: .55rem; min-height: 2.9rem; padding: .7rem 1.3rem; border-radius: 999px;
      font: 600 .95rem/1.2 'Plus Jakarta Sans', sans-serif; text-decoration: none; background: var(--gold-light); color: var(--ink);
      transition: transform .35s var(--spring), opacity .2s;
    }}
    .btn:hover {{ transform: translateY(-2px); }}
    .btn:active {{ transform: scale(.97); opacity: .9; }}
    .btn:focus-visible, .home:focus-visible, .chip:focus-visible {{ outline: 3px solid var(--gold-light); outline-offset: 3px; }}

    footer {{ text-align: center; font-size: .875rem; color: var(--muted); padding: var(--s4) 16px var(--s5); }}
    footer a {{ color: var(--maroon); font-weight: 600; text-underline-offset: 3px; }}
  </style>
</head>
<body>
  <header class="band">
    <div class="wrap">
      <a class="home" href="/">
        <img src="/assets/logo11.png" alt="" width="36" height="36">
        Salamah Farhah Tour &amp; Travel
      </a>
      <h1>Pertanyaan umum</h1>
      <p class="lede">Jawaban singkat seputar biaya, dokumen, vaksin, dan persiapan umroh. Ketuk pertanyaan untuk membuka jawabannya.</p>
    </div>
  </header>

  <nav class="chips" aria-label="Kategori pertanyaan">
    <div class="chips-in">{chips}</div>
  </nav>

  <main>{sections}
    <aside class="ask">
      <h2>Pertanyaan Anda belum terjawab?</h2>
      <p>Tim kami siap menjawab lewat WhatsApp. Konsultasi gratis.</p>
      <a class="btn" href="{e(wa_link)}" target="_blank" rel="noopener noreferrer">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>
        Tanya lewat WhatsApp
      </a>
    </aside>
  </main>

  <footer>
    <p>Salamah Farhah Tour &amp; Travel, PPIU 27062200296520002. <a href="/">Beranda</a> &middot; <a href="/#paket">Paket</a> &middot; <a href="/alamat/">Alamat kantor</a></p>
  </footer>

  <script>
    // Tandai kategori yang sedang dibaca; buka jawaban jika dibuka lewat tautan #pertanyaan
    (function () {{
      const chips = [...document.querySelectorAll('.chip')];
      const row = document.querySelector('.chips-in');
      const io = new IntersectionObserver(entries => {{
        entries.forEach(en => {{
          if (!en.isIntersecting) return;
          chips.forEach(c => c.setAttribute('aria-current', String(c.getAttribute('href') === '#' + en.target.id)));
          // Geser baris kategori secara horizontal saja, tanpa ikut menggulir halaman
          const cur = chips.find(c => c.getAttribute('aria-current') === 'true');
          if (cur) row.scrollLeft = cur.offsetLeft - (row.clientWidth - cur.offsetWidth) / 2;
        }});
      }}, {{ rootMargin: '-30% 0px -60% 0px' }});
      document.querySelectorAll('.group').forEach(g => io.observe(g));
    }})();
  </script>
</body>
</html>
'''
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, "w").write(PAGE)
print(n_q, "pertanyaan")
