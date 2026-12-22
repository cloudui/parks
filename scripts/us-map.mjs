// Draws the front page's map: node scripts/us-map.mjs (a few seconds). Reads data/raw/us/ (docs/engine.md says how to fetch it) and writes
// public/us-relief.webp (land shaded from measured heights) and src/front/map.js (state lines, and where each park falls on the picture).
// The lower 48 states, Alaska and Hawaii are three pictures on one sheet, at three scales. Two parks lie far off the sheet and get a named spot.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { deflateSync } from 'node:zlib';
import { readTiff } from './lib/tiff.mjs';
import { PARKS } from '../src/front/content.js';

const root = new URL('../', import.meta.url).pathname, raw = `${root}data/raw/us/`, W = 2400, H = 1640, rad = Math.PI / 180;
// Albers equal-area on the GRS80 ellipsoid (Snyder 1987, pp. 98 to 103), the projection both elevation files are in
const albers = (lat0, lon0, p1, p2) => {
  const a = 6378137, e = 0.0818191910428, q = (s) => (1 - e * e) * (s / (1 - e * e * s * s) - Math.log((1 - e * s) / (1 + e * s)) / (2 * e)), m = (p) => Math.cos(p) / Math.sqrt(1 - (e * Math.sin(p)) ** 2);
  const q1 = q(Math.sin(p1 * rad)), n = (m(p1 * rad) ** 2 - m(p2 * rad) ** 2) / (q(Math.sin(p2 * rad)) - q1), C = m(p1 * rad) ** 2 + n * q1, r = (lat) => a * Math.sqrt(C - n * q(Math.sin(lat * rad))) / n, r0 = r(lat0);
  return ([lon, lat]) => { let d = lon - lon0; if (d > 180) d -= 360; const t = n * d * rad; return [r(lat) * Math.sin(t), r0 - r(lat) * Math.cos(t)]; };
};
// box: the file's edges in its own units. x, y, w: where it goes on the sheet. up: how strongly to shade. has: which states (by code)
const REGIONS = [
  { file: 'lower48', to: albers(23, -96, 29.5, 45.5), box: [-2400000, 240000, 2300000, 3200000], x: 20, y: 0, w: 2360, up: 26, has: (s) => +s < 57 && s !== '02' && s !== '15' },
  { file: 'alaska', to: albers(50, -154, 55, 65), box: [-1000000, 380000, 1500000, 2400000], x: 40, y: 1190, w: 540, up: 14, has: (s) => s === '02' },
  { file: 'hawaii', to: ([lon, lat]) => [lon, lat], box: [-160.6, 18.7, -154.6, 22.5], x: 640, y: 1400, w: 300, tall: 1 / Math.cos(20.6 * rad), up: 7, has: (s) => s === '15' },
];
const SPOTS = { npsa: [1080, 1545], viis: [2215, 1545] };

// ---- outlines: a TopoJSON file, unpacked by hand ----
const topo = JSON.parse(readFileSync(`${raw}states-10m.json`)), { scale: sc, translate: tr } = topo.transform;
const arcs = topo.arcs.map((a) => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * sc[0] + tr[0], (y += dy) * sc[1] + tr[1]]); });
const ring = (ids) => ids.flatMap((i, k) => { const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i]; return k ? a.slice(1) : a; });
const states = topo.objects.states.geometries.map((g) => ({ id: g.id, arcs: g.type === 'Polygon' ? [g.arcs] : g.arcs }));

const px = new Uint8Array(W * H * 4), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const LOW = hex('#d5dcc9'), MID = hex('#e4dcc4'), HIGH = hex('#f6f0e2'), SHADE = hex('#4d5f57'), lines = [];
for (const R of REGIONS) {
  const t = readTiff(`${raw}${R.file}.tif`), tw = t.width ?? t.w, th = t.height ?? t.h, v = t.data ?? t.v, [x0, y0, x1, y1] = R.box, k = R.w / (x1 - x0), ky = k * (R.tall ?? 1);
  R.at = (ll) => { const [x, y] = R.to(ll); return [R.x + (x - x0) * k, R.y + (y1 - y) * ky]; };
  const h = Math.round((y1 - y0) * ky), mine = states.filter((s) => R.has(s.id)), polys = mine.flatMap((s) => s.arcs.flatMap((p) => p.map((r) => ring(r).map(R.at))));
  const get = (i, j) => { const z = v[clamp(Math.floor(j / h * th), 0, th - 1) * tw + clamp(Math.floor(i / R.w * tw), 0, tw - 1)]; return z > -500 && z < 9000 ? z : 0; };
  // average over the cells a pixel covers, so small insets do not turn to noise
  const n = Math.max(1, Math.round(tw / R.w)), Z = new Float32Array(R.w * h); for (let j = 0; j < h; j++) for (let i = 0; i < R.w; i++) { let s = 0; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) s += get(i + a / n, j + b / n); Z[j * R.w + i] = s / n / n; }
  const cell = (R.file === 'hawaii' ? 104000 : 1) / k;
  // coverage of each pixel by land, from 4 scan lines a row, so the coast is smooth
  const cover = new Float32Array(R.w * h);
  for (let j = 0; j < h; j++) for (let q = 0; q < 4; q++) {
    const y = R.y + j + (q + 0.5) / 4, xs = []; for (const p of polys) for (let i = 0, o = p.length - 1; i < p.length; o = i++) { const [ax, ay] = p[o], [bx, by] = p[i]; if ((ay > y) !== (by > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax) - R.x); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.floor(xs[i])); x < Math.min(R.w, xs[i + 1]); x++) cover[j * R.w + x] += (Math.min(x + 1, xs[i + 1]) - Math.max(x, xs[i])) / 4;
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < R.w; i++) {
    const o = j * R.w + i, X = R.x + i, Y = R.y + j; if (cover[o] < 0.02 || X >= W || Y >= H) continue;
    const l = Z[o - (i > 0)], r = Z[o + (i < R.w - 1)], u = Z[o - (j > 0 ? R.w : 0)], d = Z[o + (j < h - 1 ? R.w : 0)], sx = (r - l) / 2 / cell * R.up, sy = (d - u) / 2 / cell * R.up, lit = (sx * 0.5 + sy * 0.62 + 0.75) / Math.hypot(sx, sy, 1); // light from the upper left, the way map readers expect
    const e = clamp(Z[o] / 3000, 0, 1), base = e < 0.35 ? mix(LOW, MID, e / 0.35) : mix(MID, HIGH, (e - 0.35) / 0.65), f = clamp((lit - 0.75) * 1.05, -0.85, 0.6), c = f < 0 ? mix(base, SHADE, -f) : mix(base, [255, 255, 255], f), q = (Y * W + X) * 4;
    if (px[q + 3]) continue; for (let b = 0; b < 3; b++) px[q + b] = c[b]; px[q + 3] = Math.min(255, cover[o] * 255);
  }
  // state lines: an arc used by two states is a border between them; an arc used by one is the coast
  const use = new Map(); for (const s of mine) for (const p of s.arcs) for (const r of p) for (const i of r) use.set(i < 0 ? ~i : i, (use.get(i < 0 ? ~i : i) ?? 0) + 1);
  for (const [i, c] of use) { if (c < 2) continue; let last; const pts = arcs[i].map(R.at).filter((p, j, a) => { if (last && j < a.length - 1 && Math.hypot(p[0] - last[0], p[1] - last[1]) < 2.2) return false; last = p; return true; }); lines.push('M' + pts.map((p) => p.map(Math.round).join(' ')).join('L')); }
}
const region = (p) => REGIONS[p.state === 'Alaska' ? 1 : p.state === 'Hawaii' ? 2 : 0], at = Object.fromEntries(PARKS.map((p) => [p.id, (SPOTS[p.id] ?? region(p).at([p.lon, p.lat])).map((n) => Math.round(n))]));

// ---- a PNG by hand, then WebP ----
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(data.length); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W); ihdr.writeUInt32BE(H, 4); ihdr.set([8, 6, 0, 0, 0], 8);
const rows = Buffer.alloc((W * 4 + 1) * H); for (let j = 0; j < H; j++) rows.set(px.subarray(j * W * 4, (j + 1) * W * 4), j * (W * 4 + 1) + 1);
const tmp = `${raw}relief.png`; writeFileSync(tmp, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(rows, { level: 3 })), chunk('IEND', Buffer.alloc(0))]));
execFileSync('cwebp', ['-quiet', '-q', '82', '-alpha_q', '90', '-m', '6', tmp, '-o', `${root}public/us-relief.webp`]); rmSync(tmp);
writeFileSync(`${root}src/front/map.js`, `// Written by scripts/us-map.mjs. Do not edit by hand.\nexport const SIZE = [${W}, ${H}];\nexport const AT = ${JSON.stringify(at)};\nexport const LINES = '${lines.join('')}';\n`);
console.log('parks off the sheet:', Object.entries(at).filter(([, [x, y]]) => !(x > 0 && y > 0 && x < W && y < H)).map(([i]) => i).join(' ') || 'none', '| lines', (lines.join('').length / 1024).toFixed(0), 'KB');
