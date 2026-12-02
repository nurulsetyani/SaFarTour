import { readFileSync, writeFileSync } from 'fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
const topo = JSON.parse(readFileSync('../../node_modules/world-atlas/land-50m.json'));
const land = feature(topo, topo.objects.land);
const N = 42000, pts = [];
const g = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y*y), th = g * i;
  const lat = Math.asin(y) * 180/Math.PI;
  const lon = ((Math.atan2(Math.sin(th)*r, Math.cos(th)*r) * 180/Math.PI));
  if (lat < -60) continue; // skip Antarctica
  if (geoContains(land, [lon, lat])) pts.push(Math.round(lat*10), Math.round(lon*10));
}
writeFileSync('land-dots.js', `// Titik daratan (lat,lon ×10), dibuat dari Natural Earth via world-atlas\nexport default new Int16Array([${pts.join(',')}]);\n`);
console.log(pts.length/2, 'dots');
