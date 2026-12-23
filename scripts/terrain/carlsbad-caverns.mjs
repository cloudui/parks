// Carlsbad Caverns' land: the front of the Guadalupe Mountains through the park, and the country around it from Guadalupe Peak to the Pecos River.
//   node scripts/terrain/carlsbad-caverns.mjs            (needs data/raw/carlsbad-caverns/, see docs/engine.md for how to fetch it again)
// Writes public/terrain/carlsbad-caverns.bin and two images of where plants grow.
//
// Measured: today's ground, every 10 m in the park and every 100 m around.
// Drawn: `sea`, the level of the sea the reef grew in. The reef grew up to the sea's surface, so the top of the mountain front marks about where that surface was.
// The whole block has since been lifted and tilted down to the northeast, so the old sea level is drawn tilted with it: along the front it is the height of the
// top of the front abreast of each spot, smoothed over 10 km, and straight out from the front it is level.
import { readTiff } from '../lib/tiff.mjs';
import { utm, FT } from '../lib/geo.mjs';
import { heights, fill, writeCover, pack } from '../lib/terrain.mjs';
import { existsSync, writeFileSync } from 'node:fs';

const RAW = 'data/raw/carlsbad-caverns/', ORIGIN = { e: 548000, n: 3559000 };   // UTM zone 13
const near = heights(`${RAW}dem-core-10m.tif`, { e: 535000, n: 3568000, cell: 10 }), wide = heights(`${RAW}dem-wide-50m.tif`, { e: 495000, n: 3608000, cell: 50 });
const CORE = { e: 535000, n: 3568000, w: 2600, h: 1800, cell: 10 }, FAR = { e: 495000, n: 3608000, w: 1000, h: 950, cell: 100 }, SOFT = { e: 495000, n: 3608000, w: 500, h: 475, cell: 200 };

const core = fill(CORE, (e, n) => near.heightAt(e, n)), far = fill(FAR, (e, n) => (wide.heightAt(e - 25, n - 25) + wide.heightAt(e + 25, n - 25) + wide.heightAt(e - 25, n + 25) + wide.heightAt(e + 25, n + 25)) / 4);

// ---- the old sea level: the highest ground abreast of each spot along the mountain front, which runs northeast at about 51 degrees ----
export const STRIKE = 51 * Math.PI / 180;
const along = (e, n) => (e - ORIGIN.e) * Math.sin(STRIKE) + (n - ORIGIN.n) * Math.cos(STRIKE), out = (e, n) => (e - ORIGIN.e) * Math.cos(STRIKE) - (n - ORIGIN.n) * Math.sin(STRIKE);   // out: meters southeast, toward the old sea
const BIN = 500, STEP = 200, lines = new Map();
for (let j = 0; j < FAR.h; j++) for (let i = 0; i < FAR.w; i++) { const e = FAR.e + (i + .5) * 100, n = FAR.n - (j + .5) * 100, b = Math.round(along(e, n) / BIN), v = Math.round(out(e, n) / STEP), line = lines.get(b) ?? lines.set(b, new Map()).get(b), h = far[j * FAR.w + i], c = line.get(v) ?? line.set(v, [0, 0, 0]).get(v); c[0] += h; c[1]++; c[2] = Math.max(c[2], h); }
// walking in from the old sea, the front is where the ground first stands 200 m over the lowest ground passed; its top is the highest ground in the next 3 km
const bins = [...lines.keys()].sort((a, b) => a - b), b0 = bins[0], raw = bins.map((b) => { const line = lines.get(b), vs = [...line.keys()].sort((a, c) => c - a); let low = 1e9; for (let k = 0; k < vs.length; k++) { const [sum, cnt] = line.get(vs[k]), h = sum / cnt; low = Math.min(low, h); if (k > 20 && h > low + 200) { let top = 0; for (const v of vs.slice(k, k + 3000 / STEP)) top = Math.max(top, line.get(v)[2]); return top; } } return NaN; });
// where there is no front (northeast of the park the reef is under the ground), carry the slope on
const known = raw.map((v, i) => [i, v]).filter(([, v]) => v > 0), fitN = known.slice(-60), mx = fitN.reduce((s, [i]) => s + i, 0) / fitN.length, my = fitN.reduce((s, [, v]) => s + v, 0) / fitN.length, slope = fitN.reduce((s, [i, v]) => s + (i - mx) * (v - my), 0) / fitN.reduce((s, [i]) => s + (i - mx) ** 2, 0);
const first = known[0][0], last = known.at(-1)[0], filled = raw.map((v, i) => v > 0 ? v : i > last ? raw[last] + slope * (i - last) : i < first ? raw[first] : NaN); for (let i = 0; i < filled.length; i++) if (!(filled[i] > 0)) { let a = i; while (!(filled[a] > 0)) a--; let c = i; while (!(filled[c] > 0)) c++; filled[i] = filled[a] + (filled[c] - filled[a]) * (i - a) / (c - a); }
const median = (v) => [...v].sort((a, c) => a - c)[v.length >> 1], mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, smooth = filled.map((_, i) => median(filled.slice(Math.max(0, i - 6), i + 7))).map((_, i, a) => mean(a.slice(Math.max(0, i - 10), i + 11)));
const seaAt = (e, n) => { const x = Math.min(smooth.length - 1.001, Math.max(0, along(e, n) / BIN - b0)), i = Math.floor(x); return smooth[i] + (smooth[i + 1] - smooth[i]) * (x - i); };
const sea = fill(SOFT, (e, n) => seaAt(e, n));

const pieces = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([j, i]) => `${RAW}naip-core-${j}-${i}.tif`), have = pieces.every((p) => existsSync(p)), q = have ? pieces.map((p) => readTiff(p)) : null, bare = [new Uint8Array([150, 138, 118, 150]), 0];
if (!have) console.log('no aerial image yet: the cover is drawn as bare desert');
writeCover('carlsbad-caverns', CORE, FAR, (e, n, u, v) => {
  if (!have || e < CORE.e || e >= CORE.e + 26000 || n > CORE.n || n <= CORE.n - 18000) return bare;
  const x = Math.min(2599, Math.max(0, Math.floor((e - CORE.e) / 10) + u)), y = Math.min(1799, Math.max(0, Math.floor((CORE.n - n) / 10) + v)), t = q[(y >= 900 ? 2 : 0) + (x >= 1300 ? 1 : 0)]; return [t.data, ((y % 900) * 1300 + x % 1300) * 4];
});
const size = pack('carlsbad-caverns', [['core', CORE, core], ['far', FAR, far], ['sea', SOFT, sea]], { origin: ORIGIN });

let hi = -1e9, lo = 1e9; for (const v of far) { hi = Math.max(hi, v); lo = Math.min(lo, v); }
console.log('bin', (size / 1e6).toFixed(2), 'MB; land from', (lo * FT).toFixed(0), 'to', (hi * FT).toFixed(0), 'ft');
const inCore = (e, n) => e > CORE.e + 100 && e < CORE.e + 25900 && n < CORE.n - 100 && n > CORE.n - 17900;
for (const [k, p] of Object.entries(PLACES())) { const [e, n] = utm(...p, 13), g = inCore(e, n) ? near : wide; console.log(k.padEnd(22), [e, n].map(Math.round).join(','), inCore(e, n) ? 'park' : 'around', 'ground', (g.heightAt(e, n) * FT).toFixed(0), 'ft; old sea level drawn at', (seaAt(e, n) * FT).toFixed(0), 'ft'); }
// a slice through the mountain front at the cave's Natural Entrance, at right angles to the front, for the cross-section on the page: the ground's height in meters every 50 m, from 4 km behind the entrance to 6 km out on the plain
{ const [e0, n0] = utm(32.177081, -104.441031, 13), row = []; for (let d = -4000; d <= 6000; d += 50) { const e = e0 + d * Math.cos(STRIKE), n = n0 - d * Math.sin(STRIKE); row.push(+(inCore(e, n) ? near : wide).heightAt(e, n).toFixed(1)); }
  writeFileSync('src/parks/carlsbad-caverns/profile.js', `// Written by scripts/terrain/carlsbad-caverns.mjs: do not edit. The ground along a line through the Natural Entrance, at right angles to the mountain front, from 4 km northwest of it to 6 km southeast, every 50 m, in meters above the sea.\nexport const FROM = -4000, STEP = 50, PROFILE = ${JSON.stringify(row)};\n`);
  console.log('through the entrance, km:ft  ', row.filter((_, i) => i % 10 === 0).map((v, i) => `${(i - 8) / 2}:${(v * FT).toFixed(0)}`).join(' ')); }
/** Places the page names, as latitude and longitude, to read their heights off the land. */
function PLACES() { return { 'Visitor center': [32.175428, -104.444205], 'Natural Entrance': [32.177081, -104.441031], 'Whites City': [32.1765, -104.3760], 'Guadalupe Peak': [31.8913, -104.8607], 'Carlsbad': [32.4207, -104.2288], 'Slaughter Canyon Cave': [32.1100, -104.5640] }; }
