# Globe rute (three.js)

Sumber untuk `assets/js/globe.js`, globe 3D di bagian **Kantor Kami** (`#rute`) pada `index.html`.

- `globe-src.js` — kode globe (three.js): titik daratan, rute Pangkalpinang/Jakarta → Makkah, penanda kantor, label.
- `land-dots.js` — koordinat titik daratan (dibuat oleh `gen-dots.mjs` dari data Natural Earth / `world-atlas`).
- `gen-dots.mjs` — pembuat `land-dots.js`.

## Membangun ulang

```bash
npm install
npm run build:globe        # menghasilkan assets/js/globe.js
```

Untuk mengubah koordinat kantor atau rute, edit `OFFICES` dan `ROUTES` di `globe-src.js`, lalu bangun ulang.
Label kota diatur di skrip pemuat di bagian bawah `index.html`.
