// The cracks diagram: a slice through a valley wall, cut into blocks by joints, with a glacier that takes the loose ones.
// A cartoon with simple rules (see `carve`), so the shapes follow from the cracks rather than from a drawing. Pure model on top, drawing below.

export const CELL = 2.5, NX = 480, NY = 240, FLOOR = 35;   // a slice 1,200 by 600 meters
export const REAL = [
  { id: 'elcap', name: 'El Capitan', gap: 150, tilt: 4, sheets: false },
  { id: 'brothers', name: 'Three Brothers', gap: 80, tilt: 45, sheets: false },
  { id: 'rockslides', name: 'The Rockslides', gap: 8, tilt: 12, sheets: false },
  { id: 'arches', name: 'North Dome', gap: 22, tilt: 0, sheets: true },
];
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** The canyon wall before the ice: the rock's height at x. */
export const before = (x) => Math.min(500 + 12 * Math.sin(x / 130), 40 + Math.max(0, x - 270) * 0.7);
export const iceTop = 400;

/** Which block a point belongs to. Joints of the main set lean by `tilt` from upright; a second set crosses them. */
export function blockOf(x, y, { gap, tilt }) {
  const a = tilt * Math.PI / 180, u = (x - 600) * Math.cos(a) - y * Math.sin(a), v = (x - 600) * Math.sin(a) + y * Math.cos(a);
  const i = Math.floor(u / gap + 0.32 * Math.sin(u / gap * 1.7 + 2)), tall = gap * 1.7, j = Math.floor(v / tall + hash(i, 7)); return [i, j, u, v];
}
/** The blocks the cracks make, before any ice: a block number for every cell, and each block's middle. Kept until the cracks change. */
let kept = null;
function blocks({ gap, tilt, sheets }) {
  const key = `${gap}|${tilt}|${sheets}`; if (kept?.key === key) return kept;
  const id = new Int32Array(NX * NY).fill(-1), name = new Int32Array(NX * NY).fill(-1e9), list = [], names = new Map();
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const x = (i + .5) * CELL, y = (j + .5) * CELL; if (y > (sheets ? dome(x) : before(x))) continue;
    const [a, b] = sheets ? [Math.floor(under(x, y) / gap), 0] : blockOf(x, y, { gap, tilt }), k = a * 4096 + b; let n = names.get(k);
    if (n === undefined) { names.set(k, n = list.length); list.push({ a, x: 0, y: 0, n: 0, shade: hash(a, b) }); } const q = list[n]; q.x += x; q.y += y; q.n++; id[j * NX + i] = n; name[j * NX + i] = k;
  }
  for (const q of list) { q.x /= q.n; q.y /= q.n; } return (kept = { key, id, list, name });
}
/** Returns which cells are still rock (1), fallen rubble (2) or gone (0). work: 0 to 1. */
export function carve({ gap, tilt, sheets, work }) {
  const { id, list } = blocks({ gap, tilt, sheets }), rock = new Uint8Array(NX * NY), at = (i, j) => j * NX + i; for (let k = 0; k < id.length; k++) if (id[k] >= 0) rock[k] = 1;
  if (work <= 0.01) return rock;
  if (sheets) {   // curved sheets parallel to the surface: ice strips them from the side it touches, up to its own height
    const peel = Math.floor(work * 7.99); for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const x = (i + .5) * CELL, y = (j + .5) * CELL; if (rock[at(i, j)] && x < 660 && y < iceTop - 30 && y > FLOOR && under(x, y) < peel * gap * (y > iceTop - 110 ? .55 : 1)) rock[at(i, j)] = 0; }
    return rock;
  }
  // the ice reaches this far into the wall; big blocks resist it, so it gets less far between wide cracks
  const foot = 290 + work * Math.min(620, 920 / (1 + gap / 260)), wall = (y) => foot + Math.max(0, y - 40) * 0.12, gone = new Uint8Array(list.length), slabs = new Map();
  list.forEach((q, k) => { const c = slabs.get(q.a) ?? { n: 0, out: 0 }; c.n += q.n; if (q.y < iceTop && q.x < wall(q.y)) { gone[k] = 1; c.out += q.n; } slabs.set(q.a, c); });
  // a slab between two main cracks that has lost most of its foot comes down whole; on a tilted crack it takes everything outside it too
  let slide = -Infinity; for (const [a, c] of slabs) if (c.out > c.n * .45) slide = Math.max(slide, a);
  list.forEach((q, k) => { if (slabs.get(q.a).out > slabs.get(q.a).n * .45 || q.a <= slide) gone[k] = 1; });
  for (let k = 0; k < id.length; k++) if (id[k] >= 0 && gone[id[k]] && k >= FLOOR / CELL * NX) rock[k] = 0;
  // nothing hangs in the air
  for (let i = 0; i < NX; i++) { let open = false; for (let j = FLOOR / CELL; j < NY; j++) { if (!rock[at(i, j)]) open = true; else if (open && (gap < 30 || tilt < 24)) rock[at(i, j)] = 0; } }
  // rock in small pieces cannot stand steeply: it slumps to a ramp of about 36 degrees
  if (gap < 30) {
    const soft = Math.min(1, (30 - gap) / 18), most = .73 + (1 - soft) * 5, h = new Float64Array(NX), was = new Float64Array(NX); for (let i = 0; i < NX; i++) { let j = NY; while (j && !rock[at(i, j - 1)]) j--; h[i] = was[i] = j; }
    for (let pass = 0; pass < 1200; pass++) { let any = false; for (let n = 1; n < NX; n++) { const i = pass & 1 ? NX - n : n, over = h[i] - h[i - 1] - most; if (over > .05) { h[i] -= over / 2; h[i - 1] += over / 2; any = true; } } if (!any) break; }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const k = at(i, j); if (j >= h[i]) rock[k] = 0; else if (j >= was[i] || (j > h[i] - 9 && was[i] > h[i] + 1)) rock[k] = 2; }
  }
  return rock;
}
const dome = (x) => { const d = (x - 690) / 430; return Math.max(35, 555 * Math.sqrt(Math.max(0, 1 - Math.abs(d) ** 2.3))); };
/** How deep a point is beneath the dome's surface, near enough. */
const under = (x, y) => { const r = Math.pow(Math.abs((x - 690) / 430) ** 2.3 + (y / 555) ** 2, 1 / 2.12); return (1 - r) * 440; };

/** The rock as a picture, finer than the cells: a dot belongs to a block by the crack rule itself, and the nearest cell of that block says whether it is still there. */
const paper = globalThis.document?.createElement('canvas');
function rock(cells, w, h, k, X, Y) {
  const q = Math.min(2, Math.sqrt(8e5 / (w * h))), W = Math.round(w * q), H = Math.round(h * q), n = W * H, kind = new Uint8Array(n), who = new Int32Array(n), { name } = blocks(shown), { gap, sheets } = shown, x0 = X(0), y0 = Y(0), tall = Math.ceil(FLOOR / CELL), loose = !sheets && gap < 30 && shown.work > .01 ? slope(cells) : null;
  for (let i = 0; i < W; i++) {
    const x = ((i + .5) / q - x0) / k, top = sheets ? dome(x) : before(x), ci = Math.min(NX - 1, Math.max(0, Math.floor(x / CELL))), ramp = loose && x > 0 && x < NX * CELL - 10 ? loose(x) : null;
    for (let j = 0; j < H; j++) {
      const y = (y0 - (j + .5) / q) / k, o = j * W + i; if (y <= FLOOR) { kind[o] = 3; continue; }
      const cj = Math.floor(y / CELL), at = cj * NX + ci, inside = x > 0 && x < NX * CELL && cj < NY; if (ramp !== null && y > ramp) continue; if (inside && (cells[at] === 2 || (ramp !== null && !cells[at]))) { kind[o] = 2; who[o] = stone(x, y); continue; }
      if (y > top) continue; let b; if (sheets) b = Math.floor(under(x, y) / gap) * 4096; else { const [a, t] = blockOf(x, y, shown); b = a * 4096 + t; } who[o] = b; if (!inside) { kind[o] = x > 0 ? 1 : 0; continue; }
      let v = cells[at]; if (name[at] !== b) seek: for (const [di, dj] of ROUND) { const z = (cj + dj) * NX + ci + di; if (ci + di >= 0 && ci + di < NX && cj + dj >= tall && cj + dj < NY && name[z] === b) { v = cells[z]; break seek; } }
      kind[o] = v;
    }
  }
  paper.width = W; paper.height = H; const g = paper.getContext('2d'), pic = g.createImageData(W, H), d = pic.data, e = Math.max(1, Math.round(1.1 * q)), t = gap > 11 ? Math.max(1, Math.round((.5 + Math.min(1, gap / 110)) * q)) : 0, air = (o) => kind[o] === 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = j * W + i, v = kind[o]; if (!v) continue; const p = o * 4; d[p + 3] = 255; let R, G, B;
    if (v === 3) { R = 235; G = 229; B = 218; } else { const l = (v === 2 ? 176 : 222) + hash(who[o] >> 12, who[o] & 4095) * (v === 2 ? 46 : 22); R = l + 9; G = l + 1; B = l - 12; }
    const edge = (i >= e && air(o - e)) || (i < W - e && air(o + e)) || (j >= e && air(o - e * W)) || (j < H - e && air(o + e * W));
    if (edge) { R = 23; G = 56; B = 44; } else if (v < 3 && (v === 2 || t)) { const m = v === 2 ? 1 : t, f = v === 2 ? .7 : .5; if ((i < W - m && kind[o + m] === v && who[o + m] !== who[o]) || (j < H - m && kind[o + m * W] === v && who[o + m * W] !== who[o])) { R = R * f + 23 * (1 - f); G = G * f + 56 * (1 - f); B = B * f + 44 * (1 - f); } }
    d[p] = R; d[p + 1] = G; d[p + 2] = B;
  }
  g.putImageData(pic, 0, 0); return paper;
}
/** Loose rubble: which stone a dot is part of. */
function stone(x, y) { const s = 11, a = Math.floor(x / s), b = Math.floor(y / s); let best = 1e9, id = 0; for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const u = (i + hash(i, j)) * s - x, v = (j + hash(j, i + 9)) * s - y, m = u * u + v * v; if (m < best) { best = m; id = i * 4096 + (j & 4095); } } return id; }
let shown = REAL[0];
const ROUND = []; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) ROUND.push([i, j]); ROUND.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
/** The surface of a slumped slope as a smooth line, from the tops of its columns of cells. */
function slope(cells) { const h = new Float64Array(NX); for (let i = 0; i < NX; i++) { let j = NY; while (j && !cells[(j - 1) * NX + i]) j--; h[i] = Math.max(j * CELL, FLOOR); } const at = (i) => { let s = 0; for (let d = -3; d <= 3; d++) s += h[Math.min(NX - 1, Math.max(0, i + d))]; return s / 7; }; return (x) => { const u = x / CELL - .5, i = Math.floor(u), f = u - i; return at(i) * (1 - f) + at(i + 1) * f; }; }

function words({ gap, tilt, sheets, work }) {
  if (work < 0.03) return sheets ? 'A dome of rock with almost no straight cracks. It has split into curved sheets that follow its surface, like the layers of an onion. Slide the ice’s work up.' : 'A river canyon, before the ice. The lines are cracks. Slide the ice’s work up and see what it can take.';
  if (sheets) return 'The ice strips sheets off the side it can reach. Where the upper part of a sheet holds after the lower part has gone, it is left as an arch. That is how the Royal Arches formed, below North Dome.';
  if (gap < 14) return 'Cracks this close cut the rock into rubble. No cliff can stand, so the wall slumps into a ramp of loose blocks. This is the Rockslides, and why they are not another El Capitan.';
  if (tilt > 24) return `Blocks slide off along the tilted cracks, and what is left is a roof with their slope, here ${Math.round(tilt)} degrees. The Three Brothers share one slope because they share one set of cracks.`;
  if (gap > 95) return 'Almost nothing for the ice to pull on. The few big blocks it does get leave a sheer, plain face behind. This is El Capitan: strong because it is so little cracked.';
  return 'The ice pulls away whole blocks, and the wall steps back along the cracks. The face is steep because the cracks are upright.';
}

export function startJoints() {
  const $ = (id) => document.getElementById(id), c = $('joints'), g = c.getContext('2d'), S = { ...REAL[0], work: 0.75 }, gap = $('gap'), tilt = $('tilt'), work = $('work');
  const toGap = (v) => 6 * (170 / 6) ** (v / 100), fromGap = (m) => 100 * Math.log(m / 6) / Math.log(170 / 6);
  for (const r of REAL) { const b = document.createElement('button'); b.type = 'button'; b.textContent = r.name; b.dataset.id = r.id; b.onclick = () => { Object.assign(S, r); sync(); }; $('jointReal').append(b); }
  gap.oninput = () => { S.gap = toGap(+gap.value); S.id = null; draw(); }; tilt.oninput = () => { S.tilt = +tilt.value; S.id = null; draw(); }; work.oninput = () => { S.work = work.value / 100; draw(); };
  function sync() { gap.value = fromGap(S.gap); tilt.value = S.tilt; work.value = S.work * 100; draw(); }
  function draw() {
    shown = S; const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio); if (!w) return; c.width = w * r; c.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
    const k = h / 640, mid = 590, X = (x) => w / 2 + (x - mid) * k, Y = (y) => h - 10 - y * k, L = mid - w / 2 / k, R = mid + w / 2 / k, ink = '#17382c', top = S.sheets ? dome : before, line = (y) => { for (let x = L; x <= R + 8; x += 8) g.lineTo(X(x), Y(y(x))); };
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#9cc2ce'); sky.addColorStop(1, '#e6eeea'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // what was there before, as a ghost
    g.beginPath(); line(top); g.lineTo(X(R) + 9, h); g.lineTo(0, h); g.closePath(); g.fillStyle = 'rgba(255,255,255,.36)'; g.fill();
    if (S.work > 0.01) { const ice = g.createLinearGradient(0, Y(iceTop), 0, h); ice.addColorStop(0, '#eef7f8'); ice.addColorStop(1, '#bfdbe4'); g.fillStyle = ice; g.beginPath(); line((x) => iceTop + 14 * Math.cos(x / 500)); g.lineTo(X(R) + 9, h); g.lineTo(0, h); g.fill(); g.strokeStyle = 'rgba(70,130,155,.32)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { g.beginPath(); line((x) => iceTop - 20 - i * 42 + 10 * Math.sin(x / 140 + i)); g.stroke(); } }
    g.beginPath(); line(top); g.setLineDash([7, 6]); g.strokeStyle = 'rgba(23,56,44,.6)'; g.lineWidth = 1.4; g.stroke(); g.setLineDash([]);
    g.drawImage(rock(carve(S), w, h, k, X, Y), 0, 0, w, h);
    g.fillStyle = ink; g.font = `600 ${w < 500 ? 13 : 15}px 'Instrument Sans Variable', sans-serif`; if (S.work > .01) g.fillText('Glacier', 18, Y(iceTop) + 36); g.textAlign = 'right'; g.fillText('Before the ice', S.sheets ? X(395) : X(850), Y(464)); g.textAlign = 'left'; const bar = 100 * k; g.fillRect(18, h - 17, bar, 2.5); g.fillText('100 meters', 27 + bar, h - 11);
    $('gapOut').textContent = S.gap < 10 ? `${Math.round(S.gap)} m` : `${Math.round(S.gap / 5) * 5} m`; $('tiltOut').textContent = `${Math.round(S.tilt)}°`; $('workOut').textContent = S.work < .03 ? 'none' : S.work < .4 ? 'a little' : S.work < .8 ? 'a lot' : 'most'; $('tiltBox').hidden = S.sheets; $('jointSay').textContent = words(S); $('jointReal').childNodes.forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === S.id));
  }
  sync(); new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); window.__joints = { S, sync };
}
