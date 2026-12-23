// The cave as a stack of levels, each cut where the water table stood: a slice through the ridge at the Natural Entrance, with the water table to lower.
// Measured: the ground (profile.js, from the elevation data) and how far down each level is (content.js, from the cave survey).
// Ours, and drawn to look drawn: where each room sits from left to right, the shapes of the rooms, the bands of rock, and the ground that has since worn away.
import { FROM, STEP, PROFILE } from './profile.js';
import { CAVE } from './content.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), M = 0.3048;
/** Meters along the slice in which the rooms are drawn, going from the entrance toward the plain; and how near the water table must be to a level, in feet, for the acid to be at work there. */
const SPAN = 1000, BAND = 45;
/** Today's water table, in feet below the entrance, and the highest the slider goes. */
const TODAY = CAVE.lake.down + CAVE.lake.over[0], HIGH = 100;
const groundAt = (m) => { const x = clamp((m - FROM) / STEP, 0, PROFILE.length - 1.001), i = Math.floor(x); return PROFILE[i] + (PROFILE[i + 1] - PROFILE[i]) * (x - i); };
/** What the acid is doing with the water table `w` feet below the entrance: the level it is cutting, or null. */
export const cutting = (w) => CAVE.levels.find((l) => Math.abs(w - l.down) <= BAND) ?? null;

export function startCave() {
  const $ = (id) => document.getElementById(id), c = $('cave'), g = c.getContext('2d'); let w = CAVE.levels[2].down;
  const Z0 = groundAt(0), zOf = (down) => Z0 - down * M;   // the entrance's height on the measured ground, and a depth below it as a height
  function draw() {
    const W = c.clientWidth, H = c.clientHeight, r = Math.min(2, devicePixelRatio); if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = W * r; c.height = H * r; } g.setTransform(r, 0, 0, r, 0, 0);
    const slim = W < 700, A = slim ? -820 : -700, B = slim ? 1580 : 1700, TOP = Z0 + 75, LOW = zOf(TODAY) - 28;
    const X = (m) => (m - A) / (B - A) * W, Y = (z) => (TOP - z) / (TOP - LOW) * H, zw = zOf(w), font = (weight, size) => { g.font = `${weight} ${size}px "Instrument Sans Variable", sans-serif`; };
    const ground = () => { g.beginPath(); g.moveTo(X(A), H + 2); for (let m = A; m <= B; m += 25) g.lineTo(X(m), Y(groundAt(m))); g.lineTo(X(B), H + 2); g.closePath(); };
    const sky = g.createLinearGradient(0, 0, 0, H * .5); sky.addColorStop(0, '#bcd9ec'); sky.addColorStop(1, '#f1efe6'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // the ground that must have stood above the water when it was this high, and has worn away since: its height is not known
    const was = (m) => Math.max(groundAt(m), zw + 34);
    if (was(B) > groundAt(B) + 4) { g.beginPath(); g.moveTo(X(A), Y(was(A))); for (let m = A; m <= B; m += 25) g.lineTo(X(m), Y(was(m))); for (let m = B; m >= A; m -= 25) g.lineTo(X(m), Y(groundAt(m))); g.closePath(); g.fillStyle = '#d9ccae88'; g.fill();
      g.setLineDash([6, 5]); g.strokeStyle = '#17382c88'; g.lineWidth = 1.2; g.beginPath(); let on = false; for (let m = A; m <= B; m += 25) { if (was(m) > groundAt(m) + 1) { g[on ? 'lineTo' : 'moveTo'](X(m), Y(was(m))); on = true; } else on = false; } g.stroke(); g.setLineDash([]); }
    // the rock, in the three bands a reef leaves: level beds from the lagoon behind it, the reef itself with no layers, and its rubble sloping toward the basin. Then the basin's fill against the foot.
    g.save(); ground(); g.clip();
    g.fillStyle = '#cfc2a4'; g.fillRect(0, 0, W, H);
    const beds = (m) => Z0 - 105 + (m - 0) * .115, rubble = (m) => Z0 - 110 - (1300 - m) * .32, fill = (m) => groundAt(1480) + 4 - (m - 1480) * .55;   // the lines between the bands: guesses, drawn soft
    g.fillStyle = '#c3b594'; g.beginPath(); g.moveTo(X(A), Y(rubble(A))); g.lineTo(X(B), Y(rubble(B))); g.lineTo(X(B), H); g.lineTo(X(A), H); g.closePath(); g.fill();
    g.fillStyle = '#ece6d6'; g.beginPath(); g.moveTo(X(1480), Y(fill(1480))); g.lineTo(X(B), Y(fill(1480))); g.lineTo(X(B), H); g.lineTo(X(1480 + (fill(1480) - LOW) / .55), H); g.closePath(); g.fill();
    g.lineWidth = 1; g.strokeStyle = '#7a6a4c38';
    for (let z = Z0 + 46; z > Z0 - 190; z -= 22) { const end = Math.min(1150, (z - (Z0 - 105)) / .115); if (end > A) { g.beginPath(); g.moveTo(X(A), Y(z)); g.lineTo(X(end), Y(z)); g.stroke(); } }   // lagoon beds: level lines, only above the reef
    for (let k = -6; k < 16; k++) { const m0 = A + k * 150; g.beginPath(); g.moveTo(X(m0), Y(rubble(m0) - 4)); g.lineTo(X(m0 + 420), Y(rubble(m0) - 4 - 420 * .52)); g.stroke(); }   // rubble: beds sloping down toward the basin
    g.strokeStyle = '#8a836f30'; for (let z = fill(1480) - 16; z > LOW; z -= 20) { g.beginPath(); g.moveTo(X(1480 + (fill(1480) - z) / .55), Y(z)); g.lineTo(X(B), Y(z)); g.stroke(); }
    // water fills the rock below the water table
    g.fillStyle = '#2f7fb060'; g.fillRect(0, Y(zw), W, H - Y(zw));
    g.restore();
    // the rooms and the passages that join them
    const rooms = [...CAVE.levels.map((l) => ({ ...l, x: l.at * SPAN, half: l.wide * SPAN / 2, tall: l.wide > .3 ? 78 : 22 })), { ...CAVE.lake, x: CAVE.lake.at * SPAN, half: 34, tall: 16, lake: true }];
    const state = (room) => room.lake ? (w > room.down + 8 ? 'open' : 'wait') : Math.abs(w - room.down) <= BAND ? 'cut' : w > room.down ? 'open' : 'wait';
    const shape = (room) => { const x0 = X(room.x - room.half), x1 = X(room.x + room.half), y1 = Y(zOf(room.down)), y0 = Y(zOf(room.down) + room.tall), rr = Math.min((y1 - y0) / 2, (x1 - x0) / 2, 14); g.beginPath(); g.moveTo(x0 + rr, y1); g.lineTo(x1 - rr, y1); g.quadraticCurveTo(x1, y1, x1, y1 - rr); g.quadraticCurveTo(x1, y0, (x0 + x1) / 2, y0); g.quadraticCurveTo(x0, y0, x0, y1 - rr); g.quadraticCurveTo(x0, y1, x0 + rr, y1); g.closePath(); };
    const way = [[0, Z0 - 2], ...[0, 1, 2].map((i) => [rooms[i].x - rooms[i].half * .8, zOf(rooms[i].down) + 5])];   // the Main Corridor, from the entrance down to the Big Room
    const links = [[way[0], way[1], rooms[0]], [[rooms[0].x + rooms[0].half * .5, zOf(rooms[0].down) + 5], way[2], rooms[1]], [[rooms[1].x + rooms[1].half * .6, zOf(rooms[1].down) + 5], way[3], rooms[2]],
      [[rooms[3].x, zOf(rooms[2].down) + 4], [rooms[3].x, zOf(rooms[3].down) + 8], rooms[3]], [[rooms[2].x + rooms[2].half * .9, zOf(rooms[2].down) + 6], [rooms[4].x - rooms[4].half * .6, zOf(rooms[4].down) + 6], rooms[4]]];
    g.lineCap = 'round';
    for (const [a, b, room] of links) { const s = state(room); g.lineWidth = slim ? 4 : 6; g.setLineDash(s === 'wait' ? [2, 6] : []); g.strokeStyle = s === 'wait' ? '#17382c40' : '#2d2622'; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); }
    g.setLineDash([]);
    for (const room of rooms) {
      const s = state(room); shape(room);
      if (s === 'wait') { g.setLineDash([3, 5]); g.strokeStyle = '#17382c55'; g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); continue; }
      g.fillStyle = '#2d2622'; g.fill();
      g.save(); g.clip(); g.fillStyle = '#4fa3cc'; if (s === 'cut') g.fillRect(0, Y(zw), W, H); else if (room.lake) g.fillRect(0, Y(zOf(room.down) + 5), W, H); g.restore();
      if (s === 'cut') { shape(room); g.strokeStyle = '#f0b429'; g.lineWidth = slim ? 2.5 : 3.5; g.stroke(); }
    }
    // the ground line, the entrance and the water table
    g.strokeStyle = '#17382c'; g.lineWidth = 1.4; g.beginPath(); for (let m = A; m <= B; m += 25) g[m === A ? 'moveTo' : 'lineTo'](X(m), Y(groundAt(m))); g.stroke();
    g.strokeStyle = '#1d5f8a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, Y(zw)); g.lineTo(W, Y(zw)); g.stroke();
    const L = CAVE.labels, ink = '#17382c', halo = (text, x, y) => { g.lineWidth = 3.5; g.strokeStyle = '#f4efe2d8'; g.lineJoin = 'round'; g.strokeText(text, x, y); g.fillText(text, x, y); };
    font(600, slim ? 11 : 14); g.fillStyle = '#1d5f8a'; g.textAlign = 'right'; halo(L.water, W - 10, Y(zw) - 7);
    g.fillStyle = ink; g.textAlign = 'center'; halo(L.entrance, clamp(X(0), 62, W - 62), Y(Z0) - (slim ? 22 : 30)); g.fillRect(X(0) - .75, Y(Z0) - (slim ? 17 : 24), 1.5, slim ? 13 : 19);
    if (was(B) > groundAt(B) + 30) { font(500, slim ? 11 : 13); g.fillStyle = '#17382cb0'; g.textAlign = 'right'; halo(L.gone, W - 10, Y(was(B)) - 7); font(600, slim ? 11 : 14); g.fillStyle = ink; g.textAlign = 'center'; }
    if (was(B) <= groundAt(B) + 30) halo(L.plain, X(B) - (slim ? 38 : 70), Y(groundAt(B - 150)) - 12);
    // how far down each level is: a scale hanging from the entrance, on the side away from the rooms
    const sx = X(-70); g.strokeStyle = '#17382c70'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, Y(Z0)); g.lineTo(sx, Y(zOf(CAVE.lake.down))); g.stroke();
    for (const room of rooms) { const y = Y(zOf(room.down)), s = state(room); g.strokeStyle = '#17382c70'; g.beginPath(); g.moveTo(sx - 5, y); g.lineTo(sx + 5, y); g.stroke(); g.setLineDash([1, 5]); g.beginPath(); g.moveTo(sx + 5, y); g.lineTo(X(room.x - room.half), y); g.stroke(); g.setLineDash([]);
      const deep = room.down.toLocaleString('en-US'); g.textAlign = 'right'; font(s === 'cut' ? 700 : 600, slim ? 11 : 14); g.fillStyle = s === 'wait' ? '#17382c90' : ink;
      if (slim && !room.lake) { halo(`${room.name.replace(' level', '')} ${deep} ft`, sx - 9, y + 4); continue; }   // on a phone two of the levels are too close for two lines each
      halo(room.name, sx - 10, y - (slim ? 1 : 2)); font(400, slim ? 10 : 12.5); halo(`${deep} feet down`, sx - 10, y + (slim ? 11 : 14)); }
    if (!slim) { font(500, 12.5); g.fillStyle = '#17382c9c'; g.textAlign = 'left'; halo(L.beds, X(A) + 14, Y(Z0 - 92)); halo(L.reef, X(330), Y(Z0 - 205)); halo(L.rubble, X(1130), Y(LOW + 40)); g.textAlign = 'right'; halo(L.fill, W - 10, Y(groundAt(B)) + 52); }
    font(400, slim ? 11 : 13); g.textAlign = 'left'; g.fillStyle = '#17382cc0'; g.fillText(`${((B - A) / 1609.34).toFixed(1)} miles from left to right. Heights are stretched.`, 10, H - 10);
  }
  function say() {
    const level = cutting(w), today = w >= TODAY - 12;
    $('caveOut').textContent = today ? 'today' : `${Math.round(w / 10) * 10} feet down`;
    $('caveSay').textContent = today ? CAVE.today : `The water table is about ${(Math.round(w / 10) * 10).toLocaleString('en-US')} feet below the entrance. ${level ? level.say : w < CAVE.levels[0].down ? CAVE.before : CAVE.between}`; draw();
  }
  const input = $('caveLevel'); input.value = Math.round((w - HIGH) / (TODAY - HIGH) * 1000);
  input.oninput = (e) => { w = HIGH + (TODAY - HIGH) * +e.target.value / 1000; say(); };
  new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw); say();
}
