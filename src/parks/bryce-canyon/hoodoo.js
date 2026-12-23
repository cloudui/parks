// How a hoodoo is made: a wall of rock at the plateau's edge, seen from the side, as frost and rain take it apart. A drawing of the idea: the
// order (wall, windows, pillars) and what does the work come from published accounts (docs/facts/bryce-canyon.md); the shapes and the pace are ours.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, noise = (x) => { const i = Math.floor(x), f = ease(x - i), h = (n) => { const s = Math.sin(n * 91.7 + 3) * 4375.5; return s - Math.floor(s); }; return h(i) * (1 - f) + h(i + 1) * f; };

/** What the words say as the wall comes apart. [from this far along, the words]. */
const STAGES = [
  [0, 'A wall of rock stands out from the edge of the plateau. Geologists call it a fin. Cracks already run down through it.'],
  [0.1, 'By day, melting snow runs into the cracks. At night it freezes and swells, and pries the rock a little farther apart.'],
  [0.3, 'Where a crack meets a soft layer, a hole opens right through the wall. This is a window.'],
  [0.5, 'The windows grow until their tops fall in. What was one wall is now a row of pillars.'],
  [0.66, 'Rain rounds the pillars off. It is slightly acidic, so it dissolves the lime that holds the rock together. Soft layers waist in and hard ones stick out. These are hoodoos.'],
  [0.9, 'The hoodoos thin and shorten until they fall. Behind them the next wall is already coming apart.'],
];
const SOFT_TOP = 'With no hard layer on top, rain goes straight into the soft rock. The pillars wear to points, then to mounds, and are gone much sooner.';

/** The layers, from the top of the wall down: [thickness as a share of the wall, how easily it wears (0 hard, 1 soft), color]. The first is the cap. */
const LAYERS = [[.07, .12, '#efe3d6'], [.13, 1, '#eba27d'], [.045, .3, '#f2cbab'], [.15, .9, '#e58f68'], [.05, .25, '#f4d6bb'], [.11, 1, '#e99873'], [.04, .35, '#f0c6a4'], [.17, .85, '#de8159'], [.05, .3, '#efc19f'], [.185, .7, '#d97a55']];
/** Cracks along the wall: [where, when it starts to widen, how wide it gets, the height of a window in it or 0]. */
const CRACKS = [[.115, .16, .050, 0], [.235, .06, .046, .47], [.335, .22, .040, 0], [.455, .10, .052, .58], [.560, .18, .040, .40], [.655, .04, .044, 0], [.775, .13, .050, .52], [.885, .20, .044, 0]];

export function startHoodoo() {
  const $ = (id) => document.getElementById(id), c = $('hoodoo'), g = c.getContext('2d'); let T = 0, cap = 1;
  const tops = []; { let y = 1; for (const [t, soft, color] of LAYERS) { tops.push([y, y - t, soft, color]); y -= t; } }
  const layerAt = (y) => tops.find(([, low]) => y >= low) ?? tops.at(-1);
  function draw() {
    const W = c.clientWidth, H = c.clientHeight, r = Math.min(2, devicePixelRatio); if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = W * r; c.height = H * r; } g.setTransform(r, 0, 0, r, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#9cc6e0'); sky.addColorStop(.75, '#e9eee6'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const slim = W < 700, x0 = W * (slim ? -.06 : .02), x1 = W * (slim ? 1.06 : .98), base = H * .86, tall = H * .68, X = (x) => x0 + x * (x1 - x0), Y = (y) => base - y * tall;
    // far cliffs, to say that this wall is one of many
    g.fillStyle = '#e8b79a'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 60; i++) g.lineTo(W * i / 60, base - tall * (.34 + .1 * noise(i * .9 + 4) + .05 * noise(i * 3.1))); g.lineTo(W, H); g.fill();
    g.fillStyle = '#f1cdb4'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 60; i++) g.lineTo(W * i / 60, base - tall * (.16 + .1 * noise(i * .7 + 40) + .04 * noise(i * 2.7 + 9))); g.lineTo(W, H); g.fill();

    const softAt = (y) => { const [top, , s] = layerAt(clamp(y, .001, .999)); return top === 1 ? 1 - cap * (1 - s) : s; }, softTop = 1 - cap;
    const soft = (y) => (softAt(y - .014) + softAt(y - .007) + softAt(y) + softAt(y + .007) + softAt(y + .014)) / 5;   // rain rounds the steps between layers
    /** Half the width of the gap at crack k, at height y: it opens from the top down, wider in soft layers; a window is a hole in it lower down. */
    const gap = ([, start, wide, win], y) => {
      const on = ease((T - start * .9) / (1 - start) * 1.15), foot = 1.02 - ease((T - start * .5) / .62) * 1.16, open = on * wide * (.52 + .48 * soft(y)) * ease((y - foot) / .5 + .12) * (1 + softTop * .6 * ease((T - .35) * 2)) * (.86 + .3 * noise(y * 31 + start * 90));
      const hole = win ? (() => { const a = ease((T - .2 - start * .4) / .3), ry = .035 + .12 * a, d = (y - win) / ry; return a > 0 && Math.abs(d) < 1 ? wide * .95 * a * Math.sqrt(1 - d * d) * (.6 + .4 * soft(y)) : 0; })() : 0;
      return Math.max(open, hole, y > foot ? .0016 : 0);
    };
    /** How high each pillar still stands. A hard cap keeps it tall; without one it wears down from the top. */
    const ends = [0, ...CRACKS.map((k) => k[0]), 1], height = ends.slice(1).map((_, k) => { const late = ease((T - .78 - .06 * noise(k * 7.7)) / .22), bare = softTop * ease((T - .3 - .1 * noise(k * 3.3)) / .5); return 1 - late * (.45 + .5 * noise(k * 5.1 + 2)) - bare * (.5 + .3 * noise(k * 2.9)); });
    const rows = Math.round(tall), px = tall / rows;
    for (let i = 0; i < rows; i++) {
      const y = 1 - (i + .5) / rows, [, , , color] = layerAt(y), line = tops.some(([, low]) => Math.abs(y - low) < .6 / rows);
      for (let k = 0; k < ends.length - 1; k++) {
        const a = CRACKS[k - 1], b = CRACKS[k], point = softTop * ease((T - .3) * 2.5) * Math.max(0, y - height[k] + .22) * .16;   // without a cap the top comes to a point
        const left = k ? a[0] + gap(a, y) + point : -.2, right = b ? b[0] - gap(b, y) - point : 1.2;
        if (y > height[k] || right - left < .004) continue;
        g.fillStyle = color; g.fillRect(X(left), Y(y) - px / 2, X(right) - X(left), px + .6);
        if (line) { g.fillStyle = '#7a3f2a30'; g.fillRect(X(left), Y(y) - px / 2, X(right) - X(left), px + .6); }
        g.fillStyle = '#7a3f2a38'; g.fillRect(X(right) - Math.min(5, (X(right) - X(left)) * .28), Y(y) - px / 2, Math.min(5, (X(right) - X(left)) * .28), px + .6);   // the side away from the sun
      }
    }
    // what has fallen lies at the foot
    const heap = ease(T * 1.3); g.fillStyle = '#d98a66'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 80; i++) { const x = i / 80; g.lineTo(W * x, base + 2 - tall * heap * (.03 + .06 * noise(x * 9 + 2) + .025 * noise(x * 31))); } g.lineTo(W, H); g.fill();
    g.fillStyle = '#c8754f'; g.fillRect(0, base + H * .05, W, H);
    g.font = `600 ${slim ? 13 : 15}px "Instrument Sans Variable", sans-serif`; g.textAlign = 'left'; g.fillStyle = '#17382c';
    if (cap > .5 && T < .55) { g.fillText('Hard layer', X(.012), Y(.965) + 5 - (slim ? 22 : 26)); }
    if (T > .32 && T < .52) { g.textAlign = 'center'; g.fillText('Window', X(.455), Y(.58 + .2) - 8); }
  }
  function say() {
    $('frostOut').textContent = T < .1 ? 'a fin' : T < .3 ? 'cracks' : T < .5 ? 'windows' : T < .9 ? 'hoodoos' : 'nearly gone'; $('capOut').textContent = cap > .66 ? 'hard' : cap > .33 ? 'middling' : 'soft';
    $('hoodooSay').textContent = cap < .34 && T > .42 ? SOFT_TOP : STAGES.findLast(([v]) => T >= v)[1]; draw();
  }
  $('frost').oninput = (e) => { T = +e.target.value / 1000; say(); }; $('cap').oninput = (e) => { cap = +e.target.value / 100; say(); };
  new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); say();
}
