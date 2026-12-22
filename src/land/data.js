// Loads the terrain file scripts/terrain.mjs writes, and answers questions about it.
//
// World coordinates: meters, x east and z south of the park's origin (UTM, in the park's own zone), y up from sea level.
// Layers: core (today's ground, 10 m), far (the country around it, 50 m), and up to four drawn surfaces at 40 m, which belong to the
// park's own history: see src/parks/<park>/history.js.

export const FT = 3.28084;

export async function loadLand(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`terrain: ${res.status}`);
  const buf = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const { origin } = head; let at = 4 + n; const L = {};
  for (const g of head.layers) {
    const N = g.w * g.h, lo = new Uint8Array(buf, at, N), hi = new Uint8Array(buf, at + N, N), v = new Float32Array(N); at += 2 * N;
    let up = 0;
    for (let j = 0, k = 0; j < g.h; j++) { let p = up; for (let i = 0; i < g.w; i++, k++) { p = (p + lo[k] + (hi[k] << 8)) & 65535; if (!i) up = p; v[k] = head.base + p * head.step; } }
    // 0 in the ice layers means none: they come back as the base height, well under any ground
    L[g.name] = { ...g, v, x: g.e - origin.e, z: origin.n - g.n };
  }
  return { L, origin };
}

/** Height of a layer at a world point, smoothed between cells. */
export function sample(g, x, z) {
  const u = Math.min(g.w - 1.001, Math.max(0, (x - g.x) / g.cell - 0.5)), v = Math.min(g.h - 1.001, Math.max(0, (z - g.z) / g.cell - 0.5));
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * g.w + i, d = g.v;
  return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + g.w] * (1 - a) + d[k + g.w + 1] * a) * b;
}
