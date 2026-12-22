// The Merced River's own profile, read from the 5 m elevation: from Little Yosemite Valley down over Nevada and Vernal Falls to Happy Isles.
//   node scripts/river.mjs      writes src/parks/yosemite/river-profile.js
import { writeFileSync, mkdirSync } from 'node:fs';
import { readTiff } from './lib/tiff.mjs';
import { utm, FT } from './lib/geo.mjs';
const d = readTiff('data/raw/dem-core-5m.tif'), G = { e: 262000, n: 4184000, cell: 5 };
const cell = ([la, lo]) => { const [e, n] = utm(la, lo); return [Math.floor((e - G.e) / G.cell), Math.floor((G.n - n) / G.cell)]; };
// the lowest ground within reach of each stop, then the cheapest way between them (climbing costs dearly, as it would for water)
const snap = ([x, y], r = 5) => { let m = 1e9, b; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const v = d.data[(y + j) * d.w + x + i]; if (v < m) { m = v; b = [x + i, y + j]; } } return b; };
const stops = [[37.7337, -119.5150], [37.7252, -119.5325], [37.7276, -119.5428], [37.7262, -119.5516], [37.7322, -119.5583]].map((p) => snap(cell(p)));
function way(a, b) {
  const x0 = Math.min(a[0], b[0]) - 60, x1 = Math.max(a[0], b[0]) + 60, y0 = Math.min(a[1], b[1]) - 60, y1 = Math.max(a[1], b[1]) + 60, w = x1 - x0 + 1, h = y1 - y0 + 1;
  const best = new Float64Array(w * h).fill(Infinity), from = new Int32Array(w * h).fill(-1), k0 = (a[1] - y0) * w + a[0] - x0, k1 = (b[1] - y0) * w + b[0] - x0, z = (k) => d.data[(((k / w) | 0) + y0) * d.w + (k % w) + x0], heap = [[0, k0]]; best[k0] = 0;
  const push = (v) => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  while (heap.length) { const [c, k] = pop(); if (k === k1) break; if (c > best[k]) continue; const x = k % w, y = (k / w) | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if ((!i && !j) || X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = Y * w + X, up = z(q) - z(k), cost = c + Math.hypot(i, j) * 0.6 + (up > 0 ? up * 30 : 0) + Math.max(0, z(q) - z(k1)) * 0.02; if (cost < best[q]) { best[q] = cost; from[q] = k; push([cost, q]); } } }
  const p = []; for (let k = k1; k !== -1; k = from[k]) p.push([(k % w) + x0, ((k / w) | 0) + y0]); return p.reverse();
}
let path = [stops[0]]; for (let i = 1; i < stops.length; i++) path = path.concat(way(stops[i - 1], stops[i]).slice(1));
let s = 0, low = 1e9; const out = path.map(([x, y], i) => { if (i) s += Math.hypot(x - path[i - 1][0], y - path[i - 1][1]) * G.cell; low = Math.min(low, d.data[y * d.w + x]); return [s, low, G.e + (x + .5) * 5, G.n - (y + .5) * 5]; });
const keep = out.filter((_, i) => i % 3 === 0 || i === out.length - 1);
mkdirSync('src/parks/yosemite', { recursive: true });
writeFileSync('src/parks/yosemite/river-profile.js', `// Written by scripts/river.mjs from USGS 3DEP elevation (5 m). [meters along the river, meters above sea level, easting, northing], going downstream.\n// Heights only ever fall: small bumps from boulders, spray and bridges are leveled to the lowest height passed so far.\nexport default ${JSON.stringify(keep.map(([a, b, c, e]) => [Math.round(a), +b.toFixed(1), Math.round(c), Math.round(e)]))};\n`);
for (let i = 0; i < keep.length; i += 8) process.stdout.write(`${Math.round(keep[i][0])}m:${Math.round(keep[i][1] * FT)}  `); console.log('\nlength', Math.round(s), 'm');
