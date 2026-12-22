// A small reader for the uncompressed TIFFs the USGS image services return (strips or tiles, 8-bit or 32-bit float).
// Returns { w, h, n, data } with n samples per pixel, rows from the top (north) down.
import { readFileSync } from 'node:fs';

const SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 11: 4, 12: 8, 16: 8 };

export function readTiff(path) {
  const b = readFileSync(path);
  if (b.toString('latin1', 0, 2) !== 'II' || b.readUInt16LE(2) !== 42) throw new Error(`${path}: not a little-endian TIFF`);
  const tags = {};
  const at = b.readUInt32LE(4);
  for (let i = 0; i < b.readUInt16LE(at); i++) {
    const p = at + 2 + i * 12, tag = b.readUInt16LE(p), type = b.readUInt16LE(p + 2), count = b.readUInt32LE(p + 4);
    const size = (SIZE[type] ?? 1) * count, from = size > 4 ? b.readUInt32LE(p + 8) : p + 8;
    if (type === 3 || type === 4) tags[tag] = Array.from({ length: count }, (_, k) => type === 3 ? b.readUInt16LE(from + k * 2) : b.readUInt32LE(from + k * 4));
    if (type === 12) tags[tag] = Array.from({ length: count }, (_, k) => b.readDoubleLE(from + k * 8));
  }
  const w = tags[256][0], h = tags[257][0], bits = tags[258][0], n = tags[277]?.[0] ?? 1, comp = tags[259]?.[0] ?? 1;
  if (comp !== 1) throw new Error(`${path}: compression ${comp} is not supported`);
  if ((tags[284]?.[0] ?? 1) !== 1) throw new Error(`${path}: planar layout is not supported`);
  const data = bits === 32 ? new Float32Array(w * h * n) : new Uint8Array(w * h * n);
  const bytes = bits / 8, get = bits === 32 ? (o) => b.readFloatLE(o) : (o) => b[o];
  const tiled = !!tags[322], tw = tiled ? tags[322][0] : w, th = tiled ? tags[323][0] : (tags[278]?.[0] ?? h), offs = tags[324] ?? tags[273];
  const across = Math.ceil(w / tw);
  offs.forEach((off, k) => {
    const x0 = (k % across) * tw, y0 = Math.floor(k / across) * th;
    for (let y = 0; y < th && y0 + y < h; y++) for (let x = 0; x < tw && x0 + x < w; x++) for (let c = 0; c < n; c++) data[((y0 + y) * w + x0 + x) * n + c] = off ? get(off + ((y * tw + x) * n + c) * bytes) : 0;
  });
  return { w, h, n, data, tags };
}
