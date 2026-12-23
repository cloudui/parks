// The sea going up and down over Biscayne: a slice through the park, due east from Convoy Point, with the sea at its height for any time in the last
// 125,000 years. The ground is today's, measured (profile.js, from the elevation data). The sea's height through time is published (docs/facts/biscayne.md).
// What is ours: laying one over the other. The floor of 125,000 years ago was not today's floor, and the page says so.
import { FROM, STEP, PROFILE } from './profile.js';
import { stretch } from './history.js';
import { SEA_CURVE, SEA_STAGES, SEA_LABELS, CORAL_DEPTH } from './content.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), FT = 3.28084, MI = 1609.34;
/** The sea's height in meters, at a number of years ago: straight lines between the published points. */
export function seaAt(years) { let i = 1; while (i < SEA_CURVE.length - 1 && SEA_CURVE[i][0] > years) i++; const [y0, h0] = SEA_CURVE[i - 1], [y1, h1] = SEA_CURVE[i]; return h0 + (h1 - h0) * clamp((y0 - years) / (y0 - y1)); }
/** The slider runs from 125,000 years ago to today, with more room for the last 20,000. */
const yearsAt = (u) => SEA_CURVE[0][0] * (1 - u) ** 2.2;
const floorAt = (m) => { const x = clamp((m - FROM) / STEP, 0, PROFILE.length - 1.001), i = Math.floor(x); return PROFILE[i] + (PROFILE[i + 1] - PROFILE[i]) * (x - i); };
/** How far east of today's mainland shore the sea begins, in meters: going east from the mainland, the first place under water that is more than a creek wide.
 *  null if the mainland itself is under water, or the sea is beyond the end of the slice. */
function shoreAt(sea) { const end = FROM + (PROFILE.length - 1) * STEP; if (floorAt(FROM) < sea) return null; for (let m = FROM; m < end - 600; m += 50) if (floorAt(m) < sea && floorAt(m + 300) < sea && floorAt(m + 600) < sea) return m; return null; }

export function startSea() {
  const $ = (id) => document.getElementById(id), c = $('sea'), g = c.getContext('2d'); let u = 1;
  const END = FROM + (PROFILE.length - 1) * STEP, TOP = stretch(9), LOW = stretch(-140);
  function draw() {
    const W = c.clientWidth, H = c.clientHeight, r = Math.min(2, devicePixelRatio); if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = W * r; c.height = H * r; } g.setTransform(r, 0, 0, r, 0, 0);
    const slim = W < 700, sea = seaAt(yearsAt(u)), top = H * (slim ? .2 : .16), foot = H * .97, X = (m) => (m - FROM) / (END - FROM) * W, Y = (z) => top + (TOP - stretch(z)) / (TOP - LOW) * (foot - top);
    const sky = g.createLinearGradient(0, 0, 0, Y(0)); sky.addColorStop(0, '#a9d2ea'); sky.addColorStop(1, '#eef3ee'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // the sea, darker with depth
    const water = g.createLinearGradient(0, Y(sea), 0, foot); water.addColorStop(0, '#8fd6cf'); water.addColorStop(.12, '#3fa9c0'); water.addColorStop(.5, '#1d6fa3'); water.addColorStop(1, '#0f4279'); g.fillStyle = water; g.fillRect(0, Y(sea), W, foot - Y(sea) + 4);
    // the ground: pale limestone, greener where it is dry
    const path = () => { g.beginPath(); g.moveTo(0, H); for (let i = 0; i < PROFILE.length; i++) g.lineTo(X(FROM + i * STEP), Y(PROFILE[i])); g.lineTo(W, H); g.closePath(); };
    const rock = g.createLinearGradient(0, Y(8), 0, foot); rock.addColorStop(0, '#e9e1c8'); rock.addColorStop(.3, '#d8cfb4'); rock.addColorStop(1, '#b9b199'); path(); g.fillStyle = rock; g.fill();
    g.lineWidth = slim ? 3 : 4; g.lineJoin = 'round';
    for (let i = 0; i < PROFILE.length - 1; i++) {   // what covers the ground: plants where it is dry, coral where the water is clear, sunlit and shallow enough
      const m = FROM + i * STEP, z = (PROFILE[i] + PROFILE[i + 1]) / 2, deep = sea - z, open = m > 13200;   // open: east of the bay, on the side the ocean reaches
      const color = deep < 0 ? '#6f9a57' : open && deep > .5 && deep < CORAL_DEPTH ? '#e2705a' : null; if (!color) continue;
      g.strokeStyle = color; g.beginPath(); g.moveTo(X(m), Y(PROFILE[i]) - 1); g.lineTo(X(m + STEP), Y(PROFILE[i + 1]) - 1); g.stroke();
    }
    g.strokeStyle = '#17382c'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < PROFILE.length; i++) g[i ? 'lineTo' : 'moveTo'](X(FROM + i * STEP), Y(PROFILE[i])); g.stroke();
    // today's sea level, when the sea is somewhere else
    g.font = `500 ${slim ? 12 : 14}px "Instrument Sans Variable", sans-serif`;
    if (Math.abs(sea) > .4) { g.setLineDash([5, 5]); g.strokeStyle = '#17382c99'; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke(); g.setLineDash([]); g.fillStyle = '#17382c'; g.textAlign = 'right'; g.fillText('Today’s sea level', W - 10, Y(0) + 16); }   // under the line, clear of the place names above it
    // names, each above its own piece of ground
    g.font = `600 ${slim ? 12 : 15}px "Instrument Sans Variable", sans-serif`; g.fillStyle = '#17382c'; g.textAlign = 'center';
    for (const [m, name, short] of SEA_LABELS) { const x = clamp(X(m), 40, W - 46), y = Math.min(Y(Math.max(sea, floorAt(m))), Y(0)) - (slim ? 14 : 20); g.fillText(slim ? short ?? name : name, x, y - 4); g.fillRect(x - .75, y, 1.5, 8); }
    g.font = `400 ${slim ? 11 : 13}px "Instrument Sans Variable", sans-serif`; g.textAlign = 'left'; g.fillStyle = '#ffffffd0'; g.fillText(`${Math.round((END - FROM) / MI)} miles from left to right. Heights are stretched.`, 10, H - 10);
  }
  function say() {
    const years = yearsAt(u), sea = seaAt(years), ft = sea * FT, round = (v, to) => Math.round(v / to) * to, shore = shoreAt(sea);
    $('seaOut').textContent = u > .995 ? 'today' : `${round(years, years > 20000 ? 5000 : years > 2000 ? 1000 : 100).toLocaleString('en-US')} years ago`;
    const level = Math.abs(ft) < 1.5 ? 'The sea is about where it is today.' : `The sea is about ${round(Math.abs(ft), Math.abs(ft) > 50 ? 10 : 1)} feet ${ft > 0 ? 'higher' : 'lower'} than today.`;
    const where = shore == null ? '' : shore > 1500 ? ` The shore is about ${Math.max(1, Math.round(shore / MI))} mile${Math.round(shore / MI) > 1 ? 's' : ''} east of where the mainland ends now.` : '';
    $('seaSay').textContent = `${level}${where} ${SEA_STAGES.find(([above]) => sea >= above)[1]}`; draw();
  }
  $('seaTime').oninput = (e) => { u = +e.target.value / 1000; say(); };
  new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); say();
}
