// The floor that sinks while it fills: a slice across Death Valley from west to east, with a fault on its east side lowering a block of crust and floods
// laying gravel, mud and salt on top. A drawing of the idea: the two rates, the tilt down to the east and the fault at the foot of the Black Mountains
// come from published accounts (docs/facts/death-valley.md); every shape is ours. The numbers the sliders run between are in content.js.
import { BASIN } from './content.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, noise = (x) => { const i = Math.floor(x), f = ease(x - i), h = (n) => { const s = Math.sin(n * 91.7 + 3) * 4375.5; return s - Math.floor(s); }; return h(i) * (1 - f) + h(i + 1) * f; };
const FT = 3280.84;   // feet in a kilometer: a millimeter a year for a million years is a kilometer
/** A length in kilometers, said in feet or miles. */
const say = (km) => { const ft = km * FT; return ft < 80 ? 'a few feet' : ft < 4500 ? `about ${(ft < 950 ? Math.round(ft / 100) * 100 : Math.round(ft / 1000) * 1000).toLocaleString('en-US')} feet` : (ft < 6600 ? 'about a mile' : `about ${Math.round(ft / 2640) / 2} miles`); };
/** HINGE, FAULT: where the block turns and where it breaks, as shares of the picture's width. RISE: how far the west edge rises for each unit the east edge drops. */
const HINGE = .13, FAULT = .76, RISE = .3, LAYERS = 14;

export function startBasin() {
  const $ = (id) => document.getElementById(id), c = $('basin'), g = c.getContext('2d'); let sink = BASIN.sink, fill = BASIN.fill, T = BASIN.years;
  for (const [id, v, max] of [['sink', sink, BASIN.most], ['fillRate', fill, BASIN.most], ['basinTime', T, BASIN.years]]) { $(id).max = Math.round(max * 100); $(id).value = Math.round(v * 100); }
  /** How far the east edge has dropped, how much fill lies on it there and how far below the start the floor is, after t million years: all in kilometers. */
  const at = (t) => { const drop = sink * t, pile = Math.min(fill * t, drop); return { drop, pile, low: drop - pile }; };
  function draw() {
    const W = c.clientWidth, H = c.clientHeight, r = Math.min(2, devicePixelRatio); if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = W * r; c.height = H * r; } g.setTransform(r, 0, 0, r, 0, 0);
    const slim = W < 700, km = H / (slim ? 13.5 : 12.5), rim = H * .2, x0 = W * HINGE, x1 = W * FAULT, now = at(T), Y = (up) => rim - up * km;
    const sky = g.createLinearGradient(0, 0, 0, rim + km); sky.addColorStop(0, '#9cc3e4'); sky.addColorStop(1, '#f1ead9'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    /** The block's top at share s of the way from the hinge to the fault, after it has turned by `drop`: up at the west edge, down at the east. */
    const tilt = (s, drop) => drop * (RISE * (1 - s) - s), hills = (x) => .16 * (noise(x / W * 9 + 2) - .5) + .08 * (noise(x / W * 31) - .5);
    const rock = g.createLinearGradient(0, rim - km, 0, H); rock.addColorStop(0, '#8a7b78'); rock.addColorStop(1, '#5f5458');
    // the block that tilts, with its fill on top, one column at a time
    for (let x = 0; x < x1; x += 1) {
      const s = (x - x0) / (x1 - x0), west = s < 0, top = west ? tilt(0, now.drop) * (1 - ease(-s * 1.1) * .55) : tilt(s, now.drop), wear = west || s < .5 ? Math.max(0, top) * .28 * (1 + .9 * (noise(x / W * 23 + 5) - .5)) : 0, bed = top - wear + hills(x) * (top > -.1 ? 1 : 0);
      g.fillStyle = rock; g.fillRect(x, Y(bed), 1.5, H);
      if (west) continue;
      let under = bed;
      for (let i = 1; i <= LAYERS; i++) {   // each layer was laid level, and has tilted with the block since
        const then = at(T * i / LAYERS); if (-then.low <= tilt(s, then.drop) || top > 0) continue;   // it was never laid here: the rock stood above the floor
        const topI = -then.low + tilt(s, now.drop - then.drop); if (topI <= under) continue;
        g.fillStyle = i % 2 ? '#d8c39a' : '#c9b083'; g.fillRect(x, Y(topI), 1.5, (topI - under) * km + .6); under = topI;
      }
      // gravel fans lap up the rock from the edge of the floor; on the level floor of a closed basin, salt
      const floor = -now.low; if (under <= bed + .001 && bed - floor < .5 && bed > floor && now.pile > .02) { g.fillStyle = '#b9a57f'; g.fillRect(x, Y(bed) - 2, 1.5, 3); }
      if (under > bed + .01 && Math.abs(under - floor) < .004 && now.low > .03) { g.fillStyle = '#fbfaf4'; g.fillRect(x, Y(floor) - 1.5, 1.5, 3); }
    }
    // the block that stays: the Black Mountains, rising a little as the valley side drops
    const lean = .34, up = now.drop * .16 + .12; g.fillStyle = rock; g.beginPath(); g.moveTo(x1 - (H - Y(up)) * lean, H);
    g.lineTo(x1, Y(up * .2)); for (let x = x1; x <= W; x += 4) { const s = (x - x1) / (W - x1); g.lineTo(x, Y(up * (.2 + .8 * ease(s * 3.2)) * (1 - .25 * ease((s - .45) * 2)) + hills(x) * (.4 + up * .3))); } g.lineTo(W + 2, Y(up * .75)); g.lineTo(W + 2, H); g.fill();
    // the fault
    g.strokeStyle = '#2b1d1d'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x1, Y(up * .2)); g.lineTo(x1 - (H - Y(up * .2)) * lean, H); g.stroke();
    // where the land started
    g.setLineDash([5, 5]); g.strokeStyle = '#17382c88'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, rim); g.lineTo(W, rim); g.stroke(); g.setLineDash([]);
    const big = `600 ${slim ? 12 : 15}px "Instrument Sans Variable", sans-serif`, small = `500 ${slim ? 11 : 13}px "Instrument Sans Variable", sans-serif`;
    g.font = small; g.fillStyle = '#17382c'; g.textAlign = 'left'; g.fillText('Where the land started', 8, rim - 6);
    g.font = big; g.textAlign = 'center';
    if (now.drop > .6) { g.fillText(slim ? 'Panamints' : 'Panamint Range', Math.max(slim ? 40 : 70, x0), Y(tilt(0, now.drop)) - (slim ? 30 : 16)); g.fillText(slim ? 'Black Mtns' : 'Black Mountains', Math.min(W - (slim ? 40 : 70), (x1 + W) / 2 + 10), Y(up) - 14); }
    if (now.pile > .5) { g.fillStyle = '#4a3c22'; g.fillText('Fill', x1 - (x1 - x0) * .2, Y(-now.low - now.pile * .45) + 5); }
    if (now.drop > 1.2) { g.fillStyle = '#fff'; g.fillText('Fault', x1 - (H - rim) * lean * .62 + (slim ? 26 : 34), rim + (H - rim) * .64); }
    if (now.low > .25) { g.fillStyle = '#17382c'; g.font = small; g.fillText(now.low > .03 ? 'Salt' : '', x1 - (x1 - x0) * .14, Y(-now.low) - 8); }
  }
  function tell() {
    const now = at(T), rate = (v) => v < .05 ? 'none' : `${v.toFixed(1)} mm a year`, m = +T.toFixed(1);
    $('sinkOut').textContent = rate(sink); $('fillOut').textContent = rate(fill); $('timeOut').textContent = T < .05 ? 'the start' : `${m} million years`;
    const after = `After ${m} million years `;
    $('basinSay').textContent = T < .05 ? 'The fault has not moved yet. The country is low and rolling, with no deep valley in it.'
      : sink < .05 ? 'With no fault moving, nothing drops. There is no valley to fill.'
      : fill >= sink - .001 ? `${after}the rock has dropped ${say(now.drop)} at the fault, and the fill has kept up with it. The basin stays full to the brim. Floods run on across it, and no salt is left behind.`
      : fill < .05 ? `${after}the rock has dropped ${say(now.drop)} at the fault, and nothing has filled it. The floor is bare rock, ${say(now.low)} below where it started.`
      : `${after}the rock has dropped ${say(now.drop)} at the fault. On top of it lie ${say(now.pile)} of gravel, mud and salt. The floor is ${say(now.low)} below where it started. Water runs in and cannot run out, so the salt stays.`;
    draw();
  }
  $('sink').oninput = (e) => { sink = +e.target.value / 100; tell(); }; $('fillRate').oninput = (e) => { fill = +e.target.value / 100; tell(); }; $('basinTime').oninput = (e) => { T = +e.target.value / 100; tell(); };
  new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); tell();
}
