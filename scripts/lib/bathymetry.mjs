// Reads an ArcInfo binary grid of decimal numbers, the format the USGS sonar survey of Crater Lake comes in (docs/engine.md). Nothing else here reads one.
import { readFileSync } from 'node:fs';

/** The grid in a folder: heights as a function of easting and northing, averaged over a square `box` meters wide. Returns null where nothing was measured. */
export function readBathymetry(dir) {
  const h = readFileSync(`${dir}/hdr.adf`), b = readFileSync(`${dir}/dblbnd.adf`), at = readFileSync(`${dir}/w001001x.adf`), d = readFileSync(`${dir}/w001001.adf`);
  if (h.toString('latin1', 0, 7) !== 'GRID1.2' || h.readInt32BE(16) !== 2) throw new Error(`${dir} is not a grid of decimal numbers`);
  const cell = h.readDoubleBE(256), across = h.readInt32BE(288), tw = h.readInt32BE(296), th = h.readInt32BE(304), west = b.readDoubleBE(0), south = b.readDoubleBE(8), north = b.readDoubleBE(24), w = Math.round((b.readDoubleBE(16) - west) / cell), rows = Math.round((north - south) / cell);
  const v = new Float32Array(w * rows).fill(NaN);
  // tiles, left to right from the top. The index gives where each starts and how long it is, counted in pairs of bytes
  for (let t = 0; 100 + t * 8 < at.length; t++) { const from = at.readUInt32BE(100 + t * 8) * 2, long = at.readUInt32BE(104 + t * 8) * 2; if (!long) continue; const x0 = t % across * tw, y0 = Math.floor(t / across) * th; for (let i = 0; i < tw * th && i * 4 < long; i++) { const x = x0 + i % tw, y = y0 + Math.floor(i / tw), z = d.readFloatBE(from + 2 + i * 4); if (x < w && y < rows && z > -1e30) v[y * w + x] = z; } }
  return (e, n, box = 10) => { let s = 0, c = 0; for (let y = Math.floor((north - n - box / 2) / cell); y < (north - n + box / 2) / cell; y++) for (let x = Math.floor((e - box / 2 - west) / cell); x < (e + box / 2 - west) / cell; x++) { const z = x >= 0 && y >= 0 && x < w && y < rows ? v[y * w + x] : NaN; if (z === z) { s += z; c++; } } return c ? s / c : null; };
}
