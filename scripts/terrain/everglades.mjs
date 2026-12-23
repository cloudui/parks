// The Everglades' land and sea floor: the park in detail, and south Florida around it from Lake Okeechobee to the Keys.
//   node scripts/terrain/everglades.mjs            (needs data/raw/everglades/, see docs/engine.md for how to fetch it again)
// Writes public/terrain/everglades.bin, two images of where plants grow, and public/photos/everglades-from-above.webp, the aerial survey as a photograph.
//
// Measured: the ground and the sea floor, every 50 m in the park and every 250 m around, from NOAA's combined land and sea-floor elevation.
// Changed for the drawing: the land is drawn as a model, SCALE times smaller, with every height stretched (`stretch` in src/parks/everglades/history.js),
// because this country is nearly flat. So the grids below say 10 m and 50 m where the ground they hold is 50 m and 250 m apart.
// Drawn: `natural`, the ground with the levees, canals and roads smoothed away (the middle height within about 600 m), for the times before they were built;
// and `sheet`, the surface of the fresh water that once covered the marsh, worked out from that ground.
import { readTiff } from '../lib/tiff.mjs';
import { utm } from '../lib/geo.mjs';
import { heights, fill, writeCover, pack } from '../lib/terrain.mjs';
import { existsSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { stretch, SCALE as K, ORIGIN } from '../../src/parks/everglades/history.js';

const RAW = 'data/raw/everglades/';   // UTM zone 17
const near = heights(`${RAW}topobathy-core-50m.tif`, { e: 454000, n: 2866000, cell: 50 }), wide = heights(`${RAW}topobathy-wide-250m.tif`, { e: 360000, n: 3020000, cell: 250 });
// the detailed grid is cut to whole kilometers of the model (the engine's tiles), so it is a little smaller than its raw file
const REAL = { core: { e: 454000, n: 2866000, w: 2200, h: 1800, cell: 50 }, far: { e: 360000, n: 3020000, w: 1040, h: 1280, cell: 250 }, soft: { e: 360000, n: 3020000, w: 520, h: 640, cell: 500 } };
/** A grid in the drawing's own meters, and the place on the ground that a point of it stands for. */
const model = (g) => ({ e: ORIGIN.e + (g.e - ORIGIN.e) / K, n: ORIGIN.n + (g.n - ORIGIN.n) / K, w: g.w, h: g.h, cell: g.cell / K }), real = (e, n) => [ORIGIN.e + (e - ORIGIN.e) * K, ORIGIN.n + (n - ORIGIN.n) * K];
const CORE = model(REAL.core), FAR = model(REAL.far), SOFT = model(REAL.soft);
const press = (z) => z > 7 ? 7 + (z - 7) * 0.1 : z;   // a few landfills and spoil banks
// dry land is smoothed a little: the survey's small bumps (treetops, roofs) turn into crags when stretched
const calm = (g, E, N, r) => { const z = g.heightAt(E, N); if (z < -.6) return z; let s = 0, k = 0; for (let y = -r; y <= r; y += r) for (let x = -r; x <= r; x += r) { s += Math.max(-.6, g.heightAt(E + x, N + y)); k++; } return s / k; };
const core = fill(CORE, (e, n) => stretch(press(calm(near, ...real(e, n), 50)))), far = fill(FAR, (e, n) => stretch(press(calm(wide, ...real(e, n), 250))));
// the ground without what people built on it: the middle value of the heights around each spot
const inNear = (E, N) => E > 454600 && E < 565400 && N > 2773600 && N < 2865400;
const natural = fill(SOFT, (e, n) => { const [E, N] = real(e, n), g = inNear(E, N) ? near : wide, d = inNear(E, N) ? 150 : 250, v = []; for (let y = -600; y <= 600; y += d) for (let x = -600; x <= 600; x += d) v.push(g.heightAt(E + x, N + y)); v.sort((a, b) => a - b); return stretch(press(v[v.length >> 1])); });
// the surface of the old sheet of fresh water, at each distance north: the height that three fifths of the ground stands under, across the middle of the
// marsh (TROUGH), plus SKIM. It runs from the south shore of Lake Okeechobee (SHORE) to the coast. Drawn from the lie of today's ground, not from a map of the time.
const TROUGH = [505000, 540000], SHORE = 2951000, SKIM = 0.3;
const level = (N) => { if (N > SHORE) return -50; const v = []; for (let E = TROUGH[0]; E <= TROUGH[1]; E += 500) for (let d = -2000; d <= 2000; d += 1000) { const z = (inNear(E, N + d) ? near : wide).heightAt(E, N + d); if (z > 0.15) v.push(z); } v.sort((a, b) => a - b); return v.length > 20 ? v[Math.floor(v.length * .6)] + SKIM : 0; };
const rows = []; for (let j = 0; j < SOFT.h; j++) rows.push(level(real(0, SOFT.n - (j + .5) * SOFT.cell)[1])); for (let j = SOFT.h - 2; j >= 0; j--) if (rows[j] > -40) rows[j] = Math.max(rows[j], rows[j + 1] ?? 0);   // it never runs uphill to the south
const sheet = fill(SOFT, (e, n) => stretch(rows[Math.min(SOFT.h - 1, Math.max(0, Math.floor((SOFT.n - n) / SOFT.cell)))]));
console.log('the old sheet\'s surface, km north of the origin:ft  ', [-30, -10, 10, 30, 50, 70, 90, 110, 130].map((k) => `${k}:${(level(ORIGIN.n + k * 1000) * 3.28084).toFixed(1)}`).join(' '));

const names = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) names.push(`${RAW}naip-core-${j}-${i}.tif`);
const have = names.every((p) => existsSync(p)), q = have ? names.map((p) => readTiff(p)) : null, green = [new Uint8Array([95, 110, 70, 140]), 0];
if (!have) console.log('no aerial image yet: the land is drawn evenly green');
writeCover('everglades', CORE, FAR, (e, n, u, v) => {
  const [E, N] = real(e, n); if (!have || E < 454000 || E >= 566000 || N > 2866000 || N <= 2773000) return green;
  const x = Math.min(2239, Math.max(0, Math.floor((E - 454000) / 50) + u)), y = Math.min(1859, Math.max(0, Math.floor((2866000 - N) / 50) + v)), t = q[Math.floor(y / 465) * 4 + Math.floor(x / 560)]; return [t.data, ((y % 465) * 560 + x % 560) * 4];
});
// the photograph for the page's straight-down view: the same aerial survey, over exactly the detailed grid, in its own colors
if (have) { const W = REAL.core.w, H = REAL.core.h, px = Buffer.alloc(W * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = q[Math.floor(y / 465) * 4 + Math.floor(x / 560)], o = ((y % 465) * 560 + x % 560) * 4; const none = t.data[o] + t.data[o + 1] + t.data[o + 2] === 0, k = (y * W + x) * 3; px[k] = none ? 92 : t.data[o]; px[k + 1] = none ? 128 : t.data[o + 1]; px[k + 2] = none ? 140 : t.data[o + 2]; }   // offshore, where the survey has no image, a flat color: the photo's caption says so
  const ppm = `/tmp/wayside-everglades-${process.pid}.ppm`; writeFileSync(ppm, Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), px])); execFileSync('cwebp', ['-quiet', '-q', '80', '-resize', '1920', '1571', ppm, '-o', 'public/photos/everglades-from-above.webp']); execFileSync('rm', [ppm]); }
const size = pack('everglades', [['core', CORE, core], ['far', FAR, far], ['natural', SOFT, natural], ['sheet', SOFT, sheet]], { origin: ORIGIN, base: -2600 });

console.log('bin', (size / 1e6).toFixed(2), 'MB');
for (const [k, p] of Object.entries(PLACES())) { const [e, n] = utm(...p, 17), g = e > 454000 && e < 566000 && n > 2773000 && n < 2866000 ? near : wide; const v = []; for (let y = -500; y <= 500; y += 50) for (let x = -500; x <= 500; x += 50) v.push(g.heightAt(e + x, n + y)); v.sort((a, b) => a - b); console.log(k.padEnd(22), [e, n].map(Math.round).join(','), 'middle height within 500 m', (v[v.length >> 1] * 3.28084).toFixed(1), 'ft; from', (v[0] * 3.28084).toFixed(1), 'to', (v.at(-1) * 3.28084).toFixed(1)); }
/** Places the page names, as latitude and longitude, to read their heights off the land. */
function PLACES() { return { 'Shark Valley tower': [25.6565, -80.7660], 'Pa-hay-okee': [25.4410, -80.7835], 'Royal Palm': [25.3825, -80.6095], 'Long Pine Key': [25.4000, -80.6570], 'Flamingo': [25.1415, -80.9250], 'Lake Okeechobee': [26.95, -80.80], 'Miami': [25.775, -80.21] }; }
