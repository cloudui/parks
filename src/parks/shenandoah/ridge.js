// Why there is a ridge beside a valley: a slice through the rock from west to east, to squeeze and then to wear down. A drawing of the idea.
// The order of the layers, which rock went over which, and which stands up today are from published work (docs/facts/shenandoah.md).
// Thicknesses, distances, the shape of the fault and the pace of wearing are not to scale: real maps show many faults and folds, not one of each.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

/** The layers as they were laid down, oldest first: [top of the layer, how fast it wears (1 fastest), color, name]. Heights are shares of the picture. */
const LAYERS = [
  [.30, .17, '#bfa7a4', 'Granite'],
  [.36, .085, '#7d9a77', 'Lava (greenstone)'],
  [.42, .10, '#dcc594', 'Beach sand (quartzite)'],
  [.62, 1.0, '#a3b9c9', 'Limestone'],
  [.72, .80, '#8e9199', 'Shale'],
  [.80, .95, '#cdc6b8', 'Younger rock, mostly gone'],
];
const TOP = LAYERS.at(-1)[0], RIVER = .49;   // how low a river can cut
/** The fault: deep in the east, climbing a ramp to the west, flat near the top, and ending. PUSH: how far the rock above it travels. ARCH: how much more the slab is lifted in the east, so its layers dip west. */
const DEEP = .12, HIGH = .56, EAST = 1.02, WEST = .52, TIP = .38, PUSH = .30, ARCH = .2;   // HIGH sits just under where the ridge stands today, so the front of the slab survives the wearing down: sand, then lava, then granite, from west to east
const fault = (x) => x >= EAST ? DEEP : x >= WEST ? DEEP + (EAST - x) / (EAST - WEST) * (HIGH - DEEP) : x >= TIP ? HIGH : 9;
/** Gentle folds west of the fault. */
const fold = (x) => .07 * Math.exp(-(((x - .2) / .08) ** 2)) - .045 * Math.exp(-(((x - .34) / .06) ** 2)) - .04 * Math.exp(-(((x - .05) / .06) ** 2));
/** Which layer is at a place, after `s` of the squeeze. -1 is air. */
function rockAt(x, y, s) {
  const f = fault(x), Y = y > f ? y - f + fault(x + s * PUSH) - s * ARCH * ease((x - .45) / .45) : y + s * fold(x) * (x < WEST ? 1 : clamp((EAST - x) / (EAST - WEST)));
  if (Y > TOP) return -1; for (let i = 0; i < LAYERS.length; i++) if (Y < LAYERS[i][0]) return i; return -1;
}

const SAY = {
  flat: 'Before the collision the rock lies in flat layers, oldest at the bottom: granite, then lava, then beach sand, then the lime and mud of a sea floor.',
  squeeze: 'The continents close. Squeezed from the side, the layers buckle. A great break forms, sloping down to the east, and the rock above it begins to slide up and west.',
  over: 'The oldest rock has ridden up and out over younger rock: granite and lava now lie on top of limestone. Geologists call such a break a thrust fault.',
  wearing: 'Rain and rivers take the mountains apart, grain by grain, for more than 250 million years.',
  today: 'The limestone dissolves, and the valley was cut into it. The Blue Ridge is the edge of the slab of older, tougher rock that was pushed up beside it.',
  unpushed: 'Worn down without the squeeze, flat layers leave flat country. It took the fault to set old, tough rock beside limestone.',
};

export function startRidge() {
  const $ = (id) => document.getElementById(id), c = $('ridge'), g = c.getContext('2d'); let s = 0, w = 0;
  const N = 360, land = new Float32Array(N);
  /** The surface: the top of the rock after the squeeze, then lowered step by step, fastest where the rock at the surface is weakest. */
  function wear() {
    for (let i = 0; i < N; i++) { const x = i / (N - 1); let y = 1.5; while (y > 0 && rockAt(x, y, s) < 0) y -= .004; land[i] = y; }
    const steps = Math.round(ease(w) * 172), next = new Float32Array(N);
    for (let k = 0; k < steps; k++) {
      for (let i = 0; i < N; i++) { const r = rockAt(i / (N - 1), land[i] - .003, s), rate = r < 0 ? 1 : LAYERS[r][1]; next[i] = Math.max(RIVER, RIVER + (land[i] - RIVER) * (1 - rate * .024) - rate * .0006); }   // the higher it stands, the faster it comes down
      for (let i = 0; i < N; i++) { const a = next[Math.max(0, i - 1)], b = next[Math.min(N - 1, i + 1)]; land[i] = Math.max(RIVER, next[i] + .16 * ((a + b) / 2 - next[i])); }
    }
  }
  function draw() {
    const W = c.clientWidth, H = c.clientHeight, r = Math.min(2, devicePixelRatio); if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = W * r; c.height = H * r; } g.setTransform(r, 0, 0, r, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, H * .7); sky.addColorStop(0, '#b3d0e2'); sky.addColorStop(1, '#eef1ec'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const slim = W < 700, top = 1.47, X = (x) => x * W, Y = (y) => H * (1 - y / top), cols = Math.ceil(W / 2);
    for (let i = 0; i < cols; i++) {
      const x = (i + .5) / cols, at = x * (N - 1), j = Math.min(N - 2, at | 0), high = land[j] + (land[j + 1] - land[j]) * (at - j); let from = 0, was = rockAt(x, .001, s);
      for (let y = .004; ; y += .004) { const now = y >= high ? -2 : rockAt(x, y, s); if (now !== was) { if (was >= 0) { g.fillStyle = LAYERS[was][2]; g.fillRect(i * 2, Y(Math.min(y, high)), 2.4, Y(from) - Y(Math.min(y, high)) + .6); } from = y; was = now; } if (now === -2) break; }
    }
    // the surface, inked; and the fault, where the rock above it has moved
    g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(X(i / (N - 1)), Y(land[i])); g.strokeStyle = '#17382c'; g.lineWidth = 1.5; g.stroke();
    if (s > .02) { g.beginPath(); let on = false; for (let i = 0; i <= 200; i++) { const x = TIP + (1 - TIP) * i / 200, y = fault(x), at = x * (N - 1), under = y < land[Math.min(N - 1, Math.round(at))] + .004; if (under) { on ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); on = true; } else on = false; } g.strokeStyle = '#3a2a26'; g.lineWidth = 2; g.setLineDash([7, 4]); g.stroke(); g.setLineDash([]); }
    g.font = `600 ${slim ? 12.5 : 15}px "Instrument Sans Variable", sans-serif`; g.fillStyle = '#17382c';
    if (s > .1 && w < .12) { const y = Y(.2), x = X(.93), l = W * .07 * ease(s * 2); g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x - l, y); g.moveTo(x - l + 9, y - 7); g.lineTo(x - l, y); g.lineTo(x - l + 9, y + 7); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText('Push', x + 8, y - 12); g.fillStyle = '#17382c'; }
    // the key
    g.textAlign = 'left'; g.textBaseline = 'middle'; const rows = 3, colW = slim ? W * .5 : Math.min(250, W * .26), lh = slim ? 19 : 24;
    LAYERS.forEach(([, , color, name], i) => { const k = LAYERS.length - 1 - i, x = 14 + Math.floor(k / rows) * colW, y = 18 + (k % rows) * lh; g.fillStyle = color; g.fillRect(x, y - 7, 14, 14); g.strokeStyle = '#17382c55'; g.lineWidth = 1; g.strokeRect(x + .5, y - 6.5, 13, 13); g.fillStyle = '#17382c'; g.fillText(name, x + 21, y + 1); });
    g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('West', 12, H - 12); g.textAlign = 'right'; g.fillText('East', W - 12, H - 12);
    if (s > .85 && w > .8) {
      const peak = (a, b) => { let m = 0, at = a; for (let i = Math.round(a * (N - 1)); i <= b * (N - 1); i++) if (land[i] > m) { m = land[i]; at = i / (N - 1); } return [at, m]; }, name = (x, y, text) => { g.textAlign = 'center'; g.fillStyle = '#17382c'; g.fillText(text, clamp(X(x), 70, W - 70), Y(y) - 12); };
      const [bx, by] = peak(.36, 1); if (by > RIVER + .05) { name(bx, by, 'Blue Ridge'); name(.19, RIVER, 'The valley'); }
    }
  }
  function say() {
    $('pushOut').textContent = s < .05 ? 'none yet' : s < .6 ? 'buckling' : 'pushed over'; $('wearOut').textContent = w < .05 ? 'none yet' : w < .5 ? 'some' : w < .88 ? 'most of it' : 'down to today';
    $('ridgeSay').textContent = w > .3 && s < .3 ? SAY.unpushed : w > .62 ? SAY.today : w > .05 ? SAY.wearing : s > .6 ? SAY.over : s > .05 ? SAY.squeeze : SAY.flat; wear(); draw();
  }
  $('push').oninput = (e) => { s = +e.target.value / 100; say(); }; $('wear').oninput = (e) => { w = +e.target.value / 100; say(); };
  new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); say();
}
