// Bryce Canyon's land: the Bryce Amphitheater in fine detail, and the country around it from the Paunsaugunt Plateau to the Table Cliffs.
//   node scripts/terrain/bryce-canyon.mjs            (needs data/raw/bryce-canyon/, see docs/engine.md for how to fetch it again)
// Writes public/terrain/bryce-canyon.bin and two images of where trees grow.
//
// Measured: today's ground, every 2.5 m in the amphitheater (from laser surveys; single hoodoos are still too thin for it), and where trees grow.
// Drawn: where the rim stood earlier. `slide` says how far each spot's ground is carried back east when the page puts the missing rock back:
// nothing behind the rim, all the way in the amphitheater, fading out toward the valley and toward the north and south ends.
import { readTiff } from '../lib/tiff.mjs';
import { utm, FT } from '../lib/geo.mjs';
import { heights, fill, writeCover, pack } from '../lib/terrain.mjs';

const RAW = 'data/raw/bryce-canyon/', ORIGIN = { e: 398250, n: 4165000 };   // UTM zone 12
const near = heights(`${RAW}dem-core-2.5m.tif`, { e: 395500, n: 4168500, cell: 2.5 }), wide = heights(`${RAW}dem-wide-20m.tif`, { e: 384000, n: 4184000, cell: 20 });
const CORE = { e: 395500, n: 4168500, w: 2200, h: 2800, cell: 2.5 }, FAR = { e: 384000, n: 4184000, w: 880, h: 760, cell: 50 }, SOFT = { e: 384000, n: 4184000, w: 440, h: 380, cell: 100 };

const core = fill(CORE, (e, n) => near.heightAt(e, n)), far = fill(FAR, (e, n) => wide.boxHeight(e, n, 20));

// ---- the rim: going east along each line, the first place where the ground falls more than 30 m in the next 80 ----
const E0 = CORE.e, E1 = CORE.e + CORE.w * CORE.cell, N1 = CORE.n, N0 = CORE.n - CORE.h * CORE.cell, rows = [];
for (let n = N0 + 5; n < N1; n += 10) { let rim = NaN; for (let e = E0 + 300; e < E1 - 100; e += 10) if (near.heightAt(e, n) - near.heightAt(e + 80, n) > 30) { rim = e; break; } rows.push(rim); }
for (let i = 0; i < rows.length; i++) if (!(rows[i] > 0)) rows[i] = rows.slice(i).find((v) => v > 0) ?? rows.slice(0, i).reverse().find((v) => v > 0);
const median = (v) => v.sort((a, b) => a - b)[v.length >> 1], smooth = (a, r, f) => a.map((_, i) => f(a.slice(Math.max(0, i - r), i + r + 1))), mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const edge = smooth(smooth(rows, 30, median), 40, mean), rimAt = (n) => edge[Math.min(edge.length - 1, Math.max(0, Math.round((n - N0 - 5) / 10)))];

/** How far back east the rim is drawn at most, and the strip of plateau behind today's rim that is stretched to cover the gap, in meters. */
export const BACK = 700, BEHIND = 500;
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, ramp = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const slide = fill(SOFT, (e, n) => { if (e < E0 || e > E1 || n < N0 || n > N1) return 500; const r = rimAt(n); return 500 + 1000 * ramp(r - BEHIND, r + BACK, e) * step(E1 - 100, E1 - 1300, e) * step(N0 + 100, N0 + 900, n) * step(N1 - 100, N1 - 900, n); });

const fine = readTiff(`${RAW}naip-core-2.5m.tif`), q = ['nw', 'ne', 'sw', 'se'].map((c) => readTiff(`${RAW}naip-${c}.tif`));   // the amphitheater at 2.5 m, and the box of FAR in four tiles of 2750 by 2375 at 8 m
writeCover('bryce-canyon', CORE, FAR, (e, n, u, v) => {
  if (e > E0 && e < E1 && n > N0 && n < N1) { const x = Math.min(fine.w - 1, Math.max(0, Math.floor((e - E0) / 2.5) + u)), y = Math.min(fine.h - 1, Math.max(0, Math.floor((N1 - n) / 2.5) + v)); return [fine.data, (y * fine.w + x) * 4]; }
  const x = Math.min(5499, Math.max(0, Math.floor((e - FAR.e) / 8) + u)), y = Math.min(4749, Math.max(0, Math.floor((FAR.n - n) / 8) + v)), t = q[(y >= 2375 ? 2 : 0) + (x >= 2750 ? 1 : 0)]; return [t.data, ((y % 2375) * 2750 + x % 2750) * 4];
});
const size = pack('bryce-canyon', [['core', CORE, core], ['far', FAR, far], ['slide', SOFT, slide]], { origin: ORIGIN });

let hi = 0, lo = 1e9; for (const v of far) { hi = Math.max(hi, v); lo = Math.min(lo, v); }
console.log('bin', (size / 1e6).toFixed(2), 'MB; land from', (lo * FT).toFixed(0), 'to', (hi * FT).toFixed(0), 'ft; rim from', Math.round(Math.min(...edge)), 'to', Math.round(Math.max(...edge)), 'east');
const top = (e, n, r = 60) => { const fineHere = e > E0 + r && e < E1 - r && n > N0 + r && n < N1 - r, d = fineHere ? 2.5 : 10; let m = -1, at = [e, n]; for (let y = -r; y <= r; y += d) for (let x = -r; x <= r; x += d) { const h = (fineHere ? near : wide).heightAt(e + x, n + y); if (h > m) { m = h; at = [e + x, n + y]; } } return [m, at, (fineHere ? near : wide).heightAt(e, n)]; };
for (const [k, p] of Object.entries(PLACES())) { const [e, n] = utm(...p, 12), [m, at, here] = top(e, n); console.log(k.padEnd(20), [e, n].map(Math.round).join(','), 'there', (here * FT).toFixed(0), 'ft; highest within 60 m', (m * FT).toFixed(0), 'ft at', at.map(Math.round).join(','), 'rim', Math.round(rimAt(n))); }
/** Places the page names, as latitude and longitude, to read their heights off the land. */
function PLACES() { return { 'Sunset Point': [37.62221, -112.16604], 'Sunrise Point': [37.62860, -112.16326], 'Inspiration Point': [37.61332, -112.16882], 'Bryce Point': [37.60527, -112.15743], 'Thors Hammer': [37.62138, -112.16382], 'Silent City': [37.61999, -112.16854], 'Wall Street': [37.61832, -112.16437], 'Boat Mesa': [37.64199, -112.14558], 'Sinking Ship': [37.64021, -112.11668], 'Bristlecone Point': [37.62439, -112.13359], Tropic: [37.62527, -112.08215], 'Powell Point': [37.68711, -111.90150], 'Natural Bridge': [37.53166, -112.25993], 'Rainbow Point': [37.47666, -112.24076] }; }
