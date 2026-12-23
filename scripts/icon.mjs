// Draws the site's icon: a wayside sign at a lake, under a ridge, in ink and flat washes like the park drawings.
// Writes public/favicon.svg (rounded, for browser tabs) and public/apple-touch-icon.png (square: phones round it themselves).
// The ink lines are filled shapes whose width and path wander a little. The wander is seeded, so every run draws the same icon.
// It is no real place. Run from the repo root: node scripts/icon.mjs. The PNG is made by headless Chrome, as in drive.mjs.
import { writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const C = { paper: '#fbfcf8', ink: '#17382c', sun: '#a83c10', far: '#cfdcd6', near: '#a9bdb0', water: '#8db7c4' };   // paper, ink and sun are --page, --green and --press in src/style.css
const INK = 3.3;   // how wide the ridge line is, of 64. Thinner turns gray at tab size

const rng = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const noise = (seed) => { const r = rng(seed), v = Array.from({ length: 64 }, () => r() * 2 - 1); return (t) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return v[i & 63] + (v[(i + 1) & 63] - v[i & 63]) * u; }; };
const d = (pts) => 'M' + pts.map((p) => +p[0].toFixed(1) + ' ' + +p[1].toFixed(1)).join('L');

// a smooth curve through the points (Catmull-Rom), as many short steps
function curve(pts, per = 8) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], o = [];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < per; k++) {
    const t = k / per, [a, b, c, e] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t)));
  }
  o.push(pts[pts.length - 1]); return o;
}
// a brush stroke along a curve: w wide, wandering sideways by wob, pressing harder and softer by press, thinner at its ends by taper
function brush(pts, { w, seed, wob = 0.3, press = 0.22, taper = 0 }) {
  const c = curve(pts), side = noise(seed), weight = noise(seed + 7), L = [], R = [], at = [0];
  for (let i = 1; i < c.length; i++) at.push(at[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const len = at[at.length - 1];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const thin = taper ? 1 - taper * Math.max(0, 1 - Math.min(at[i], len - at[i]) / (w * 1.2)) : 1;
    const off = side(at[i] / 6) * wob, half = (w / 2) * (1 + press * weight(at[i] / 8)) * thin;
    L.push([p[0] + nx * (off + half), p[1] + ny * (off + half)]); R.push([p[0] + nx * (off - half), p[1] + ny * (off - half)]);
  });
  return `<path d="${d([...L, ...R.reverse()])}Z" fill="${C.ink}" stroke="${C.ink}" stroke-width=".7" stroke-linejoin="round"/>`;
}
// a flat wash under a curve, nudged off its line the way a second color is in a print
const wash = (pts, color, [dx, dy]) => { const c = curve(pts).map((p) => [p[0] + dx, p[1] + dy]); return `<path d="${d([...c, [c[c.length - 1][0], 70], [c[0][0], 70]])}Z" fill="${color}"/>`; };
function sun(x, y, r, seed) {
  const n = noise(seed), p = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, rr = r * (1 + 0.05 * n(i / 3.5)); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  return `<path d="${d(p)}Z" fill="${C.sun}"/>`;
}
// the wayside: two legs and a tilted panel, three strokes. (x, y) is where the left leg meets the ground
function sign(x, y, seed) {
  const leg = 8.5, gap = 9.5;
  return brush([[x, y], [x + 0.3, y - leg + 1.3]], { w: 2.3, seed, wob: 0.12, taper: 0.3 })
    + brush([[x + gap, y - 0.4], [x + gap - 0.2, y - leg - 1.4]], { w: 2.3, seed: seed + 1, wob: 0.12, taper: 0.3 })
    + brush([[x - 3.6, y - leg + 2.3], [x + gap / 2, y - leg + 0.1], [x + gap + 3.4, y - leg - 2.5]], { w: 3.8, seed: seed + 2, wob: 0.15, press: 0.15, taper: 0.25 });
}

// everything is on a 64 by 64 square, and runs off its edges
const RIDGE = [[-4, 40], [5, 38], [11, 31], [16, 27], [20, 27.5], [25, 30.5], [29, 28], [33, 18], [37.5, 12], [41.5, 11.5], [46, 18], [51, 26], [57, 31.5], [68, 34]];
const SHORE = [[-4, 37.2], [20, 37.7], [44, 37.2], [68, 37.6]];
const BANK = [[-4, 56], [10, 52.5], [24, 53], [40, 55], [54, 56.5], [68, 58]];
const drawing = sun(14, 14.5, 4.6, 5)
  + wash(RIDGE, C.far, [1.1, 1.3]) + brush(RIDGE, { w: INK, seed: 11, wob: 0.35 })
  + `<path d="M-2 37.6H66V70H-2Z" fill="${C.water}"/>` + brush(SHORE, { w: INK * 0.55, seed: 41, wob: 0.12 })
  + wash(BANK, C.near, [0.8, 1.1]) + brush(BANK, { w: INK * 0.82, seed: 23, wob: 0.25 })
  + sign(15.5, 52.6, 31);
const svg = (corner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${corner ? `<clipPath id="c"><rect width="64" height="64" rx="${corner}"/></clipPath><g clip-path="url(#c)">` : ''}<rect width="64" height="64" fill="${C.paper}"/>${drawing}${corner ? '</g>' : ''}</svg>\n`;

writeFileSync('public/favicon.svg', svg(13));
const tmp = mkdtempSync(join(tmpdir(), 'icon-')), page = join(tmp, 'icon.html');
writeFileSync(page, `<!doctype html><style>html,body{margin:0}svg{display:block;width:180px;height:180px}</style>${svg(0)}`);
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=180,180', `--user-data-dir=${join(tmp, 'profile')}`, `--screenshot=${process.cwd()}/public/apple-touch-icon.png`, 'file://' + page], { stdio: 'ignore' });
console.log('public/favicon.svg', svg(13).length, 'bytes; public/apple-touch-icon.png');
