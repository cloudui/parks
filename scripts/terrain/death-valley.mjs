// Death Valley's land: the middle of the valley from Telescope Peak to Dante's View, and the country around it from the Owlshead Mountains to Ubehebe Crater.
//   node scripts/terrain/death-valley.mjs            (needs data/raw/death-valley/, see docs/engine.md for how to fetch it again)
// Writes public/terrain/death-valley.bin and two images of where plants grow and how pale the ground is.
//
// Measured: today's ground, every 20 m in the middle and every 100 m around, and how bright and how green the ground is from the air.
// Drawn, not measured: `before`, the country before the valley dropped, which is today's land smoothed until nothing of today's is left.
// The lakes the page fills the valley with are level surfaces laid over today's ground (src/parks/death-valley/history.js).
import { readTiff } from '../lib/tiff.mjs';
import { utm, FT } from '../lib/geo.mjs';
import { heights, fill, writeCover, pack } from '../lib/terrain.mjs';

const RAW = 'data/raw/death-valley/', ORIGIN = { e: 507000, n: 4018000 };   // UTM zone 11
const SMOOTH = 6000, RELIEF = 0.3, LEVEL = 450;
const near = heights(`${RAW}dem-core-20m.tif`, { e: 487000, n: 4040000, cell: 20 }), wide = heights(`${RAW}dem-wide-50m.tif`, { e: 436000, n: 4108000, cell: 50 });
const CORE = { e: 487000, n: 4040000, w: 2000, h: 2200, cell: 20 }, FAR = { e: 436000, n: 4108000, w: 1320, h: 1640, cell: 100 }, SOFT = { e: 436000, n: 4108000, w: 330, h: 410, cell: 400 };

const core = fill(CORE, (e, n) => near.heightAt(e, n)), far = fill(FAR, (e, n) => (wide.heightAt(e - 25, n - 25) + wide.heightAt(e + 25, n - 25) + wide.heightAt(e - 25, n + 25) + wide.heightAt(e + 25, n + 25)) / 4);
// The country before the valley dropped: a guess, and the page says so. Today's land averaged over ${SMOOTH / 500} km each way, so that no range or valley of today's is left, and its relief cut to ${RELIEF * 100} percent around ${LEVEL} m: low rolling ground.
const blur = (() => { const w = SOFT.w, h = SOFT.h, a = new Float32Array(w * h), b = new Float32Array(w * h), r = Math.round(SMOOTH / SOFT.cell); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) a[j * w + i] = wide.heightAt(SOFT.e + (i + .5) * SOFT.cell, SOFT.n - (j + .5) * SOFT.cell);
  for (let pass = 0; pass < 2; pass++) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0, k = 0; for (let d = -r; d <= r; d++) { const x = i + d; if (x >= 0 && x < w) { s += a[j * w + x]; k++; } } b[j * w + i] = s / k; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0, k = 0; for (let d = -r; d <= r; d++) { const y = j + d; if (y >= 0 && y < h) { s += b[y * w + i]; k++; } } a[j * w + i] = s / k; } }
  return a; })();
const before = blur.map((v) => LEVEL + (v - LEVEL) * RELIEF);

// the aerial image of the middle, in four pieces of 1000 by 1100 at 20 m; outside it the country is given the look of bare desert
const q = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([j, i]) => readTiff(`${RAW}naip-core-${j}-${i}.tif`)), bare = [new Uint8Array([150, 135, 115, 140]), 0];
writeCover('death-valley', CORE, FAR, (e, n, u, v) => {
  if (e < CORE.e || e >= CORE.e + 40000 || n > CORE.n || n <= CORE.n - 44000) return bare;
  const x = Math.min(1999, Math.max(0, Math.floor((e - CORE.e) / 20) + u)), y = Math.min(2199, Math.max(0, Math.floor((CORE.n - n) / 20) + v)), t = q[(y >= 1100 ? 2 : 0) + (x >= 1000 ? 1 : 0)]; return [t.data, ((y % 1100) * 1000 + x % 1000) * 4];
});
const size = pack('death-valley', [['core', CORE, core], ['far', FAR, far], ['before', SOFT, before]], { origin: ORIGIN, base: -200 });

let hi = -1e9, lo = 1e9; for (const v of far) { hi = Math.max(hi, v); lo = Math.min(lo, v); } let low = 1e9, at = 0; core.forEach((v, k) => { if (v < low) { low = v; at = k; } });
console.log('bin', (size / 1e6).toFixed(2), 'MB; land from', (lo * FT).toFixed(0), 'to', (hi * FT).toFixed(0), 'ft; lowest ground in the middle', (low * FT).toFixed(0), 'ft at', CORE.e + (at % CORE.w + .5) * 20, CORE.n - (Math.floor(at / CORE.w) + .5) * 20);
const inCore = (e, n) => e > CORE.e + 200 && e < CORE.e + 39800 && n < CORE.n - 200 && n > CORE.n - 43800;
const top = (e, n, r = 200) => { const g = inCore(e, n) ? near : wide, d = inCore(e, n) ? 20 : 50; let m = -1e9, at = [e, n]; for (let y = -r; y <= r; y += d) for (let x = -r; x <= r; x += d) { const h = g.heightAt(e + x, n + y); if (h > m) { m = h; at = [e + x, n + y]; } } return [m, at, g.heightAt(e, n)]; };
for (const [k, p] of Object.entries(PLACES())) { const [e, n] = utm(...p, 11), [m, at, here] = top(e, n); console.log(k.padEnd(20), [e, n].map(Math.round).join(','), inCore(e, n) ? 'middle' : 'around', 'there', (here * FT).toFixed(0), 'ft; highest within 200 m', (m * FT).toFixed(0), 'ft at', at.map(Math.round).join(',')); }
/** Places the page names, as latitude and longitude, to read their heights off the land. */
function PLACES() { return { 'Badwater': [36.2297, -116.7672], 'Dantes View': [36.2206, -116.7265], 'Telescope Peak': [36.1698, -117.0892], 'Zabriskie Point': [36.4200, -116.8122], 'Furnace Creek': [36.4570, -116.8660] }; }
