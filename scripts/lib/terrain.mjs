// What turning raw elevation and aerial imagery into a park's small files has in common, whatever the park.
// Each park's own history (what stood there before, and where that comes from) is in scripts/terrain/<park>.mjs.
import { gzipSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { readTiff } from './tiff.mjs';

export const OUT = 'public/terrain/';
mkdirSync(OUT, { recursive: true });

// A grid: west edge e, north edge n, w by h cells of `cell` meters; values sit at cell centers.
export const fill = (g, f) => { const a = new Float32Array(g.w * g.h); for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) a[j * g.w + i] = f(g.e + (i + 0.5) * g.cell, g.n - (j + 0.5) * g.cell, i, j); return a; };

/** Heights from a TIFF whose north-west corner is at `box`. boxHeight averages over a square, for the coarser grids, so peaks do not alias. */
export function heights(path, box) {
  const wide = readTiff(path);
  function heightAt(e, n) {
    const x = Math.min(wide.w - 1.001, Math.max(0, (e - box.e) / box.cell - 0.5)), y = Math.min(wide.h - 1.001, Math.max(0, (box.n - n) / box.cell - 0.5));
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, d = wide.data, w = wide.w;
    return (d[j * w + i] * (1 - u) + d[j * w + i + 1] * u) * (1 - v) + (d[(j + 1) * w + i] * (1 - u) + d[(j + 1) * w + i + 1] * u) * v;
  }
  const boxHeight = (e, n, half) => { let s = 0, k = 0; for (let y = -half; y <= half; y += 10) for (let x = -half; x <= half; x += 10) { s += heightAt(e + x, n + y); k++; } return s / k; };
  return { heightAt, boxHeight };
}

export const blur = (a, g, r, times = 2) => { let s = a; for (let t = 0; t < times; t++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const o = new Float32Array(s.length); for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { let sum = 0, k = 0; for (let q = -r; q <= r; q++) { const x = i + q * dx, y = j + q * dy; if (x >= 0 && y >= 0 && x < g.w && y < g.h) { sum += s[y * g.w + x]; k++; } } o[j * g.w + i] = sum / k; } s = o; } return s; };
// ---- where trees grow: healthy leaves are bright in near infrared and dark in red ----
const coverOf = (g, pixel, trees) => {
  const px = Buffer.alloc(g.w * g.h * 3), k8 = 8;
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
    const e = g.e + (i + 0.5) * g.cell, n = g.n - (j + 0.5) * g.cell, r = Math.max(trees ? 1 : 0, Math.round((g.cell / k8 - 1) / 2));
    let R = 0, G = 0, B = 0, N = 0, c = 0;
    for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const [d, o] = pixel(e, n, u, v); R += d[o]; G += d[o + 1]; B += d[o + 2]; N += d[o + 3]; c++; }
    R /= c; G /= c; B /= c; N /= c;
    const ndvi = (N - R) / (N + R + 1), light = (R + G + B) / 3, o = (j * g.w + i) * 3;
    px[o] = Math.max(0, Math.min(255, trees ? trees(R, G, B, N) * 255 : (ndvi + 0.1) * 400)); px[o + 1] = light; px[o + 2] = Math.max(0, Math.min(255, 128 + (R - B) * 2));
  }
  return px;
};
const webp = (px, g, name, q) => { const ppm = `/tmp/wayside-${process.pid}.ppm`; writeFileSync(ppm, Buffer.concat([Buffer.from(`P6\n${g.w} ${g.h}\n255\n`), px])); execFileSync('cwebp', ['-quiet', '-q', String(q), ppm, '-o', OUT + name]); execFileSync('rm', [ppm]); };
/** Writes the two images of where trees grow: over the detailed grid and over the country around it. pixel(e, n, u, v) gives [data, offset] of a red, green, blue, near-infrared pixel, u and v cells away.
 *  trees(R, G, B, N), optional, gives 0..1 for how wooded a pixel is, for imagery flown with the leaves off, where infrared does not tell forest from field. */
export function writeCover(name, core, far, pixel, trees) { webp(coverOf(core, pixel, trees), core, `${name}-cover.webp`, 62); webp(coverOf(far, pixel, trees), far, `${name}-cover-far.webp`, 70); }

/** Packs each layer as 16-bit steps of 0.1 m above `head.base` (500 m unless the park has lower ground), stored as differences along each row, then gzipped. `layers`: [name, grid, values]. */
export function pack(name, layers, head) {
  const body = [], meta = [], base = head.base ?? 500;
  for (const [name, g, a] of layers) {
    const v = new Uint16Array(a.length); for (let k = 0; k < a.length; k++) v[k] = Math.max(0, Math.min(65535, Math.round((a[k] - base) * 10)));
    const lo = Buffer.alloc(a.length), hi = Buffer.alloc(a.length);
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const k = j * g.w + i, p = i ? v[k - 1] : (j ? v[k - g.w] : 0), d = (v[k] - p) & 65535; lo[k] = d & 255; hi[k] = d >> 8; }
    meta.push({ name, ...g }); body.push(lo, hi);
  }
  const h = Buffer.from(JSON.stringify({ base, step: 0.1, layers: meta, ...head })), len = Buffer.alloc(4); len.writeUInt32LE(h.length);
  const out = gzipSync(Buffer.concat([len, h, ...body]), { level: 9 }); writeFileSync(`${OUT}${name}.bin`, out); return out.length;
}
