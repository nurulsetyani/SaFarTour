// Isi situs di satu tempat. Ubah di sini, lalu jalankan: node tools/site/build.mjs
import { readFileSync } from 'node:fs';

export const SITE = {
  name: 'Salamah Farhah Tour & Travel',
  short: 'Salamah Farhah',
  url: 'https://salamahfarhahtt.com',
  ppiu: '27062200296520002',
  wa: '6285747746260',
  waDisplay: '0857 4774 6260',
  waToko: '6285268443442',
  waTokoDisplay: '0852 6844 3442',
  email: 'salamahfarhahtt@gmail.com',
  gtag: 'G-ZZ9M4KPWLD',
  social: [
    { name: 'Instagram', href: 'https://www.instagram.com/salamahfarhahtt' },
    { name: 'Facebook', href: 'https://www.facebook.com/permalink.php?story_fbid=122094205766562549&id=61566876472983' },
    { name: 'X', href: 'https://x.com/salmahfarhahtt' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@salamahfarhahtt' },
  ],
};

export const NAV = [
  { href: '/paket/', label: 'Paket' },
  { href: '/layanan/', label: 'Layanan' },
  { href: '/tentang/', label: 'Tentang' },
  { href: '/galeri/', label: 'Galeri' },
  { href: '/testimoni/', label: 'Testimoni' },
  { href: '/oleh-oleh/', label: 'Oleh-oleh' },
  { href: '/faq/', label: 'FAQ' },
];

export const KANTOR = [
  { kota: 'Pangkalpinang', peran: 'Kantor pusat, Bangka Belitung', alamat: 'Jl. Rustam Effendi, Lontong Pancur, Pangkal Balam' },
  { kota: 'Jakarta', peran: 'Perwakilan Depok', alamat: 'Villa Amabel Blok A No. 1, Jl. Raya Kalimulya, Cilodong' },
  { kota: 'Makkah', peran: 'Perwakilan di Tanah Suci', alamat: 'Serasa Restaurant (Restoran Indonesia)' },
];

// Data paket diambil dari situs lama (kartu paket). Urutan = urutan keberangkatan.
export const PAKET = JSON.parse(readFileSync(new URL('./paket.json', import.meta.url), 'utf8'));

export const LAYANAN = [
  {
    slug: 'umroh-private', judul: 'Umrah private', img: '/assets/Paket/umpriv.webp', poster: '/assets/Paket/umpriv.png',
    isi: 'Untuk keluarga atau kelompok terbatas. Jadwal fleksibel dengan pembimbing pribadi.',
    aksi: 'Tanya jadwal', pesan: 'Umrah Private',
  },
  {
    slug: 'visa-umroh', judul: 'Visa umroh', img: '/assets/Paket/visa.webp', poster: '/assets/Paket/visa.png',
    isi: 'Season 1448 H. Mulai $137/pax, visa saja $124/pax. Paket grup mulai 35 pax.',
    aksi: 'Tanya visa', pesan: 'Visa Umroh',
  },
];

// Diketik ulang dari tangkapan WhatsApp di assets/Testimoni (sesuai aslinya; "…" = dipotong).
export const TESTIMONI = [
  { img: 5, nama: 'Supriyatin', grup: 'Jamaah 30D', q: 'Alhamdulilah kemarin umroh sungguh sangat mengesankan, sya terbantu sekali disana, para pembimbingnya baik², wkt sya sakit lgsg tanggap diberi obat, alhamdulilah dpt saudara² baru disana jg.' },
  { img: 6, nama: 'Mariah', grup: 'Jamaah 12D', q: 'Alhamdulillah, terimakasih ya, pengalaman berkesan bisa menjalani umroh custom 13 hari, bahkan mama saya sudah 2 tahun berturut ikut umroh full ramadhan dengan salamah tour & travel. Saking nyamannya, sampai sedih mau berpisah, hehe…' },
  { img: 3, nama: 'Asnah Nutnawawi', grup: 'Jamaah 45D', q: 'Terimah kasih bu marti dan bpk muhamad yg sdh baek memberikan pelaysnan nya juga sapri dan driver. Semua kruu pelsysnan nya baik. Allah yg akan membalas, semoga safar lebih maju lagi dan succes.' },
  { img: 1, nama: 'Maritha Hasan', grup: 'Jamaah 30D', q: 'Tetesan haru mengalir selama penerbangan pulang… Jazaakumullahu khoyron Ibu Marti, Bapak Muhammad, Embak Umma serta staff keluarga yg begitu full attensi. Kalian akan kami kenang serta selalu dalam dekapan doa2 kami.' },
  { img: 4, nama: null, grup: 'Jamaah Umrah Ramadhan 1446H', q: 'Alhamdulillah pengalaman yg luar biasa bs umroh 1 bulan bersama safar tour. Staff yg baik hati dan sangat membantu setiap langkah dan kebutuhan jamaah… Baggage handling juga sangat luar biasa, kita tdk perlu repot bawa² koper selama perjalanan.' },
  { img: 2, nama: 'Hari Setyawati', grup: 'Jamaah 20D', q: '…terkhusus untuk bu marti dan Mr.Muhammad, yg handle bagasi saya… Maasyaa Allah Mr.Muhammad yg urus koper kami, tanpa melewati antrian sm skl, sementara antrian sangat panjang.' },
];

export const GALERI = [
  { f: 'Masjidil Haram - Mekkah', t: 'Masjidil Haram, Mekkah' },
  { f: 'Sai - Mekkah', t: "Sa'i, Mekkah" },
  { f: 'Jabal Rahmah - Mekkah', t: 'Jabal Rahmah, Mekkah' },
  { f: "I'tikaf Ramadhan - Madinah", t: "I'tikaf Ramadhan, Madinah" },
  { f: 'Kereta Gantung - Thaif', t: 'Kereta gantung, Thaif' },
  { f: 'Red Sea - Yanbu City', t: 'Laut Merah, Yanbu' },
  { f: 'Jabal Malaikat - Badar City', t: 'Jabal Malaikat, Badar' },
];
