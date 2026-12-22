// How a mountain falls in: a slice through the volcano as its chamber of molten rock empties. A drawing of the idea: the chamber's size, shape and depth
// are simplified, and only the amounts in STAGES come from published work (docs/facts/crater-lake.md).
const ALL = 12, FALLS = 7;   // cubic miles erupted in all, and by the time the mountain starts to fall
const STAGES = [
  [0, 'Mount Mazama stands on a chamber of molten rock. Full, it helps to hold the mountain up.'],
  [0.3, 'One vent opens. Pumice and ash roar out of it, and nothing on the surface has moved yet.'],
  [4.8, 'Nearly half is out. The roof over the chamber is losing its support.'],
  [FALLS, 'The roof cracks in a ring, and the middle starts to drop. More molten rock escapes through the cracks, as hot avalanches that race down the valleys.'],
  [ALL - .4, 'About 12 cubic miles have come out. What was the top of the mountain is probably down there, broken up and buried in ash.'],
];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), noise = (x) => { const i = Math.floor(x), f = ease(x - i), h = (n) => { const s = Math.sin(n * 91.7 + 3) * 4375.5; return s - Math.floor(s); }; return h(i) * (1 - f) + h(i + 1) * f; };

export function startCollapse() {
  const $ = (id) => document.getElementById(id), c = $('collapse'), g = c.getContext('2d'); let out = 0;
  // meters across from the west end of the slice, and meters above the sea. Up and across are at the same scale on a wide screen
  const WEST = -2600, EAST = 15400, HIGH = 5300, LOW = -4900, PEAK = 6200, RING = [3500, 9200], RIM = [1150, 11300], MID = (RING[0] + RING[1]) / 2, VENT = PEAK + 1700, DROP = 3000, ASH = 1250, ROOF = -900, FLOOR = -4300;
  /** The old mountain's surface. */
  const flank = (x) => { const west = x < PEAK, d = west ? (PEAK - x) / (PEAK - RIM[0]) : (x - PEAK) / (RIM[1] - PEAK), edge = west ? 2330 : 2120; return d < 1 ? edge + (3700 - edge) * (.34 * (1 - d) + .66 * (1 - d) ** 2.3) + (noise(x / 330) - .5) * 150 * ease(clamp((1 - d) * 5)) * ease(clamp(d * 4)) : edge - (d - 1) * (west ? 2100 : 1900) * .52; };
  function draw() {
    const W = c.clientWidth, H = c.clientHeight, r = Math.min(2, devicePixelRatio); if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = W * r; c.height = H * r; } g.setTransform(r, 0, 0, r, 0, 0);
    const cut = W < 700 ? 1500 : 0, X = (m) => (m - WEST - cut) / (EAST - WEST - 2 * cut) * W, Y = (y) => (HIGH - y) / (HIGH - LOW) * H;
    const fall = ease(clamp((out - FALLS) / (ALL - FALLS))), drop = fall * DROP, inside = (x) => x > RING[0] && x < RING[1];
    // the surface now: outside the ring the walls slide back to today's rim; inside it the old surface has dropped, and ash fills the bottom
    const worn = (x) => { const w = clamp((x - RIM[0]) / (RING[0] - RIM[0])), e = clamp((RIM[1] - x) / (RIM[1] - RING[1])); return flank(x) - ease(clamp(fall * 1.6 - .6)) * Math.max(0, flank(x) - ASH) * Math.min(w, e) ** .8; };
    const ash = ASH - (1 - clamp(fall * 2 - 1)) * 1400, top = (x) => inside(x) ? Math.max(flank(x) - drop, fall > .5 ? ash : -9999) : worn(x);
    const under = (f, a, b) => { g.beginPath(); g.moveTo(X(a), H + 2); for (let i = 0; i <= 260; i++) { const x = a + (b - a) * i / 260; g.lineTo(X(x), Y(f(x))); } g.lineTo(X(b), H + 2); g.closePath(); };
    const sky = g.createLinearGradient(0, 0, 0, H * .5); sky.addColorStop(0, '#bcd6df'); sky.addColorStop(1, '#eef1ec'); g.fillStyle = sky; g.fillRect(0, 0, W, H);

    const puff = (x, y, size, l, warm) => { g.beginPath(); g.arc(x, y, size, 0, 7); g.fillStyle = `rgb(${l + 14 + warm},${l + 5},${l - warm})`; g.fill(); };
    const column = (x, y, size, seed, tall, lean) => { for (let i = 0; i < 60; i++) { const f = i / 59, q = noise(i * 7.3 + seed); puff(X(x) + (q - .5) * size * (.7 + f * 2.4) + lean * f * tall, Y(y) - f * tall, size * (.42 + f * .85 + q * .25), 96 + noise(i * 3.1 + seed) * 80, 0); } };
    if (out > .25 && fall < .35) column(VENT, top(VENT), W / 40, 3, H * .5 * clamp(out * 1.6) * (1 - fall * 2.6), .05);
    if (fall > .02 && fall < .97) for (const [i, x] of RING.entries()) { const s = i ? 1 : -1, edge = x + s * 60, reach = 5200 * clamp(fall * 2.2); column(edge, worn(edge), W / 60, 9 + i * 40, H * .17, s * .35); for (let k = 0; k < 44; k++) { const px = edge + s * k / 43 * reach; puff(X(px), Y(worn(px) + 40), W / 95 * (1.15 - k / 70) * (.8 + noise(k * 5.1 + i) * .7), 124 + noise(k * 2.7) * 66, 6); } }

    // the rock: bands of old lava that slope away from the summit, then the deeper rock. dy is how far this part has dropped
    const bands = ['#a68f82', '#8d786c', '#9b8578', '#816d63', '#917b6f'];
    const rock = (dy, a, b) => { g.save(); under(top, a - 12, b + 12); g.clip(); a -= 12; b += 12; bands.forEach((color, i) => { under((x) => (flank(x) - 1500) * (1 - i * .17) + 1500 - i * 230 - dy + (i ? (noise(x / 900 + i * 9) - .5) * 90 : 60), a, b); g.fillStyle = color; g.fill(); }); g.fillStyle = '#6b5b55'; g.fillRect(X(a), Y(620 - dy), X(b) - X(a), H); g.restore(); };
    rock(0, WEST, RING[0]); rock(drop, RING[0], RING[1]); rock(0, RING[1], EAST);
    if (fall > .5) { g.save(); under(top, RING[0], RING[1]); g.clip(); g.beginPath(); g.moveTo(X(RING[0]), Y(ash)); for (let i = 0; i <= 160; i++) { const x = RING[0] + (RING[1] - RING[0]) * i / 160; g.lineTo(X(x), Y(flank(x) - drop)); } g.lineTo(X(RING[1]), Y(ash)); g.closePath(); g.fillStyle = '#d5c7b2'; g.fill(); g.restore(); }

    // the chamber: the block above comes down into it
    const half = 3500, roof = ROOF - drop, h = (roof - FLOOR) / 2, level = ROOF + (FLOOR - ROOF) * out / ALL * .84; g.beginPath(); for (let i = 0; i <= 72; i++) { const a = Math.PI * 2 * i / 72; g.lineTo(X(MID + Math.cos(a) * half * (1 + .04 * Math.sin(a * 3))), Y(FLOOR + h + Math.sin(a) * h * (1 + .05 * Math.sin(a * 5)))); } g.closePath();
    const hot = g.createLinearGradient(0, Y(ROOF), 0, Y(FLOOR)); hot.addColorStop(0, '#f2a64d'); hot.addColorStop(1, '#c4481c'); g.fillStyle = '#4a3a36'; g.fill(); g.save(); g.clip(); g.fillStyle = hot; g.fillRect(0, Y(Math.min(level, roof)) - (level >= roof ? 40 : 0), W, H); g.restore(); g.strokeStyle = '#3a2a26'; g.lineWidth = 2; g.stroke();

    // the ways out: the first vent, then the ring of cracks
    const way = (x0, y0, x1, y1, color, wide) => { g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); g.strokeStyle = color; g.lineWidth = wide; g.stroke(); };
    if (out > .25 && fall < .35) way(MID + 900, roof - 120, VENT, top(VENT), '#e07a35', Math.max(3, W / 200));
    if (fall > 0) for (const x of RING) way(x, Math.min(worn(x + (x < MID ? -1 : 1)), fall > .97 ? ASH : 9999), x, ROOF - 500 - drop * .55, fall < .97 ? '#e07a35' : '#3a2a26', fall < .97 ? Math.max(2.5, W / 260) : 1.75);
    g.font = '600 15px "Instrument Sans Variable", sans-serif'; g.textAlign = 'center'; if (fall < .6) { g.fillStyle = '#fff'; g.fillText('Molten rock', X(MID), Y((Math.min(level, roof) + FLOOR) / 2) + 5); }
    if (fall > .97) { g.fillStyle = '#17382c'; g.fillText('The caldera', X(MID), Y(2150)); g.fillText('Ash', X(MID + 1900), Y(ASH) + 20); g.fillStyle = '#fff'; g.fillText('What was the top', X(PEAK), Y(-250)); }
  }
  function say() { $('outOut').textContent = out < .05 ? 'none' : `${out.toFixed(out < 1 ? 1 : 0)} cubic mile${out >= .95 && out < 1.5 ? '' : 's'}`; $('collapseSay').textContent = STAGES.findLast(([v]) => out >= v)[1]; draw(); }
  $('out').oninput = (e) => { out = +e.target.value / 1000 * ALL; say(); };
  new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); say();
}
