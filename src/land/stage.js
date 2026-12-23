// The stage at the top of a park page: where you stand, what you tap, when it is. The same for every park; what it shows comes from the
// park's content.js (places, moments, landmarks, photographs) and history.js (what stood there before).
import { createLand } from './land.js';
import { FT } from './data.js';
import { figures, photoUrl } from '../parks/page.js';
import { keepOffline } from '../offline.js';

const wide = matchMedia('(min-width: 1081px)'), $ = (id) => document.getElementById(id), D = Math.PI / 180, still = matchMedia('(prefers-reduced-motion: reduce)').matches, base = import.meta.env.BASE_URL;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);

/** park: { id, name, content, history, origin }. name is what the date line calls the place. */
export async function startStage({ id: park, name, content, history, origin }) {
const { VIEWS, MOMENTS, LANDMARKS, PHOTOS, FALLS = [] } = content, FIRST = Object.keys(VIEWS)[0], KEYS = Object.keys(MOMENTS[0].state);
const { credit: creditHtml, figure } = figures(PHOTOS);
$('momentWhy').open = wide.matches; // there is room beside the caption

// ---- state ----
const stage = $('stage'), canvas = $('land'), photo = $('photo'), img = photo.querySelector('img'), wipe = $('wipe'), slider = $('u');
const query = new URLSearchParams(location.search);
const S = { view: VIEWS[query.get('v')] ? query.get('v') : FIRST, u: clamp(parseFloat(query.get('t') ?? '1') || 0, 0, 1), pick: null, split: 0.5, x: 0, y: 0, zoom: 1, az: 0, el: 0, fly: null, playing: false, drain: 0, drainTo: 0 };
let land = null, W = 1, H = 1, dirty = true, busy = false;
const wake = () => { dirty = true; if (!busy) { busy = true; requestAnimationFrame(frame); } };

/** What the land looks like at a place on the slider. */
function timeAt(u) {
  let i = 1; while (i < MOMENTS.length - 1 && u > MOMENTS[i].u) i++;
  const a = MOMENTS[i - 1], b = MOMENTS[i], f = clamp((u - a.u) / (b.u - a.u), 0, 1), t = {};
  for (const k of KEYS) t[k] = mix(a.state[k], b.state[k], ease(f));
  history.blend?.(t, i, f, a.state, b.state);   // the order things happen in, between one moment and the next
  const near = MOMENTS.reduce((m, x, k) => Math.abs(x.u - u) < Math.abs(MOMENTS[m].u - u) ? k : m, 0);
  const years = u >= 0.995 ? 0 : i === MOMENTS.length - 1 ? mix(a.years, 0, f) : Math.exp(mix(Math.log(a.years), Math.log(b.years), f));
  return { t, near, years, exact: Math.abs(MOMENTS[near].u - u) < 0.012 };
}
const spell = (y) => { const r = (v) => { const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }; return y < 400 ? 'Close to today' : y >= 1e6 ? `About ${+(r(y) / 1e6).toFixed(1)} million years ago` : `About ${r(y).toLocaleString('en-US')} years ago`; };

// ---- the camera. At an overlook it never moves: you look around inside the view, as with binoculars, so photo and drawing stay lined up. ----
/** How far the water is let out, 0 to 1, and in meters. Only a view with `drain` in content.js has the button, and only today. */
const out = () => ease(S.drain), letOut = () => out() * (VIEWS[S.view].drain?.depth ?? 0), canDrain = () => !!land && !!VIEWS[S.view].drain && S.u > 0.985 && !S.fly;
const K = history.scale ?? 1, place = ([e, n]) => [(e - origin.e) / K, (origin.n - n) / K];   // a park drawn as a model is history.scale times smaller than the ground
function pose(id) {
  const v = VIEWS[id], away = v.before ? history.away(timeAt(S.u).t) : 0, here = overlook(v); if (!away) return here;
  const b = overlook({ ...v, ...v.before }, true); return away >= 1 ? b : { ...lerpPose(here, b, away), air: mix(here.air, b.air, away) };
}
function overlook(v, back) {
  if (v.orbit) { const o = v.orbit, [x, z] = place(o.target), a = (o.az + S.az) * D, slim = W < 760 ? 1 : 0, by = (k) => v.drain ? out() * v.drain[k][slim] : 0, e = clamp(o.el + S.el + by('tilt'), 14, 70) * D, r = o.radius / S.zoom / (1 + by('closer')); return { p: [x - Math.sin(a) * Math.cos(e) * r, o.target[2] + Math.sin(e) * r, z + Math.cos(a) * Math.cos(e) * r], yaw: a / D, pitch: -e / D, roll: 0, f: Math.max(W * 0.86, H * 1.48), cx: W < 760 ? 0 : -W * 0.1, cy: H * ((slim ? 0.03 : 0.08) - by('lift')), air: 62000 }; }
  const [w, h] = v.size, f0 = h / 2 / Math.tan(v.vfov * D / 2), slim = back && W < 700, k = fit(v) * S.zoom * (slim ? 0.7 : 1), [x, z] = place(v.at); return { p: [x, v.eye, z], yaw: slim ? v.slim ?? v.yaw : v.yaw, pitch: v.pitch, roll: v.roll, f: f0 * k, cx: S.x * f0 * k, cy: S.y * f0 * k, k: back ? 0 : k, w, h, air: back ? 48000 : v.air ?? 26000 };
}
const fit = (v) => { const [w, h] = v.size, cover = Math.max(W / w, H / h), contain = Math.min(W / w, H / h); return Math.min(cover, contain * 2.2); };
/** Keeps the look inside the picture, with some room past its edges in the drawing. */
function hold() { const v = VIEWS[S.view]; if (v.orbit) { S.zoom = clamp(S.zoom, 0.7, 4); S.az = v.orbit.round ? (S.az + 540) % 360 - 180 : clamp(S.az, -75, 75); S.el = clamp(S.el, -14, 38); return; } S.zoom = clamp(S.zoom, 0.8, 7); const [w, h] = v.size, f0 = h / 2 / Math.tan(v.vfov * D / 2), k = fit(v) * S.zoom, mx = Math.max(0.05, (w * 1.15 - W / k) / 2 / f0), my = Math.max(0, (h - H / k) / 2 / f0); S.x = clamp(S.x, -mx, mx); S.y = clamp(S.y, -my, my); }
const lerpPose = (a, b, t) => { const o = {}; for (const k of ['yaw', 'pitch', 'roll', 'f', 'cx', 'cy', 'air']) o[k] = mix(a[k], b[k], t); const far = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]); o.p = a.p.map((v, i) => mix(v, b.p[i], t)); o.p[1] += Math.sin(Math.PI * t) * far * 0.12; return o; };

let now = null, lift = 0;
function aim(P, t) {
  const c = land.camera, [x, , z] = P.p, ground = land.groundAt(x, z, t), ice = land.iceAt(x, z, t);
  // where the old ground or the ice stood over this spot, the view rises to stay above it
  lift = VIEWS[S.view].orbit && !S.fly ? 0 : Math.max(0, Math.max(t.old > 0 && ground > land.groundAt(x, z) + 5 ? ground + 130 : 0, ice > ground ? ice + 420 : 0) - P.p[1]);
  land.setNear(S.fly || lift || !P.k ? 8 : VIEWS[S.view].near ?? 8); c.position.set(x, P.p[1] + lift, z); c.rotation.set((P.pitch - Math.min(9, lift / 75)) * D, -P.yaw * D, P.roll * D, 'YXZ');
  const n = c.near / P.f; c.projectionMatrix.makePerspective((P.cx - W / 2) * n, (P.cx + W / 2) * n, (P.cy + H / 2) * n, (P.cy - H / 2) * n, c.near, c.far); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
  land.uniforms.uAir.value = P.air; now = P;
}

const labels = new Map();
for (const m of LANDMARKS) { const b = document.createElement('button'); b.type = 'button'; b.className = 'label'; b.innerHTML = `<b>${m.name}</b><i></i>`; b.hidden = true; b.onclick = () => choose(S.pick === m.id ? null : m.id); $('labels').append(b); labels.set(m.id, b); }
/** Places the page's own furniture already fills: the title, the row of places, the photo handle and an open card. */
function blocked() {
  const r = stage.getBoundingClientRect(), out = []; for (const e of [document.querySelector('.band'), $('tell'), $('views'), $('drain'), stage.classList.contains('nophoto') ? null : wipe.querySelector('i'), W < 760 ? null : $('card')]) { if (!e || e.hidden) continue; const b = e.getBoundingClientRect(), grow = e.tagName === 'I' ? 82 : 6; out.push({ x: (b.left + b.right) / 2 - r.left, y: (b.top + b.bottom) / 2 - r.top + 12, w: b.width / 2 + grow, h: b.height + 4 }); } return out;
}
function putLabels(t) {
  const c = land.camera, M = c.projectionMatrix.clone().multiply(c.matrixWorldInverse).elements, taken = blocked(), show = [], told = $('tell').getBoundingClientRect(), box = stage.getBoundingClientRect(), under = (X, Y) => X < told.right - box.left + 6 && Y > told.top - box.top - 6;
  for (const m of LANDMARKS) {
    const b = labels.get(m.id), [x, z] = place(m.at), g = m.y ?? (m.y = land.groundAt(x, z)), y = g + m.up;
    const seen = !S.fly && m.views.includes(S.view); let ok = seen && land.iceAt(x, z, t) < y + 5 && Math.abs(land.groundAt(x, z, t) - g) < 25;
    if (ok || seen) ok = history.shows?.(m.id, ok, { t, u: S.u, view: S.view, drained: S.drainTo > 0 }) ?? ok;
    if (m.under) ok = ok && S.drain > 0 && history.lakeY(t) - letOut() < y;   // on the lake floor: named once it is dry
    const w = M[3] * x + M[7] * y + M[11] * z + M[15], X = ((M[0] * x + M[4] * y + M[8] * z + M[12]) / w * 0.5 + 0.5) * W, Y = (0.5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w * 0.5) * H;
    if (!ok || w < 0 || X < 12 || X > W - 12 || Y < 60 || Y > H - 30 || under(X, Y)) { b.hidden = true; continue; } show.push({ m, b, X, Y });
  }
  show.sort((a, b) => (b.m.id === S.pick) - (a.m.id === S.pick) || a.Y - b.Y);   // the chosen one gets first pick of the room
  const small = W < 700; for (const s of show) {
    s.b.hidden = false; const wide = (s.w ??= s.b.firstChild.offsetWidth || 90) / 2 + 5, tall = small ? 26 : 30; let up = small ? 26 : 38; let mid = clamp(s.X, wide + 4, W - wide - 4);
    // find a free spot: straight above first, then to either side, then higher
    const free = (x, y) => !taken.some((q) => (q.foot && Math.abs(q.x - s.X) < q.w && q.y > y && q.y < s.Y) || Math.abs(q.x - x) < q.w + wide && Math.abs(q.y - y) < (tall + q.h) / 2 || (q.foot && Math.abs(q.at - x) < wide + 3 && y > q.y && y < q.foot + tall));
    let spot = null; for (const i of [0, -1.2, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) for (const side of [0, .8, -.8]) { const x = clamp(mid + side * wide, wide + 4, W - wide - 4), y = s.Y - up - i * 10; if (y > tall + 4 && Math.abs(x - s.X) < wide && free(x, y)) { spot ??= [x, y]; break; } }
    if (!spot) { s.b.hidden = true; continue; } mid = spot[0]; up = s.Y - spot[1];
    taken.push({ x: mid, y: s.Y - up, w: wide, h: tall, at: s.X, foot: s.Y }); s.b.style.transform = `translate(${s.X.toFixed(1)}px, ${(s.Y - up).toFixed(1)}px)`; s.b.firstChild.style.left = `${(mid - s.X).toFixed(1)}px`; s.b.lastChild.style.height = `${up}px`; s.b.setAttribute('aria-pressed', S.pick === s.m.id);
  }
}

function putPhoto() {
  const v = VIEWS[S.view], on = !!v.photo && S.u > 0.985 && !S.fly; stage.classList.toggle('nophoto', !on); photo.classList.toggle('off', !on); if (!v.photo || !now?.k) return;
  const k = now.k; img.style.transform = `translate(${(W / 2 - now.cx - v.size[0] / 2 * k).toFixed(2)}px, ${(H / 2 + now.cy - v.size[1] / 2 * k).toFixed(2)}px) scale(${k.toFixed(5)})`;
  photo.style.clipPath = `inset(0 ${((1 - S.split) * 100).toFixed(2)}% 0 0)`; wipe.style.left = `${S.split * 100}%`; wipe.setAttribute('aria-valuenow', Math.round(S.split * 100));
}

let last = 0;
function frame(ms) {
  busy = false; const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; if (!land) return;
  if (S.playing) { const stop = MOMENTS.some((m) => Math.abs(m.u - S.u) < 0.022); S.u = Math.min(1, S.u + dt * (stop ? 0.017 : 0.085)); if (S.u >= 1) setPlaying(false); tell(); dirty = true; }
  if (S.wipeTo != null) { const d = S.wipeTo - S.split; S.split = Math.abs(d) < 0.002 ? S.wipeTo : S.split + d * Math.min(1, dt * 4); if (S.split === S.wipeTo) S.wipeTo = null; dirty = true; }
  if (S.drain !== S.drainTo) { const d = S.drainTo - S.drain; S.drain = Math.abs(d) < dt / 4 ? S.drainTo : S.drain + Math.sign(d) * dt / 4; dirty = true; }
  if (S.fly) { S.fly.t = Math.min(1, S.fly.t + dt / S.fly.long); dirty = true; }
  if (!dirty) return; dirty = false;
  const { t } = timeAt(S.u), to = pose(S.view), P = S.fly ? lerpPose(S.fly.from, to, ease(S.fly.t)) : to; if (S.fly && S.fly.t >= 1) { S.fly = null; dirty = true; }
  aim(P, t); land.setTime(t, letOut());
  const m = LANDMARKS.find((x) => x.id === S.pick); if (m && !S.fly) { const [x, z] = place(m.at); land.mark([x, land.groundAt(x, z) - m.r * 0.35, z], m.r); } else land.mark(null);
  const tap = $('drain'); tap.hidden = !canDrain(); if (tap.hidden && S.drainTo && !S.fly) drain(false);
  const more = land.render({ pitch: land.camera.rotation.x + Math.atan(P.cy / P.f), fov: 2 * Math.atan(H / 2 / P.f) });
  putLabels(t); putPhoto(); const h = $('here'), words = hereWords(t); if (h.textContent !== words) h.textContent = words;
  if (more || dirty || S.playing || S.fly || S.wipeTo != null || S.drain !== S.drainTo) wake();
}

// ---- words ----
const round = (ft, to = 100) => (Math.round(ft / to) * to).toLocaleString('en-US');
/** The thing only this drawing can tell you: what was over your head, right here, at this moment. */
function hereWords(t) {
  const v = VIEWS[S.view]; if (S.drainTo) return v.drain.say; if (!v.at || S.fly) return ''; if (v.before && history.away(t) > .5) return (typeof history.awaySay === 'function' ? history.awaySay(t) : history.awaySay) ?? 'From farther back, to fit the mountain in.'; const [x, z] = place(v.at), g = land.groundAt(x, z), i = land.iceAt(x, z, t), o = land.groundAt(x, z, t);
  const own = history.here?.(t); if (own) return own;
  if (i > g + 15) return `You would be under about ${round((i - g) * FT)} feet of ice here, so the view has risen.`;
  if (t.old > 0 && o > g + 30) return `You would be about ${round((o - g) * FT)} feet underground here, so the view has risen.`;
  return '';
}
function tell() {
  const { near, years, exact } = timeAt(S.u), m = MOMENTS[near]; slider.value = Math.round(S.u * 1000); const when = exact ? m.label : spell(years); $('date').innerHTML = near === MOMENTS.length - 1 && exact ? 'Today' : `<span>${m.place ?? name}, </span>${when[0].toLowerCase()}${when.slice(1)}`; slider.setAttribute('aria-valuetext', `${when}: ${m.title}`);
  if (tell.at === near) return; tell.at = near; $('momentTitle').textContent = m.title; $('tell').classList.toggle('now', !m.years); $('momentText').textContent = m.text; $('momentWhy').lastElementChild.textContent = m.why; $('ticks').childNodes.forEach((b, i) => b.setAttribute('aria-pressed', i === near));
}
function choose(id) {
  S.pick = id; const m = LANDMARKS.find((x) => x.id === id), c = $('card'); c.hidden = !m; wake(); if (!m) return;
  c.innerHTML = `<button class="shut" type="button" aria-label="Close">×</button><h2>${m.name}</h2><p class="what">${m.what}</p><h3>Why does it look like that?</h3><p>${m.why}</p><h3>Look for</h3><p>${m.look}</p>${m.photo ? figure(m.photo) : ''}<dl>${m.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  c.scrollTop = 0; c.querySelector('.shut').onclick = () => { choose(null); labels.get(id).focus({ preventScroll: true }); };
}
function setPlaying(on) { S.playing = on; $('play').classList.toggle('on', on); $('play').setAttribute('aria-label', on ? 'Pause' : $('play').dataset.say); if (on) { choose(null); wake(); } }
/** Lets the water out of the lake, or back in. */
function drain(on) { S.drainTo = on ? 1 : 0; if (still) S.drain = S.drainTo; const d = VIEWS[S.view].drain; if (d) $('drain').textContent = on ? d.undo : d.name; if (LANDMARKS.find((m) => m.id === S.pick)) choose(null); wake(); }
function setU(u) { S.u = clamp(u, 0, 1); tell(); wake(); }
function stand(id) {
  const v = VIEWS[id], from = land && now && { ...now, p: [now.p[0], now.p[1] + lift, now.p[2]] }; S.view = id; S.drain = 0; drain(false); Object.assign(S, { x: W < 700 ? v.narrow ?? 0 : 0, y: v.high ?? 0, zoom: 1, az: 0, el: 0, split: v.split ?? 0 }); choose(null); hold();
  if (from && !still) S.fly = { from, t: 0, long: 2.4 }; $('viewSay').textContent = v.say; $('views').childNodes.forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
  if (v.photo) { if (!img.src.endsWith(`${v.photo}.webp`)) img.src = photoUrl(v.photo); img.alt = PHOTOS[v.photo].alt; img.style.width = `${v.size[0]}px`; img.style.height = `${v.size[1]}px`; $('stageCredit').innerHTML = creditHtml(v.photo); } wake();
}

// ---- hands ----
/** Which view shows a landmark clear of the headline and of its card, and how far to turn, tilt and back off there. */
function clearView(m) {
  const { t } = timeAt(1), was = [now, lift, { ...S }], [x, z] = place(m.at), y = land.groundAt(x, z) + m.up, slim = W < 760, box = stage.getBoundingClientRect(), told = $('tell').getBoundingClientRect(), at = land.camera.position.clone();
  const clear = () => { aim(pose(S.view), t); at.set(x, y, z).project(land.camera); const X = (at.x + 1) / 2 * W, Y = (1 - at.y) / 2 * H; return at.z < 1 && X > 60 && X < (slim ? W - 50 : W * 0.68) && Y > (slim ? 120 : 150) && Y < (slim ? innerHeight * 0.4 : H - 60) && !(X < told.right - box.left + 20 && Y > told.top - box.top - 20); };
  let out = null; S.u = 1; S.fly = null;
  for (const id of m.views) {
    const v = VIEWS[id]; Object.assign(S, { view: id, x: W < 700 ? v.narrow ?? 0 : 0, y: v.high ?? 0, zoom: 1, az: 0, el: 0 }); hold(); if (!v.orbit) { if (clear()) { out = { view: id }; break; } continue; }
    const first = m.from == null ? 0 : (m.from - v.orbit.az + 540) % 360 - 180;
    for (const [zoom, el] of [[1, 0], [1, 14], [0.85, 24], [0.75, 34]]) { for (let k = 0; k <= 30 && !out; k++) { Object.assign(S, { zoom, el, az: first + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 5 }); hold(); if (clear()) out = { view: id, zoom, el, az: S.az }; } if (out) break; }
    if (out) break;
  }
  Object.assign(S, was[2]); aim(was[0], t); [now, lift] = was; return out ?? { view: m.views[0] };
}
/** From the photographs below the stage: go to where this landmark can be seen today, and open its card. */
function find(id) {
  if (!land || !now) return; const m = LANDMARKS.find((x) => x.id === id), { view, ...turn } = m.under ? { view: m.views[0] } : clearView(m);
  setPlaying(false); gliding++; setU(1); stand(view); Object.assign(S, turn); if (m.under) drain(true); choose(id);
  scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); $('card').querySelector('.shut').focus({ preventScroll: true });
}
for (const b of document.querySelectorAll('[data-find]')) b.onclick = () => find(b.dataset.find);
$('drain').onclick = () => drain(!S.drainTo);
for (const [id, v] of Object.entries(VIEWS)) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.textContent = v.name; b.onclick = () => stand(id); $('views').append(b); }
MOMENTS.forEach((m) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m.tick; b.style.left = `${m.u * 100}%`; b.onclick = () => { setPlaying(false); glide(m.u); }; $('ticks').append(b); });
let gliding = 0; function glide(to) { if (still) return setU(to); const from = S.u, t0 = performance.now(), long = 500 + Math.abs(to - from) * 2600, me = ++gliding; (function step(ms) { if (me !== gliding) return; const f = clamp((ms - t0) / long, 0, 1); setU(mix(from, to, ease(f))); if (f < 1) requestAnimationFrame(step); })(t0); }
slider.oninput = () => { gliding++; setPlaying(false); setU(slider.value / 1000); };
$('play').onclick = () => { gliding++; if (!S.playing && S.u > 0.98) S.u = 0; setPlaying(!S.playing); tell(); };
const fingers = new Map(); let moved = 0, gap = 0;
function look(dx, dy) { const v = VIEWS[S.view]; if (v.orbit) { S.az -= dx * 0.22; S.el += dy * 0.16; } else { S.x -= dx / now.f; S.y += dy / now.f; } hold(); wake(); }
function zoom(by, X = W / 2, Y = H / 2) { const v = VIEWS[S.view], z = S.zoom; S.zoom *= by; hold(); if (!v.orbit) { const f1 = now.f, f2 = f1 * S.zoom / z; S.x += (X - W / 2) * (1 / f1 - 1 / f2); S.y -= (Y - H / 2) * (1 / f1 - 1 / f2); hold(); } wake(); }
canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; gap = 0; };
canvas.onpointermove = (e) => { const p = fingers.get(e.pointerId); if (!p || !now) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; fingers.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (fingers.size === 1) look(dx, dy); else { const [a, b] = [...fingers.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]), r = stage.getBoundingClientRect(); if (gap) zoom(g / gap, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); gap = g; } };
canvas.onpointerup = canvas.onpointercancel = (e) => { fingers.delete(e.pointerId); gap = 0; if (moved < 5 && S.pick) choose(null); };
// Scrolling always moves the page. Only a pinch zooms (browsers report it as a wheel with Ctrl held, which also gives mouse users Ctrl or Cmd and the wheel). Safari on a Mac has its own events for it
stage.addEventListener('wheel', (e) => { if (e.target.closest('.card') || !(e.ctrlKey || e.metaKey)) return; e.preventDefault(); const r = stage.getBoundingClientRect(); zoom(Math.exp(-clamp(e.deltaY, -40, 40) * 0.01), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
let pinch = 1; if (!('ontouchstart' in window)) for (const kind of ['gesturestart', 'gesturechange']) stage.addEventListener(kind, (e) => { if (e.target.closest('.card')) return; e.preventDefault(); if (kind === 'gesturestart') { pinch = 1; return; } const r = stage.getBoundingClientRect(); zoom(e.scale / pinch, e.clientX - r.left, e.clientY - r.top); pinch = e.scale; });
canvas.onkeydown = (e) => { const s = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (s) { look(...s); e.preventDefault(); } else if (e.key === '+' || e.key === '=') zoom(1.2); else if (e.key === '-') zoom(1 / 1.2); };
const drawWipe = (e) => { const r = stage.getBoundingClientRect(); S.wipeTo = null; S.split = clamp((e.clientX - r.left) / r.width, 0.03, 0.97); wake(); };
wipe.onpointerdown = (e) => { wipe.setPointerCapture(e.pointerId); wipe.onpointermove = drawWipe; }; wipe.onpointerup = wipe.onpointercancel = () => { wipe.onpointermove = null; };
wipe.onkeydown = (e) => { const s = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key]; if (s) { S.split = clamp(S.split + s, 0.03, 0.97); wake(); e.preventDefault(); } };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.pick) choose(null); });

function size() { const r = stage.getBoundingClientRect(); W = r.width; H = r.height; if (!land) { hold(); now = pose(S.view); putPhoto(); return; } land.resize(W, H, Math.min(devicePixelRatio, W < 700 ? 2 : W * H * devicePixelRatio ** 2 > 5e6 ? 1.35 : 2)); hold(); wake(); }
new ResizeObserver(size).observe(stage);

size(); stand(S.view); tell(); S.split = 1; size();
try {
  land = await createLand(canvas, { base: `${base}terrain/${park}`, history, phone: innerWidth < 760 || matchMedia('(pointer: coarse)').matches }); if (FALLS.length) land.addFalls(FALLS);
  size(); stage.classList.add('ready'); S.wipeTo = VIEWS[S.view].split ?? 0; if (still) { S.split = S.wipeTo; S.wipeTo = null; } wake();
  if (query.get('p')) choose(query.get('p'));
} catch (e) { console.error(e); stage.classList.add('nodraw'); $('viewSay').textContent = 'The drawing could not load here, so this is the photograph. Everything below still works.'; }
keepOffline(Object.keys(PHOTOS).map(photoUrl));
Object.assign(window, { __wayside: { S, land, setU, stand, choose, drain, wake, timeAt, get now() { return now; } } });
}
