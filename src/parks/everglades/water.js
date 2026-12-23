// A few inches of height in the Everglades: a slice across the marsh with water that rises and falls through the year, to show which ground stays wet.
// A drawing of the idea. How long each kind of ground is flooded, the size of the yearly rise and fall and the months of the wet season come from
// published accounts (docs/facts/everglades.md; the numbers are in content.js). The height of each kind of ground is worked out here from how long
// it is flooded, and every shape is ours.
import { WATER } from './content.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, noise = (x) => { const i = Math.floor(x), f = ease(x - i), h = (n) => { const s = Math.sin(n * 91.7 + 3) * 4375.5; return s - Math.floor(s); }; return h(i) * (1 - f) + h(i + 1) * f; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** The water's height in inches above its yearly low, at month m (0 is the start of January): up quickly through the wet season, down slowly through the dry. */
const level = (m) => { const t = ((m - WATER.low) % 12 + 12) % 12, half = WATER.swing / 2; return t < WATER.rise ? half * (1 - Math.cos(Math.PI * t / WATER.rise)) : half * (1 + Math.cos(Math.PI * (t - WATER.rise) / (12 - WATER.rise))); };
/** The height, in inches above the yearly low, of ground that is under water for `months` of the year. */
const heightFor = (months) => months >= 12 ? -5 : months <= 0 ? WATER.swing + 7 : WATER.swing / 2 * (1 - Math.cos(Math.PI * (1 - months / 12)));
const K = WATER.kinds, H = Object.fromEntries(Object.entries(K).map(([k, m]) => [k, heightFor(m)]));
/** The ground from left to right: [where it starts, as a share of the width; its kind; its name]. */
const GROUND = [[0, 'slough', 'Slough'], [.2, 'ridge', 'Sawgrass'], [.38, 'prairie', ''], [.47, 'dome', 'Cypress dome'], [.63, 'prairie', 'Prairie'], [.72, 'pine', 'Pineland'], [.87, 'hammock', 'Hammock']];
const NAMES = { slough: 'the slough', ridge: 'the sawgrass', dome: 'the cypress dome', prairie: 'the prairie', pine: 'the pineland', hammock: 'the hammock' };
/** The ground's height at x, 0 to 1 across the picture: level on each kind, with an easy slope between, and a round hollow for the dome. */
function groundAt(x) {
  let i = GROUND.findLastIndex(([from]) => x >= from); const [from, kind] = GROUND[i], next = GROUND[i + 1], here = kind === 'dome' ? H.prairie : H[kind];
  let h = here; if (next && x > next[0] - .03) { const to = next[1] === 'dome' ? H.prairie : H[next[1]]; h = here + (to - here) * ease((x - next[0] + .03) / .03); }
  if (kind === 'dome') { const d = (x - (from + GROUND[i + 1][0]) / 2) / ((GROUND[i + 1][0] - from) / 2); h = H.prairie + (H.dome - H.prairie) * (1 - d * d) ** 1.5; }
  return h + .5 * (noise(x * 60) - .5);
}

export function startWater() {
  const $ = (id) => document.getElementById(id), c = $('water'), g = c.getContext('2d'); let m = 9.5;
  function draw() {
    const W = c.clientWidth, Hc = c.clientHeight, r = Math.min(2, devicePixelRatio); if (c.width !== Math.round(W * r) || c.height !== Math.round(Hc * r)) { c.width = W * r; c.height = Hc * r; } g.setTransform(r, 0, 0, r, 0, 0);
    const slim = W < 700, inch = Hc / 78, zero = Hc * .74, Y = (h) => zero - h * inch, L = level(m), wetSky = ease((L - 4) / 14);
    const sky = g.createLinearGradient(0, 0, 0, Y(30)); sky.addColorStop(0, wetSky > .5 ? '#9fc3dc' : '#a8d0ea'); sky.addColorStop(1, '#eef2e8'); g.fillStyle = sky; g.fillRect(0, 0, W, Hc);
    // the rock, with what lies on it: peat where the ground is wet most of the year, pale marl on the prairie, nothing on the pineland
    for (let x = 0; x < W; x += 1) {
      const u = x / W, top = groundAt(u), kind = GROUND.findLast(([from]) => u >= from)[1], soil = kind === 'slough' ? 5 : kind === 'ridge' ? 11 : kind === 'dome' ? 4 : kind === 'prairie' ? 2.5 : kind === 'hammock' ? 5 : 0, rock = top - soil * ease(Math.min((u - GROUND.findLast(([from]) => u >= from)[0]) / .025, 1));
      g.fillStyle = '#d9d2ba'; g.fillRect(x, Y(rock), 1.5, Hc); if ((x * 7 + Math.floor(noise(x * .37) * 40)) % 23 === 0) { g.fillStyle = '#b9b199'; g.fillRect(x, Y(rock) + 6 + noise(x * 1.3) * (Hc - Y(rock) - 14), 3, 2); }   // holes in the limestone
      if (soil) { g.fillStyle = kind === 'prairie' ? '#c9c3ad' : kind === 'hammock' ? '#5b4a35' : '#3d3226'; g.fillRect(x, Y(top), 1.5, (top - rock) * inch + .5); }
      if (L > top) { g.fillStyle = '#3f8fb5cc'; g.fillRect(x, Y(L), 1.5, (L - top) * inch); }
    }
    g.fillStyle = '#ffffff88'; g.fillRect(0, Y(L) - .75, W, 1.5);   // the water's surface, and its level under the dry ground
    g.setLineDash([3, 5]); g.strokeStyle = '#2b6f93'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, Y(L)); g.lineTo(W, Y(L)); g.stroke(); g.setLineDash([]);
    // what grows on each kind of ground
    const plant = (x, base, tall, kind, seed) => {
      const X = x * W, B = Y(base), T = tall * inch;
      if (kind === 'lily') { if (L < base + 1) return; g.fillStyle = '#4f8a4c'; g.beginPath(); g.ellipse(X, Y(L) - .5, slim ? 5 : 8, 2, 0, 0, 7); g.fill(); if (seed > .6) { g.fillStyle = '#fff'; g.beginPath(); g.arc(X + 2, Y(L) - 3, 2, 0, 7); g.fill(); } }
      if (kind === 'saw') { g.strokeStyle = seed > .5 ? '#8f9a4a' : '#a9a85a'; g.lineWidth = 1; g.beginPath(); for (let k = -2; k <= 2; k++) { g.moveTo(X, B); g.lineTo(X + k * 2.2, B - T * (1 - Math.abs(k) * .12)); } g.stroke(); }
      if (kind === 'cypress') { g.strokeStyle = '#6b6258'; g.lineWidth = 2; g.beginPath(); g.moveTo(X, B); g.lineTo(X, B - T); g.stroke(); g.fillStyle = '#7fa06a'; g.beginPath(); g.moveTo(X, B - T * 1.1); g.lineTo(X - 2 - T * .05, B - T * .4); g.lineTo(X + 2 + T * .05, B - T * .4); g.fill(); }
      if (kind === 'pine') { g.strokeStyle = '#7a5a40'; g.lineWidth = 2; g.beginPath(); g.moveTo(X, B); g.lineTo(X, B - T); g.stroke(); g.fillStyle = '#3f7045'; g.beginPath(); g.ellipse(X, B - T, T * .17, T * .13, 0, 0, 7); g.fill(); g.fillStyle = '#6f8a45'; g.beginPath(); g.ellipse(X + (seed - .5) * 30, B - 3, 7, 3.5, 0, 0, 7); g.fill(); }
      if (kind === 'broad') { g.strokeStyle = '#5a4634'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X, B); g.lineTo(X, B - T * .6); g.stroke(); g.fillStyle = seed > .5 ? '#2f6a3c' : '#3b7a42'; g.beginPath(); g.ellipse(X, B - T * .78, T * .42, T * .3, 0, 0, 7); g.fill(); }
    };
    const rnd = (k) => noise(k * 12.9898 + 4.1);
    for (let k = 0; k < (slim ? 5 : 8); k++) { const x = .015 + k * (.17 / (slim ? 5 : 8)) + rnd(k) * .008; plant(x, groundAt(x), 0, 'lily', rnd(k + 9)); }
    for (let k = 0; k < (slim ? 22 : 40); k++) { const x = .205 + rnd(k + 20) * .165; plant(x, groundAt(x), 15 + rnd(k + 30) * 6, 'saw', rnd(k + 40)); }
    for (let k = 0; k < (slim ? 12 : 22); k++) { const x = (k % 2 ? .385 : .64) + rnd(k + 50) * .075; plant(x, groundAt(x), 7 + rnd(k + 60) * 4, 'saw', rnd(k + 70)); }
    for (let k = 0; k < (slim ? 7 : 11); k++) { const n = slim ? 7 : 11, x = .485 + (k + .5) * (.13 / n), d = Math.abs((k + .5) / n - .5) * 2; plant(x, groundAt(x), 9 + 13 * (1 - d * d) + rnd(k + 80) * 2, 'cypress', rnd(k)); }   // tallest in the middle
    for (let k = 0; k < (slim ? 4 : 6); k++) { const x = .735 + (k + .5) * (.125 / (slim ? 4 : 6)); plant(x, groundAt(x), 24 + rnd(k + 90) * 6, 'pine', rnd(k + 95)); }
    for (let k = 0; k < (slim ? 5 : 7); k++) { const x = .885 + (k + .5) * (.115 / (slim ? 5 : 7)); plant(x, groundAt(x), 17 + rnd(k + 100) * 6, 'broad', rnd(k + 105)); }
    g.font = `600 ${slim ? 11 : 15}px "Instrument Sans Variable", sans-serif`; g.textAlign = 'center'; g.fillStyle = '#17382c';
    for (let i = 0; i < GROUND.length; i++) { const [from, , name] = GROUND[i]; if (!name || (slim && name === 'Prairie')) continue; const to = GROUND[i + 1]?.[0] ?? 1; g.fillText(slim ? name.replace('Cypress dome', 'Cypress') : name, (from + to) / 2 * W, slim ? 16 + (i % 2) * 15 : 24); }
    g.font = `500 ${slim ? 11 : 13}px "Instrument Sans Variable", sans-serif`; g.textAlign = 'left'; g.fillStyle = '#5d573f'; g.fillText('Limestone, full of holes', 10, Hc - 10);
  }
  function tell() {
    const L = level(m), i = Math.floor(m) % 12, part = m % 1 < .34 ? 'Early' : m % 1 < .67 ? 'Mid' : 'Late', dry = i >= 10 || i < 5, over = Math.round(L - H.slough);
    const kinds = Object.keys(NAMES), wet = kinds.filter((k) => L > H[k] + .5), out = kinds.filter((k) => !wet.includes(k)), list = (a) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
    $('waterOut').textContent = `${part.toLowerCase()} ${MONTHS[i]}`;
    $('waterSay').textContent = `${part} ${MONTHS[i]}, in the ${dry ? 'dry' : 'wet'} season. The water is ${over} inches deep in the slough. Under water: ${list(wet.map((k) => NAMES[k]))}. ${out.length ? `Dry: ${list(out.map((k) => NAMES[k]))}.` : ''}`; draw();
  }
  $('waterTime').oninput = (e) => { m = +e.target.value / 100; tell(); };
  new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); tell();
}
