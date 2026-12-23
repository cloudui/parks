// Shenandoah's land: the Blue Ridge around Hawksbill and Old Rag, the Page Valley and Massanutten Mountain to the west, the Piedmont to the east.
//   node scripts/terrain/shenandoah.mjs            (needs data/raw/shenandoah/, see docs/engine.md for how to fetch it again)
// Writes public/terrain/shenandoah.bin and two images of where trees grow.
//
// Measured: today's ground and where trees grow.
// Drawn: the mountain range that stood here after the continents met. Nobody knows its shape or its height: only that it ran from southwest to
// northeast, as the folds in the rock still do. It is a texture with that grain, and the page says so.
import { readTiff } from '../lib/tiff.mjs';
import { utm, FT } from '../lib/geo.mjs';
import { heights, fill, blur, writeCover, pack } from '../lib/terrain.mjs';

const RAW = 'data/raw/shenandoah/', ORIGIN = { e: 728000, n: 4273000 }, BASE = 0;   // UTM zone 17. The valley floor is under 500 m, so heights are packed from the sea up
const near = heights(`${RAW}dem-core-10m.tif`, { e: 720000, n: 4282000, cell: 10 }), wide = heights(`${RAW}dem-wide-20m.tif`, { e: 696000, n: 4294000, cell: 20 });
const CORE = { e: 720000, n: 4282000, w: 1600, h: 1800, cell: 10 }, FAR = { e: 696000, n: 4294000, w: 960, h: 880, cell: 50 }, SOFT = { e: 696000, n: 4294000, w: 480, h: 440, cell: 100 };

const core = fill(CORE, (e, n) => near.heightAt(e, n)), far = fill(FAR, (e, n) => wide.boxHeight(e, n, 20));

/** The drawn range. FOOT is the level its valleys reach down to and TOP its highest summits, in meters in the drawing; GRAIN is the compass bearing its ridges run along. */
export const FOOT = 1500, TOP = 4300, GRAIN = 35;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const sharp = (v) => 1 - Math.abs(2 * v - 1), a = GRAIN * Math.PI / 180;
const peaks = blur(fill(SOFT, (e, n) => {
  const x = e - ORIGIN.e, y = n - ORIGIN.n, along = x * Math.sin(a) + y * Math.cos(a), across = x * Math.cos(a) - y * Math.sin(a);
  const big = sharp(noise(along / 21000 + 40, across / 6200 + 7)), mid = sharp(noise(along / 7000 + 3, across / 2600 + 90)), small = sharp(noise(along / 2400 + 60, across / 1100 + 20)), spur = sharp(noise(x / 950 + 5, y / 950 + 50)), gully = sharp(noise(x / 430 + 70, y / 430 + 8));
  // the range falls to lowland before the edge of the map, so that the drawing can run on from there to the horizon as a plain
  const rim = Math.min(e - SOFT.e, SOFT.e + SOFT.w * SOFT.cell - e, SOFT.n - n, n - (SOFT.n - SOFT.h * SOFT.cell)) / 5000, edge = rim >= 1 ? 1 : Math.max(0, rim) ** 2 * (3 - 2 * Math.max(0, rim));
  return FOOT + (TOP - FOOT) * Math.min(1, (big ** 1.5 * .56 + mid * .24 + small * .14 + (spur * .11 + gully * .05) * (.35 + .65 * big)) * 1.06) * edge;
}), SOFT, 1, 1);

const q = ['nw', 'ne', 'sw', 'se'].map((c) => readTiff(`${RAW}naip-${c}.tif`));   // the box of FAR in four tiles of 3000 by 2750, at 8 m: red, green, blue, near infrared
writeCover('shenandoah', CORE, FAR, (e, n, u, v) => { const x = Math.min(5999, Math.max(0, Math.floor((e - FAR.e) / 8) + u)), y = Math.min(5499, Math.max(0, Math.floor((FAR.n - n) / 8) + v)), t = q[(y >= 2750 ? 2 : 0) + (x >= 3000 ? 1 : 0)]; return [t.data, ((y % 2750) * 3000 + x % 3000) * 4]; },
  // These images were flown with the leaves off, so infrared reads bare forest and pasture alike. Forest is the dark ground; fields and meadows are pale or reddish.
  (R, G, B) => Math.max(0, Math.min(1, .22 + .4 * ((126 - (R + G + B) / 3) / 28 - Math.max(0, 128 + (R - B) * 2 - 205) / 40))));
const size = pack('shenandoah', [['core', CORE, core], ['far', FAR, far], ['peaks', SOFT, peaks]], { origin: ORIGIN, base: BASE });

let hi = 0, lo = 1e9; for (const v of far) { hi = Math.max(hi, v); lo = Math.min(lo, v); } let ph = 0; for (const v of peaks) ph = Math.max(ph, v);
console.log('bin', (size / 1e6).toFixed(2), 'MB; land from', (lo * FT).toFixed(0), 'to', (hi * FT).toFixed(0), 'ft; the drawn range reaches', (ph * FT).toFixed(0), 'ft');
const top = (e, n, r = 150) => { let m = -1, at = [e, n]; for (let y = -r; y <= r; y += 10) for (let x = -r; x <= r; x += 10) { const inCore = e + x > CORE.e && e + x < CORE.e + 16000 && n + y < CORE.n && n + y > CORE.n - 18000, h = (inCore ? near : wide).heightAt(e + x, n + y); if (h > m) { m = h; at = [e + x, n + y]; } } return [m, at]; };
for (const [k, p] of Object.entries(PLACES())) { const [e, n] = utm(...p, 17), [m, at] = top(e, n); console.log(k.padEnd(22), [e, n].map(Math.round).join(','), 'highest within 150 m:', (m * FT).toFixed(0), 'ft at', at.map(Math.round).join(',')); }
/** Places the page names, as latitude and longitude from the USGS names database, to read their heights off the land. */
function PLACES() { return { Hawksbill: [38.5553935, -78.3950031], 'Stony Man': [38.5981605, -78.3732784], 'Old Rag': [38.5517157, -78.3160344], 'Marys Rock': [38.6500865, -78.3174806], 'Big Meadows': [38.5179024, -78.4327846], 'Crescent Rock': [38.5612343, -78.3836166], 'Dark Hollow Falls': [38.5190135, -78.4233399], Luray: [38.665397, -78.4594522], 'Massanutten Mountain': [38.6687217, -78.5716763], 'New Market Gap': [38.6428967, -78.6122367] }; }
