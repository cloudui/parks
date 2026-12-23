// Biscayne's land and sea floor: the park in detail, from the mainland shore across the bay and the keys to the edge of deep water, and the coast around it from Miami to Key Largo.
//   node scripts/terrain/biscayne.mjs            (needs data/raw/biscayne/, see docs/engine.md for how to fetch it again)
// Writes public/terrain/biscayne.bin and two images of where plants grow.
//
// Measured: the ground and the sea floor, every 20 m in the park and every 100 m around, from NOAA's combined land and sea-floor elevation.
// Changed for the drawing: every height is stretched (`stretch` in src/parks/biscayne/history.js), because this country is nearly flat, and ground more than
// 8 feet above the sea is pressed down toward that height (the tallest thing beside the park is a landfill), and dry land is smoothed over 100 m.
import { readTiff } from '../lib/tiff.mjs';
import { utm } from '../lib/geo.mjs';
import { heights, fill, writeCover, pack } from '../lib/terrain.mjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { stretch, ORIGIN } from '../../src/parks/biscayne/history.js';

const RAW = 'data/raw/biscayne/';   // UTM zone 17
const near = heights(`${RAW}topobathy-core-20m.tif`, { e: 558000, n: 2842000, cell: 20 }), wide = heights(`${RAW}topobathy-wide-100m.tif`, { e: 530000, n: 2880000, cell: 100 });
const CORE = { e: 558000, n: 2842000, w: 2000, h: 2300, cell: 20 }, FAR = { e: 530000, n: 2880000, w: 1200, h: 1300, cell: 100 }, SOFT = { e: 530000, n: 2880000, w: 4, h: 4, cell: 30000 };
const press = (z) => z > 2.5 ? 2.5 + (z - 2.5) * 0.2 : z, drawn = (z) => stretch(press(z));
// dry land is smoothed over 100 m: the survey's small bumps (roofs, treetops, spoil banks) turn into crags when stretched
const calm = (g, e, n, r) => { const z = g.heightAt(e, n); if (z < -.6) return z; let s = 0, k = 0; for (let y = -r; y <= r; y += r / 2) for (let x = -r; x <= r; x += r / 2) { s += Math.max(-.6, g.heightAt(e + x, n + y)); k++; } return Math.min(z + 1, s / k); };
const core = fill(CORE, (e, n) => drawn(calm(near, e, n, 50))), far = fill(FAR, (e, n) => drawn(calm(wide, e, n, 200))), none = fill(SOFT, () => 0);

const pieces = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([j, i]) => `${RAW}naip-core-${j}-${i}.tif`), have = pieces.every((p) => existsSync(p)), q = have ? pieces.map((p) => readTiff(p)) : null, green = [new Uint8Array([70, 95, 60, 150]), 0];
if (!have) console.log('no aerial image yet: the land is drawn evenly green');
writeCover('biscayne', CORE, FAR, (e, n, u, v) => {
  if (!have || e < CORE.e || e >= CORE.e + 40000 || n > CORE.n || n <= CORE.n - 46000) return green;
  const x = Math.min(1999, Math.max(0, Math.floor((e - CORE.e) / 20) + u)), y = Math.min(2299, Math.max(0, Math.floor((CORE.n - n) / 20) + v)), t = q[(y >= 1150 ? 2 : 0) + (x >= 1000 ? 1 : 0)]; return [t.data, ((y % 1150) * 1000 + x % 1000) * 4];
});
// The page's opening photograph: a piece of the detailed box cut from a Landsat picture of the whole coast (NASA, on Wikimedia Commons; docs/engine.md says where from).
// FIT says where the picture lies on the ground: its middle in UTM, meters to a pixel each way, and a small turn. It was found by matching the islands' shores
// in the picture to the shores in the elevation data, and it traces them to within a pixel or two.
// SHOT is the ground the photograph covers: the detailed box's full width and its middle 36 km, which fits a screen better than all 46. The first view in content.js looks straight down at its middle.
{ const SHOT = { e: CORE.e, n: 2839000, w: 40000, h: 36000 }, src = `${RAW}landsat/biscayne-from-space-5000.jpg`, FIT = { ce: 579054.4, cn: 2825494.9, sx: 14.772, sy: 15.2154, a: -0.6154 };
  if (!existsSync(src)) console.log('no Landsat picture: public/photos/biscayne-from-space.webp is left as it is');
  else { const tmp = `/tmp/wayside-biscayne-${process.pid}`; execFileSync('sips', ['-s', 'format', 'bmp', src, '--out', `${tmp}.bmp`], { stdio: 'ignore' });
    const b = readFileSync(`${tmp}.bmp`), off = b.readUInt32LE(10), PW = b.readInt32LE(18), hs = b.readInt32LE(22), PH = Math.abs(hs), bpp = b.readUInt16LE(28) / 8, row = Math.ceil(PW * bpp / 4) * 4, c = Math.cos(FIT.a * Math.PI / 180), q = Math.sin(FIT.a * Math.PI / 180);
    const at = (x, y, k) => b[off + (hs > 0 ? PH - 1 - y : y) * row + x * bpp + 2 - k], W = 1920, H = Math.round(W * SHOT.h / SHOT.w), m = SHOT.w / W, px = Buffer.alloc(W * H * 3);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const de = CORE.e + (i + .5) * m - FIT.ce, dn = SHOT.n - (j + .5) * m - FIT.cn, x = (de * c + dn * q) / FIT.sx + PW / 2 - .5, y = (de * q - dn * c) / FIT.sy + PH / 2 - .5, x0 = Math.min(PW - 2, Math.max(0, Math.floor(x))), y0 = Math.min(PH - 2, Math.max(0, Math.floor(y))), fx = Math.min(1, Math.max(0, x - x0)), fy = Math.min(1, Math.max(0, y - y0));
      for (let k = 0; k < 3; k++) px[(j * W + i) * 3 + k] = Math.round((at(x0, y0, k) * (1 - fx) + at(x0 + 1, y0, k) * fx) * (1 - fy) + (at(x0, y0 + 1, k) * (1 - fx) + at(x0 + 1, y0 + 1, k) * fx) * fy); }
    writeFileSync(`${tmp}.ppm`, Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), px])); execFileSync('cwebp', ['-quiet', '-q', '82', `${tmp}.ppm`, '-o', 'public/photos/biscayne-from-space.webp']); execFileSync('rm', [`${tmp}.ppm`, `${tmp}.bmp`]); console.log('photo', W, H); } }

const size = pack('biscayne', [['core', CORE, core], ['far', FAR, far], ['none', SOFT, none]], { origin: ORIGIN, base: -3200 });

let dry = 0, shallow = 0; for (let k = 0; k < core.length; k++) { const z = near.heightAt(CORE.e + (k % CORE.w + .5) * 20, CORE.n - (Math.floor(k / CORE.w) + .5) * 20); if (z > 0) dry++; else if (z > -3) shallow++; }
console.log('bin', (size / 1e6).toFixed(2), 'MB; of the detailed box,', (dry / core.length * 100).toFixed(0), '% is above the sea and', (shallow / core.length * 100).toFixed(0), '% is under less than 10 ft of water');
for (const [k, p] of Object.entries(PLACES())) { const [e, n] = utm(...p, 17); let hi = -1e9, lo = 1e9; for (let y = -300; y <= 300; y += 20) for (let x = -300; x <= 300; x += 20) { const h = near.heightAt(e + x, n + y); hi = Math.max(hi, h); lo = Math.min(lo, h); } console.log(k.padEnd(20), [e, n].map(Math.round).join(','), 'there', (near.heightAt(e, n) * 3.28084).toFixed(1), 'ft; within 300 m from', (lo * 3.28084).toFixed(1), 'to', (hi * 3.28084).toFixed(1), 'ft'); }
// a line due east from Convoy Point, for the cross-section on the page: the height of the ground or sea floor in meters, every 250 m for 30 km
{ const [e0, n0] = utm(25.4640, -80.3345, 17), row = []; for (let d = -1000; d <= 30000; d += 250) row.push(+near.heightAt(e0 + d, n0).toFixed(1));
  writeFileSync('src/parks/biscayne/profile.js', `// Written by scripts/terrain/biscayne.mjs: do not edit. The ground and sea floor due east of Convoy Point, from 1 km inland, every 250 m, in meters above the sea.\nexport const FROM = -1000, STEP = 250, PROFILE = ${JSON.stringify(row)};\n`);
  console.log('east of Convoy Point, km:ft  ', row.filter((_, i) => i % 4 === 0).map((v, i) => `${i - 1}:${(v * 3.28084).toFixed(0)}`).join(' ')); }
/** Places the page names, as latitude and longitude, to read their heights off the land. */
function PLACES() { return { 'Convoy Point': [25.4640, -80.3345], 'Elliott Key': [25.4530, -80.1960], 'Boca Chita Key': [25.5245, -80.1745], 'Adams Key': [25.3975, -80.2330], 'Fowey Rocks': [25.5905, -80.0968], 'Mid bay': [25.47, -80.27] }; }
