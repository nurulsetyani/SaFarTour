// Dipakai untuk membangun assets/css/tailwind.css (pengganti cdn.tailwindcss.com).
// Jalankan: npm run build:css  — lalu commit hasilnya, karena Hostinger tidak menjalankan build.
module.exports = {
  content: ['./index.html', './faq/index.html', './alamat/index.html'],
  theme: { extend: {} },
  plugins: [],
};
