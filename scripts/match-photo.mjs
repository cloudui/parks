// Finds where a photograph was pointing by matching its skyline to the skyline of the measured land.
//   node scripts/match-photo.mjs <park> <photo.jpg> <lat> <lon> <eye height above ground, m> <rough heading, degrees> [rough horizontal view, degrees] [pale, if the sky fades to white at the horizon]
// Prints the camera (heading, pitch, roll, vertical field of view) for the page's viewpoint, and how far off the skyline is, in pixels.
// It needs a photo with open sky behind the ridges. Trees on the skyline are not in the elevation data; the fit ignores the worst points.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { readTiff } from './lib/tiff.mjs';
import { utm } from './lib/geo.mjs';

/** Each park's raw elevation: the file, its north-west corner, and its UTM zone. */
const DEMS = { yosemite: ['data/raw/dem-wide-10m.tif', 258000, 4192000, 11], 'crater-lake': ['data/raw/crater-lake/dem-10m.tif', 557000, 4771000, 10] };
const [, , park, photo, lat, lon, up = '3', head0, view0 = '65', pale] = process.argv;
const bmp = `/tmp/wayside-match-${process.pid}.bmp`;
execFileSync('sips', ['-Z', '1280', '-s', 'format', 'bmp', photo, '--out', bmp], { stdio: 'ignore' });
const b = readFileSync(bmp); execFileSync('rm', [bmp]);
const off = b.readUInt32LE(10), W = b.readInt32LE(18), Hs = b.readInt32LE(22), H = Math.abs(Hs), bpp = b.readUInt16LE(28) / 8, row = Math.ceil(W * bpp / 4) * 4;
const px = (x, y) => { const o = off + (Hs > 0 ? H - 1 - y : y) * row + x * bpp; return [b[o + 2], b[o + 1], b[o]]; };
// the skyline: from the top down, the first place that stops being smooth sky (and, under a clear sky, blue)
let blueTop = 0; for (let x = 0; x < W; x++) { const c = px(x, 2); blueTop += (c[2] - c[0]) / W; }
const sky = []; for (let x = 4; x < W - 4; x += 4) { let prev = px(x, 2), y = 3; for (; y < H; y++) { const c = px(x, y); const blue = c[2] - c[0]; if ((!pale && blueTop > 45 && blue < 25) || Math.abs(c[0] - prev[0]) + Math.abs(c[1] - prev[1]) + Math.abs(c[2] - prev[2]) > 42) break; prev = prev.map((v, i) => v * .8 + c[i] * .2); } sky.push([x, y]); }

const d = readTiff(DEMS[park][0]), at = (e, n) => { const x = (e - DEMS[park][1]) / 10 - .5, y = (DEMS[park][2] - n) / 10 - .5, i = x | 0, j = y | 0; if (x < 0 || y < 0 || i >= d.w - 1 || j >= d.h - 1) return -1e4; const u = x - i, v = y - j, k = j * d.w + i; return (d.data[k] * (1 - u) + d.data[k + 1] * u) * (1 - v) + (d.data[k + d.w] * (1 - u) + d.data[k + d.w + 1] * u) * v; };
const [E, N] = utm(+lat, +lon, DEMS[park][3]), eye = at(E, N) + +up, STEP = 0.04, R = 6371000 / 0.87;   // the curve of the Earth, less what air bends back
const ridge = new Map();
const ridgeAt = (az) => { const k = Math.round(az / STEP); if (!ridge.has(k)) { const a = k * STEP * Math.PI / 180; let m = -1; for (let r = 60; r < 34000; r += Math.max(5, r / 400)) { const h = at(E + Math.sin(a) * r, N + Math.cos(a) * r); if (h < 0) break; m = Math.max(m, (h - eye - r * r / 2 / R) / r); } ridge.set(k, m); } return ridge.get(k); };
/** Where the land's skyline falls in the picture at column x. */
function errors([yaw, pitch, roll, hfov]) {
  const f = W / 2 / Math.tan(hfov * Math.PI / 360), D = Math.PI / 180, cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  return sky.map(([x, y]) => { const X = x - W / 2, Y = H / 2 - y, a = X * cr + Y * sr, c = Y * cr - X * sr; const fw = f * cp - c * sp, v = f * sp + c * cp; const az = yaw + Math.atan2(a, fw) / D, tanEl = v / Math.hypot(a, fw); return (tanEl - ridgeAt(az)) * f; });
}
const score = (p) => { const e = errors(p).map(Math.abs).sort((a, b) => a - b), n = Math.floor(e.length * .8); let s = 0; for (let i = 0; i < n; i++) s += Math.min(e[i], 60); return s / n; };
// Start from every heading and a few lenses, with the tilt that puts the two skylines at the same height; then refine the best few.
const starts = [], middle = (p) => errors(p).sort((a, b) => a - b)[sky.length >> 1];
for (let yaw = +head0 - 12; yaw <= +head0 + 12; yaw += 1) for (const hf of [-6, -3, 0, 3, 6]) { const h = +view0 + hf, f = W / 2 / Math.tan(h * Math.PI / 360), p = [yaw, 0, 0, h]; for (let i = 0; i < 4; i++) p[1] -= Math.atan(middle(p) / f) * 180 / Math.PI; starts.push({ p, s: score(p) }); }
starts.sort((a, b) => a.s - b.s);
const refine = (best) => { let st = [.6, .6, .5, 1]; for (let i = 0; i < 300 && Math.max(...st) > .002; i++) { let moved = false; for (let k = 0; k < 4; k++) for (const g of [-1, 1]) { const p = best.p.slice(); p[k] += g * st[k]; if (k === 3) p[1] -= Math.atan(middle(p) / (W / 2 / Math.tan(p[3] * Math.PI / 360))) * 180 / Math.PI; const s = score(p); if (s < best.s) { best = { p, s }; moved = true; } } if (!moved) st = st.map((v) => v * .6); } return best; };
const best = starts.slice(0, 6).map(refine).sort((a, b) => a.s - b.s)[0];
const [yaw, pitch, roll, hfov] = best.p, vfov = 2 * Math.atan(Math.tan(hfov * Math.PI / 360) * H / W) * 180 / Math.PI, e = errors(best.p).map(Math.abs).sort((a, b) => a - b);
console.log(JSON.stringify({ size: [W, H], eyeMeters: +eye.toFixed(1), utm: [E, N].map(Math.round), yaw: +yaw.toFixed(2), pitch: +pitch.toFixed(2), roll: +roll.toFixed(2), hfov: +hfov.toFixed(2), vfov: +vfov.toFixed(2), skylinePixelsOff: { median: +e[e.length >> 1].toFixed(1), p80: +e[Math.floor(e.length * .8)].toFixed(1) } }));
