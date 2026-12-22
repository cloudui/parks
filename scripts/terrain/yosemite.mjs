// Yosemite's land: today's ground, and the ground, ice and lake before it.
//   node scripts/terrain/yosemite.mjs            (needs data/raw/, see docs/engine.md for how to fetch it again)
// Writes public/terrain/yosemite.bin (gzip: a JSON header, then height layers) and two images of where trees grow.
//
// Measured: the height of today's ground, and where trees grow (from near-infrared light).
// Drawn, not measured: the ground before the glaciers, and the surfaces of the ice and the lake. Each is built
// here from the few published levels listed in STAGES, with everything between them filled in smoothly.
import { readTiff } from '../lib/tiff.mjs';
import { utm, FT } from '../lib/geo.mjs';
import { heights, fill, blur, writeCover, pack } from '../lib/terrain.mjs';

const RAW = 'data/raw/', W0 = { e: 258000, n: 4192000, cell: 10 };   // the wide box: 258000..290000 E, 4170000..4192000 N
const { heightAt, boxHeight } = heights(`${RAW}dem-wide-10m.tif`, W0);
const naip = readTiff(`${RAW}naip-8m.tif`);               // the same box at 8 m: red, green, blue, near infrared

const CORE = { e: 261000, n: 4185500, w: 2200, h: 1300, cell: 10 };
const SOFT = { e: 261000, n: 4185500, w: 550, h: 325, cell: 40 };
const FAR = { e: 258000, n: 4192000, w: 640, h: 440, cell: 50 };

const core = fill(CORE, (e, n) => heightAt(e, n));
const far = fill(FAR, (e, n) => boxHeight(e, n, 20));
const soft = fill(SOFT, (e, n) => boxHeight(e, n, 10));

// ---- the rivers: the cheapest way up the valley floor, found on the 40 m grid ----
const cellOf = ([lat, lon]) => { const [e, n] = utm(lat, lon); return Math.floor((SOFT.n - n) / SOFT.cell) * SOFT.w + Math.floor((e - SOFT.e) / SOFT.cell); };
function route(a, b) {
  const { w, h } = SOFT, best = new Float64Array(w * h).fill(Infinity), from = new Int32Array(w * h).fill(-1);
  const heap = [[0, a]]; best[a] = 0;
  const push = (x) => { heap.push(x); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  while (heap.length) {
    const [c, k] = pop(); if (k === b) break; if (c > best[k]) continue;
    const x = k % w, y = (k / w) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const q = Y * w + X, climb = Math.max(0, soft[q] - soft[k]);
      const cost = c + Math.hypot(dx, dy) * (1 + (Math.max(0, soft[q] - 1150) / 60) ** 1.5) + climb * 4;
      if (cost < best[q]) { best[q] = cost; from[q] = k; push([cost, q]); }
    }
  }
  const path = []; for (let k = b; k !== -1; k = from[k]) path.push(k); return path.reverse();
}
let west = 0; for (let j = 0, m = 1e9; j < SOFT.h; j++) if (soft[j * SOFT.w] < m) { m = soft[j * SOFT.w]; west = j * SOFT.w; }
const HAPPY = cellOf([37.7325, -119.5585]);
const merced = [...route(west, HAPPY), ...route(HAPPY, cellOf([37.7249, -119.5331])).slice(1), ...route(cellOf([37.7249, -119.5331]), cellOf([37.7352, -119.5050])).slice(1)];
const tenaya = route(cellOf([37.7395, -119.5665]), cellOf([37.7800, -119.4960]));

// ---- published levels, by easting along the valley (feet above today's sea level) ----
const line = (pts) => (x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (x - a) / (b - a); } return pts.at(-1)[1]; };
const STAGES = {
  // Matthes (1930): the Merced stood at about 6,700 ft (broad valley) and 4,600 ft (canyon) at El Capitan. Elsewhere: guesses that meet
  // today's river at the edges of the glaciers' work.
  broad: line([[261000, 6100], [267500, 6700], [273000, 6950], [277000, 7300], [283000, 7900]]),
  canyon: line([[261000, 3300], [264000, 4150], [267500, 4600], [273000, 5000], [276500, 5500], [279000, 6300], [283000, 7000]]),
  // The largest ice: about 300 ft over Cathedral Rocks (6,630) and near El Capitan's brow; 700 ft over Glacier Point (7,214);
  // the top 700 ft of Half Dome (8,836) and all of Sentinel Dome (8,122) clear of it.
  big: line([[261000, 5700], [264000, 6300], [267500, 6950], [273200, 7900], [276800, 8130], [283000, 8800]]),
  // The last (Tioga) glacier: ended at Bridalveil Meadow. Matthes has it a third of the valley's depth and 2,000 ft below Glacier Point, the
  // park service about half. This is between the two.
  last: line([[265500, 3850], [265800, 4150], [266600, 4400], [268000, 4650], [271500, 5150], [273200, 5300], [275500, 5850], [277000, 6450], [279000, 7300], [283000, 8300]]),
};

// Distance from the nearest river, on the 40 m grid.
const paths = [...merced, ...tenaya].map((k) => [k % SOFT.w, (k / SOFT.w) | 0]);
const dist = new Float32Array(SOFT.w * SOFT.h), near = new Float32Array(SOFT.w * SOFT.h);
for (let j = 0; j < SOFT.h; j++) for (let i = 0; i < SOFT.w; i++) {
  let m = 1e12, at = 0; for (const p of paths) { const d = (p[0] - i) ** 2 + (p[1] - j) ** 2; if (d < m) { m = d; at = p[0]; } }
  dist[j * SOFT.w + i] = Math.sqrt(m) * SOFT.cell; near[j * SOFT.w + i] = SOFT.e + at * SOFT.cell;
}
const nearS = blur(near, SOFT, 12);
// the glacier's own middle line: the river's, with its bends smoothed away
const ease = (path, r = 28) => path.map((_, i) => { let x = 0, y = 0, k = 0; for (let j = Math.max(0, i - r); j <= Math.min(path.length - 1, i + r); j++) { x += path[j] % SOFT.w; y += (path[j] / SOFT.w) | 0; k++; } return [x / k, y / k]; });
const spine = [...ease(merced), ...ease(tenaya)], spineDist = new Float32Array(dist.length);
for (let j = 0; j < SOFT.h; j++) for (let i = 0; i < SOFT.w; i++) { let m = 1e12; for (const p of spine) { const d = (p[0] - i) ** 2 + (p[1] - j) ** 2; if (d < m) m = d; } spineDist[j * SOFT.w + i] = Math.sqrt(m) * SOFT.cell; }

// Stripes of rubble. Where two glaciers join, the rubble along their edges meets and rides down the middle as one stripe. Each starts at the
// point of rock between two real branches; the line it takes from there is a guess.
const trunk = ease(merced).slice(0, merced.indexOf(HAPPY) + 1).reverse(), xy = (p) => { const k = cellOf(p); return [k % SOFT.w, (k / SOFT.w) | 0]; };
const stripe = (from, side) => { const joins = Math.min(trunk.length - 1, 24); return trunk.map((p, i) => { const q = trunk[Math.min(trunk.length - 1, i + 4)], o = trunk[Math.max(0, i - 4)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, f = Math.min(1, i / joins), s = f * f * (3 - 2 * f), x = p[0] - dy / l * side, y = p[1] + dx / l * side; return [from[0] + (x - from[0]) * s, from[1] + (y - from[1]) * s]; }); };
const stripes = [stripe(xy([37.7392, -119.5480]), 1), stripe(xy([37.7262, -119.5570]), -9), stripe(xy([37.7500, -119.5560]), 8)], rubble = new Float32Array(dist.length);
for (let j = 0; j < SOFT.h; j++) for (let i = 0; i < SOFT.w; i++) { let m = 1e12; for (const s of stripes) for (let k = 1; k < s.length; k++) { const [ax, ay] = s[k - 1], bx = s[k][0] - ax, by = s[k][1] - ay, f = Math.max(0, Math.min(1, ((i - ax) * bx + (j - ay) * by) / (bx * bx + by * by || 1))), d = (ax + f * bx - i) ** 2 + (ay + f * by - j) ** 2; if (d < m) m = d; } rubble[j * SOFT.w + i] = Math.min(2000, Math.sqrt(m) * SOFT.cell) + 500; }

/** The old ground is wherever these surfaces stand above today's; walls of the canyon rise at about 33 degrees. */
const broad = new Float32Array(dist.length), canyon = new Float32Array(dist.length);
for (let k = 0; k < dist.length; k++) {
  const d = dist[k], x = nearS[k];
  // gentle slopes that stop climbing away from the river, so the uplands keep today's shape
  broad[k] = STAGES.broad(x) / FT + 210 * (1 - Math.exp(-d / 1700)) - Math.max(0, d - 3200) * 0.35;
  canyon[k] = Math.min(STAGES.canyon(x) / FT + Math.max(0, d - 60) * 0.64, broad[k]);
}
const broadS = blur(broad, SOFT, 3), canyonS = blur(canyon, SOFT, 2);

/** Ice: every cell below the ice surface that can be reached through ice from the head of the valley. Grown a little past its edge so the
 *  ice meets the ground in a clean line; 0 where there is none. */
function ice(level) {
  const { w, h } = SOFT, S = new Float32Array(w * h), on = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) S[j * w + i] = level(SOFT.e + i * SOFT.cell) / FT;
  const q = [HAPPY]; on[HAPPY] = 1;
  while (q.length) { const k = q.pop(), x = k % w; for (const p of [x ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (p >= 0 && p < w * h && !on[p] && soft[p] < S[p] - 3) { on[p] = 1; q.push(p); } }
  let edge = on; for (let t = 0; t < 3; t++) { const o = edge.slice(); for (let k = 0; k < w * h; k++) if (!edge[k] && ((k % w && edge[k - 1]) || (k % w < w - 1 && edge[k + 1]) || edge[k - w] || edge[k + w])) o[k] = 1; edge = o; }
  // thin at the edges, bowed up in the middle, as real valley glaciers are
  const mid = blur(Float32Array.from(on), SOFT, 6);
  return S.map((v, k) => edge[k] ? v + (mid[k] - 0.8) * 45 : 0);
}
const big = ice(STAGES.big), last = ice(STAGES.last);

writeCover('yosemite', CORE, FAR, (e, n, u, v) => { const x = Math.min(naip.w - 1, Math.max(0, Math.floor((e - W0.e) / 8) + u)), y = Math.min(naip.h - 1, Math.max(0, Math.floor((W0.n - n) / 8) + v)); return [naip.data, (y * naip.w + x) * 4]; });

// how the ice flowed: distance from the middle of the valley, and how far along it (both in meters, plus 500)
const off = Float32Array.from(spineDist, (v) => Math.min(6000, v) + 500), along = nearS.map((v) => (v - SOFT.e) / 4 + 500);
const layers = [['core', CORE, core], ['far', FAR, far], ['broad', SOFT, broadS], ['canyon', SOFT, canyonS], ['big', SOFT, big], ['last', SOFT, last], ['off', SOFT, blur(off, SOFT, 2)], ['along', SOFT, along], ['rubble', SOFT, rubble]];
const toEN = (path) => path.filter((_, i) => i % 3 === 0 || i === path.length - 1).map((k) => [SOFT.e + (k % SOFT.w + 0.5) * SOFT.cell, SOFT.n - (((k / SOFT.w) | 0) + 0.5) * SOFT.cell]);
const size = pack('yosemite', layers, { origin: { e: 270000, n: 4179000 }, merced: toEN(merced), tenaya: toEN(tenaya) });
const at = (a, g, [la, lo]) => { const [e, n] = utm(la, lo); return a[Math.floor((g.n - n) / g.cell) * g.w + Math.floor((e - g.e) / g.cell)] * FT; };
console.log('bin', (size / 1e6).toFixed(2), 'MB; river cells', merced.length, tenaya.length);
for (const [k, p] of Object.entries({ 'Glacier Point': [37.7305, -119.5735], 'Half Dome': [37.7460, -119.5332], 'Sentinel Dome': [37.7231, -119.5844], 'El Capitan': [37.7340, -119.6377], 'valley floor': [37.7456, -119.5936], 'El Capitan Meadow': [37.7235, -119.6330] })) console.log(k.padEnd(18), 'ground', at(core, CORE, p).toFixed(0), 'big ice', at(big, SOFT, p).toFixed(0), 'last ice', at(last, SOFT, p).toFixed(0), 'canyon', at(canyonS, SOFT, p).toFixed(0), 'broad', at(broadS, SOFT, p).toFixed(0));
