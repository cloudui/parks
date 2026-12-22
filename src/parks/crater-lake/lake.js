// The lake as a bucket that leaks: how it filled, and why it stops where it does. The model on top is plain arithmetic; the drawing is below.
import { slice, holds as LEVELS, LAKE_Y } from './lake-shape.js';
import { LAKE_WORDS } from './content.js';

/** Published amounts (docs/facts/crater-lake.md): 224 centimeters of water a year over the lake, of which 85 evaporate. The rest leaks: 45 percent of that in step with the lake's height, 55 percent through the loose layer. In cubic kilometers a year. */
const AREA = 53.4, IN = 2.24 * AREA / 1000, DRIES = 0.85 * AREA / 1000, LEAKS = IN - DRIES, FT = 3.28084;
/** The bottom of the loose layer, in meters above the sea: about where the deepest drowned beach is, 30 meters down. Nothing here is tuned; the lake then fills in close to the published 420 years. */
export const LEAK_BASE = LAKE_Y - 30;

/** The basin from its deepest point up. */
const holds = LEVELS.slice(LEVELS.findLastIndex((h) => h[1] === 0)), BOTTOM = holds[0][0];
const look = (v, a, b) => { let i = 1; while (i < holds.length - 1 && holds[i][a] < v) i++; const p = holds[i - 1], q = holds[i], f = (v - p[a]) / (q[a] - p[a] || 1); return p[b] + (q[b] - p[b]) * f; };
/** The lake's height year by year, for `wet` times today's rain and snow. */
export function fillLake(wet, years = 1500) {
  const low = BOTTOM, area = look(LAKE_Y, 0, 2), out = []; let v = 0;
  for (let t = 0; t <= years; t++) {
    const y = look(v, 1, 0); out.push(y);
    const leak = LEAKS * (0.45 * (y - low) / (LAKE_Y - low) + 0.55 * Math.max(0, (y - LEAK_BASE) / (LAKE_Y - LEAK_BASE)));
    v = Math.max(0, v + IN * wet - DRIES * look(v, 1, 2) / area - leak);
  }
  return out;
}

export function startLake() {
  const $ = (id) => document.getElementById(id), c = $('fill'), g = c.getContext('2d'); $('lakeTitle').textContent = LAKE_WORDS.title; $('lakeIntro').textContent = LAKE_WORDS.intro;
  let wet = 1, year = 1000, run = fillLake(1); const END = slice.at(-1)[0], HIGH = 2560, LOW = 1000;
  function draw() {
    const W = c.clientWidth, H = c.clientHeight, r = Math.min(2, devicePixelRatio); if (c.width !== Math.round(W * r)) { c.width = W * r; c.height = H * r; } g.setTransform(r, 0, 0, r, 0, 0);
    const west = W < 700 ? 1500 : 0, east = W < 700 ? 500 : 0, X = (m) => (m - west) / (END - west - east) * W, Y = (y) => (HIGH - y) / (HIGH - LOW) * H, y = run[year];
    const sky = g.createLinearGradient(0, 0, 0, H * .5); sky.addColorStop(0, '#c2dbe4'); sky.addColorStop(1, '#eef2ee'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const bed = (k) => { g.beginPath(); g.moveTo(X(0), H + 2); for (const p of slice) g.lineTo(X(p[0]), Y(p[k])); g.lineTo(X(END), H + 2); g.closePath(); };
    // the water, then the ground over it. It is a slice, so the ground hides whatever is not in the basin
    const shore = [slice.find((p) => p[0] > 1200 && p[1] < 2000)[0] - 500, slice.findLast((p) => p[0] < END - 900 && p[1] < 2000)[0] + 500], w = g.createLinearGradient(0, Y(y), 0, Y(LOW)); w.addColorStop(0, '#4b93bd'); w.addColorStop(.12, '#2766a3'); w.addColorStop(1, '#123a6b'); g.fillStyle = w; g.fillRect(X(shore[0]), Y(y), X(shore[1]) - X(shore[0]), H);
    bed(1); g.fillStyle = '#a08b7c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#6d5f59'; g.beginPath(); g.moveTo(0, H + 2); for (const p of slice) g.lineTo(X(p[0]), Y(Math.min(p[1], p[2]) - 25)); g.lineTo(W, H + 2); g.fill();
    // the layer that leaks, in the wall on the northeast: drawn at the east end of this slice
    const x0 = X(shore[1] - 700), top = Y(2010), base = Y(LEAK_BASE); g.fillStyle = '#d9c39c'; g.fillRect(x0, top, W, base - top); g.fillStyle = '#a98f66'; for (let i = 0; i < 90; i++) { const a = (i * 0.618) % 1, b = (i * 0.414 + .13) % 1; g.beginPath(); g.arc(x0 + a * (W - x0), top + b * (base - top), 1.6 + (i % 3), 0, 7); g.fill(); }
    if (y > LEAK_BASE) { const n = Math.min(1.6, (y - LEAK_BASE) / (LAKE_Y - LEAK_BASE)), yy = Math.min((Y(y) + base) / 2, base - 9); g.strokeStyle = '#1f5f9c'; g.lineWidth = 1.5 + 3.5 * n; g.lineCap = 'round'; const a = X(shore[1]) - 6, b = Math.min(W - 14, a + (W < 700 ? 60 : 120)); g.beginPath(); g.moveTo(a, yy); g.lineTo(b, yy + 3); g.moveTo(b - 9, yy - 5); g.lineTo(b, yy + 3); g.lineTo(b - 10, yy + 9); g.stroke(); }
    g.restore(); g.beginPath(); slice.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.strokeStyle = '#3a312e'; g.lineWidth = 1.5; g.stroke();
    // today's shore, to measure against
    g.setLineDash([5, 5]); g.strokeStyle = Math.abs(y - LAKE_Y) < 8 ? '#ffffff00' : '#17382c'; g.lineWidth = 1.25; g.beginPath(); g.moveTo(X(shore[0] + 420), Y(LAKE_Y)); g.lineTo(X(shore[1] - 420), Y(LAKE_Y)); g.stroke(); g.setLineDash([]);
    g.font = '600 15px "Instrument Sans Variable", sans-serif'; g.fillStyle = '#17382c'; g.textAlign = 'center'; const isle = slice.reduce((m, p) => p[0] > 2000 && p[0] < 5000 && p[1] > m[1] ? p : m, [0, 0]); g.fillText('Wizard Island', X(isle[0]), Y(isle[1]) - 12); if (Math.abs(y - LAKE_Y) >= 8) { g.fillStyle = y > LAKE_Y ? '#fff' : '#17382c'; g.fillText('Today’s level', X((shore[0] + shore[1]) / 2 + 600), Y(LAKE_Y) + (y > LAKE_Y ? 18 : -8)); }
    $('lakeScale').textContent = `Drawn about ${Math.round((END - west - east) / W / ((HIGH - LOW) / H))} times steeper than it is.`;
    if (W > 700) { g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText('Loose rock', W - 18, Y(2010) - 10); }
  }
  function say() {
    const y = run[year], end = run.at(-1), off = Math.round((end - LAKE_Y) * FT / 10) * 10, done = run.findIndex((v) => v >= end - 6), depth = Math.round((y - BOTTOM) * FT / 10) * 10;
    $('wetOut').textContent = wet === 1 ? 'as today' : `${Math.round(wet * 100)}% of today`; $('yearOut').textContent = year ? `${year.toLocaleString('en-US')} years` : 'an empty hole';
    $('lakeSay').textContent = !year ? 'The hole is empty. Rain and snow begin to collect at the bottom.' : year < done ? `After ${year.toLocaleString('en-US')} years the water is about ${depth.toLocaleString('en-US')} feet deep and still rising.` : `The lake has settled${Math.abs(off) < 20 ? ' at the level it has today' : `, about ${Math.abs(off)} feet ${off > 0 ? 'above' : 'below'} today’s level`}. As much leaks and evaporates as falls. ${off < -20 ? 'Old beaches now under the water show that it has stood lower before.' : off > 20 ? 'It would have to rise some 500 feet to spill over the lowest part of the rim.' : ''}`;
    draw();
  }
  $('wet').oninput = (e) => { wet = +e.target.value / 100; if (Math.abs(wet - 1) < .02) wet = 1; run = fillLake(wet); say(); }; $('year').oninput = (e) => { year = Math.round(+e.target.value / 10) * 10; say(); };
  new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); say();
}
