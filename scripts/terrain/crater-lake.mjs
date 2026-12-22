// Crater Lake's land: today's ground above and below the water, the mountain that stood there, and the empty hole it left.
//   node scripts/terrain/crater-lake.mjs            (needs data/raw/crater-lake/, see docs/engine.md for how to fetch it again)
// Writes public/terrain/crater-lake.bin and two images of where trees grow.
//
// Measured: today's ground, where trees grow, and the lake floor.
// Drawn: Mount Mazama, continued inward from the slopes that still stand outside the rim to its published height; and the floor of the
// new hole, before lava and sediment built up on it.
import { writeFileSync } from 'node:fs';
import { readTiff } from '../lib/tiff.mjs';
import { readBathymetry } from '../lib/bathymetry.mjs';
import { utm, FT } from '../lib/geo.mjs';
import { heights, fill, blur, writeCover, pack } from '../lib/terrain.mjs';

const RAW = 'data/raw/crater-lake/', ORIGIN = { e: 573000, n: 4755000 };
const { heightAt, boxHeight } = heights(`${RAW}dem-10m.tif`, { e: 557000, n: 4771000, cell: 10 });
const CORE = { e: 565000, n: 4763000, w: 1600, h: 1600, cell: 10 }, SOFT = { e: 565000, n: 4763000, w: 400, h: 400, cell: 40 }, FAR = { e: 557000, n: 4771000, w: 640, h: 640, cell: 50 };

/** Published levels, in meters. The caldera was about 1,200 m deep when new; the mountain about 3,700 m high. */
const LAKE = 1882, SUMMIT = 3700, EMPTY = 1050;   // LAKE: the flat surface in the elevation data
/** Where the summit is drawn: south of the lake's middle, where the highest parts of the rim are. Nobody knows it exactly. */
const PEAK = { e: 572300, n: 4753300 };

// ---- which cells are water: the flat sheet, reached from the middle of the lake ----
const wet = (g) => { const h = fill(g, (e, n) => heightAt(e, n)), on = new Uint8Array(g.w * g.h), k0 = Math.floor((g.n - 4756500) / g.cell) * g.w + Math.floor((574500 - g.e) / g.cell), q = [k0]; on[k0] = 1; while (q.length) { const k = q.pop(), x = k % g.w; for (const p of [x ? k - 1 : -1, x < g.w - 1 ? k + 1 : -1, k - g.w, k + g.w]) if (p >= 0 && p < g.w * g.h && !on[p] && Math.abs(h[p] - LAKE) < 0.6) { on[p] = 1; q.push(p); } } return on; };
/** Distance to the nearest cell where `on` is `v`, in meters (two sweeps; good to a few percent). */
function reach(on, g, v) { const d = new Float32Array(on.length).fill(1e6), { w, h } = g; for (let k = 0; k < d.length; k++) if (on[k] === v) d[k] = 0; const go = (k, x, y) => { let m = d[k]; for (const [dx, dy, c] of [[-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1], [-1, -1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [1, 1, 1.414]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) m = Math.min(m, d[Y * w + X] + c); } d[k] = m; }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) go(y * w + x, x, y); for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) go(y * w + x, x, y); return d.map((m) => m * g.cell); }
const at = (a, g, e, n) => { const x = Math.min(g.w - 1.001, Math.max(0, (e - g.e) / g.cell - .5)), y = Math.min(g.h - 1.001, Math.max(0, (g.n - n) / g.cell - .5)), i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * g.w + i; return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + g.w] * (1 - u) + a[k + g.w + 1] * u) * v; };

// ---- today's ground, with the lake floor under the water ----
const lakeCore = wet(CORE), sonar = readBathymetry(`${RAW}bathy/bathyg`), SURVEYED = 1882.6;   // the lake level the survey counted down from
const known = new Uint8Array(CORE.w * CORE.h), core = fill(CORE, (e, n, i, j) => { const k = j * CORE.w + i; if (!lakeCore[k]) { known[k] = 1; return heightAt(e, n); } const s = sonar(e, n); if (s == null) return LAKE - 20; known[k] = 1; return Math.min(LAKE - .3, s - SURVEYED + LAKE); });
// near the shore the boat could not go: stretch a smooth sheet between the last sounding and the land
{ const gaps = []; for (let k = CORE.w; k < core.length - CORE.w; k++) if (!known[k]) gaps.push(k); for (let r = 0; r < 600; r++) for (const k of gaps) core[k] += 1.6 * ((core[k - 1] + core[k + 1] + core[k - CORE.w] + core[k + CORE.w]) / 4 - core[k]); for (const k of gaps) core[k] = Math.min(core[k], LAKE - .3); console.log('lake floor:', (100 * (1 - gaps.length / lakeCore.reduce((s, v) => s + v, 0))).toFixed(1), '% from the sonar survey of 2000'); }
const far = fill(FAR, (e, n) => boxHeight(e, n, 20));
const ground = fill(SOFT, (e, n) => { let s = 0; for (const a of [-15, -5, 5, 15]) for (const b of [-15, -5, 5, 15]) s += at(core, CORE, e + a, n + b); return s / 16; });

// ---- the rim: from the peak outward, the highest ground soon after the far shore ----
const RAYS = 720, dir = (a) => [Math.sin(a), Math.cos(a)], mid = { e: 573000, n: 4754800 }, rim = [];
for (let r = 0; r < RAYS; r++) {
  const [x, y] = dir(r / RAYS * 2 * Math.PI); let shore = 0; for (let s = 500; s < 6500; s += 20) if (at(lakeCore, CORE, mid.e + x * s, mid.n + y * s) > .5) shore = s;
  let best = -1, where = shore; for (let s = shore; s < shore + 2000; s += 10) { const h = heightAt(mid.e + x * s, mid.n + y * s) - (s - shore) * .16; if (h > best) { best = h; where = s; } }
  rim.push(where);
}
const ring = (a, r, f) => a.map((_, i) => f(Array.from({ length: 2 * r + 1 }, (_, k) => a[(i + k - r + a.length) % a.length]))), median = (v) => v.sort((a, b) => a - b)[v.length >> 1], mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const edge = ring(ring(rim, 5, median), 3, mean), pts = edge.map((s, r) => { const [x, y] = dir(r / RAYS * 2 * Math.PI); return [mid.e + x * s, mid.n + y * s]; });
const inside = (e, n) => { const a = (Math.atan2(e - mid.e, n - mid.n) / 2 / Math.PI * RAYS + RAYS) % RAYS, i = a | 0, f = a - i; return edge[i] * (1 - f) + edge[(i + 1) % RAYS] * f - Math.hypot(e - mid.e, n - mid.n); };
// the same rim as seen from the summit: how far, and how high the ground stands there now
const fromPeak = Array.from({ length: RAYS }, (_, r) => { const [x, y] = dir(r / RAYS * 2 * Math.PI); let s = 500; while (inside(PEAK.e + x * s, PEAK.n + y * s) > 0) s += 10; let h = 0; for (let q = 0; q <= 60; q += 20) h += heightAt(PEAK.e + x * (s + q), PEAK.n + y * (s + q)) / 4; return [s, h]; });
const R = ring(fromPeak.map((p) => p[0]), 4, mean), Hr = ring(fromPeak.map((p) => p[1]), 2, mean), Hs = ring(Hr, 60, mean);

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The mountain: each notch and high point of the rim is the cut end of a valley or ridge, so it is carried up the slope and fades out near the top. */
const mazama = fill(SOFT, (e, n, i, j) => {
  const g = ground[j * SOFT.w + i], into = inside(e, n); if (into < -40) return g - 80;
  const dx = e - PEAK.e, dy = n - PEAK.n, r = Math.hypot(dx, dy), bend = ((noise(e / 1900, n / 1900) - .5) * 70 + (noise(e / 700 + 9, n / 700) - .5) * 26) * step(1, .8, Math.min(1, r / 5000)), a = (Math.atan2(dx, dy) / 2 / Math.PI * RAYS + bend + RAYS * 2) % RAYS, q = a | 0, w = a - q, t = a / RAYS * 2 * Math.PI, pick = (v) => v[q % RAYS] * (1 - w) + v[(q + 1) % RAYS] * w;
  const f = Math.min(1, r / pick(R)), low = pick(Hs) + (pick(Hr) - pick(Hs)) * step(.35, 1, f), rise = .34 * (1 - f) + .66 * (1 - f) ** 2.6;
  // gullies and ribs running down from the top: a drawing's texture, not a survey
  const rough = step(1, .85, f), sharp = (v) => 1 - Math.abs(2 * v - 1), rib = ((sharp(noise(50 + Math.sin(t) * 3.1, 50 + Math.cos(t) * 3.1 + r / 5200)) - .5) * 330 + (sharp(noise(90 + Math.sin(t) * 7.3, 90 + Math.cos(t) * 7.3 + r / 2100)) - .5) * 170) * step(0, .4, f) * rough + (noise(e / 620, n / 620) - .5) * 150 * rough;
  return low + (SUMMIT - low) * rise + rib;
});
// ---- the hole when it was new: today's walls carried on down to a floor, without the lava and sediment that came later ----
const lakeSoft = wet(SOFT), island = lakeSoft.map((v, k) => v || (inside(SOFT.e + (k % SOFT.w + .5) * SOFT.cell, SOFT.n - (((k / SOFT.w) | 0) + .5) * SOFT.cell) > 0 && ground[k] < 2130 && Math.hypot(SOFT.e + (k % SOFT.w) * SOFT.cell - 569720, SOFT.n - ((k / SOFT.w) | 0) * SOFT.cell - 4754430) < 1150) ? 1 : 0);
const fromCone = (k) => Math.hypot(SOFT.e + (k % SOFT.w + .5) * SOFT.cell - 573580, SOFT.n - (((k / SOFT.w) | 0) + .5) * SOFT.cell - 4756860);   // Merriam Cone, which was not there yet
const inward = reach(island, SOFT, 0), hollow = blur(Float32Array.from(inward, (d, k) => d > 0 ? Math.min(ground[k], Math.max(EMPTY, LAKE - d * .42), 1290 + Math.max(0, fromCone(k) - 700)) : ground[k]), SOFT, 1);
const young = ground.map((g, k) => inward[k] > 0 ? Math.max(0, g - hollow[k]) : 0), bowl = fill(SOFT, (e, n) => 500 + Math.max(0, Math.min(3000, inside(e, n))));

const q = ['nw', 'ne', 'sw', 'se'].map((c) => readTiff(`${RAW}naip-${c}.tif`));   // the box of FAR in four tiles, at 8 m: red, green, blue, near infrared
writeCover('crater-lake', CORE, FAR, (e, n, u, v) => { const x = Math.min(3999, Math.max(0, Math.floor((e - FAR.e) / 8) + u)), y = Math.min(3999, Math.max(0, Math.floor((FAR.n - n) / 8) + v)), t = q[(y >= 2000 ? 2 : 0) + (x >= 2000 ? 1 : 0)]; return [t.data, ((y % 2000) * 2000 + x % 2000) * 4]; });
const size = pack('crater-lake', [['core', CORE, core], ['far', FAR, far], ['mazama', SOFT, mazama], ['young', SOFT, Float32Array.from(young, (v) => v + 500)], ['bowl', SOFT, bowl]], { origin: ORIGIN });

let lost = 0, water = 0, built = 0, cells = 0; for (let k = 0; k < ground.length; k++) { if (bowl[k] > 500) { lost += Math.max(0, mazama[k] - hollow[k]); cells++; } if (lakeSoft[k]) { water += LAKE - ground[k]; } built += young[k]; }
const km3 = (v) => (v * SOFT.cell ** 2 / 1e9).toFixed(1);
console.log('bin', (size / 1e6).toFixed(2), 'MB; mountain that vanished', km3(lost), 'km3; lake', km3(water), 'km3; built up since', km3(built), 'km3; caldera', (cells * SOFT.cell ** 2 / 1e6).toFixed(1), 'km2, across', (2 * Math.min(...edge) / 1000).toFixed(1), 'to', (2 * Math.max(...edge) / 1000).toFixed(1), 'km; rim', (Math.min(...Hr) * FT).toFixed(0), 'to', (Math.max(...Hr) * FT).toFixed(0), 'ft; deepest', ((LAKE - core.reduce((m, v, k) => lakeCore[k] ? Math.min(m, v) : m, 1e9)) * FT).toFixed(0), 'ft');
for (const [k, p] of Object.entries({ 'Mount Scott': [42.9229, -122.0162], 'Hillman Peak': [42.9524, -122.1678], 'The Watchman': [42.9449, -122.1690], 'Garfield Peak': [42.9095, -122.1310], 'Llao Rock': [42.9672, -122.1470], 'Kerr Notch': [42.9165, -122.0690], 'Sun Notch': [42.8998, -122.0935], 'Wizard Island': [42.9386, -122.1456] })) { const [e, n] = utm(...p, 10); console.log(k.padEnd(14), [e, n].map(Math.round).join(','), (at(core, CORE, e, n) * FT).toFixed(0), 'ft'); }

// ---- for the diagram of the filling lake: a slice from west to east through Wizard Island, and how much water the basin holds at each level ----
const slice = []; for (let e = 566600; e <= 579400; e += 40) slice.push([e - 566600, Math.round(at(core, CORE, e, 4754430)), Math.round(at(hollow, SOFT, e, 4754430))]);
const holds = []; for (let y = EMPTY; y <= 2020; y += 10) { let v = 0, a = 0; for (let k = 0; k < ground.length; k++) if (bowl[k] > 500 && ground[k] < y) { v += y - ground[k]; a++; } holds.push([y, +(v * SOFT.cell ** 2 / 1e9).toFixed(3), +(a * SOFT.cell ** 2 / 1e6).toFixed(2)]); }
writeFileSync('src/parks/crater-lake/lake-shape.js', `// Written by scripts/terrain/crater-lake.mjs. Meters. slice: [distance from its west end, ground today, floor of the new hole]; holds: [level, km3 of water below it, km2 of surface].\nexport const LAKE_Y = ${LAKE};\nexport const slice = ${JSON.stringify(slice)};\nexport const holds = ${JSON.stringify(holds)};\n`);
