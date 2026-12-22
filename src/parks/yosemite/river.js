// The walk: the Merced's bed from Little Yosemite Valley to Happy Isles, drawn from its measured heights, with a marker to drag.
import profile from './river-profile.js';
import { WALK } from './content.js';

const FT = 3.28084, LONG = profile.at(-1)[0], LOW = 1190, HIGH = 1930;
export const heightAt = (s) => { let i = 1; while (i < profile.length - 1 && profile[i][0] < s) i++; const [a, b] = [profile[i - 1], profile[i]], f = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0] || 1))); return a[1] + (b[1] - a[1]) * f; };

export function startRiver({ figure }) {
  const $ = (id) => document.getElementById(id), c = $('profile'), g = c.getContext('2d'); let at = 0, s = 0;
  $('walkTitle').textContent = WALK.title; $('walkIntro').textContent = WALK.intro; $('walkLinks').innerHTML = WALK.links.map(([t, u]) => `<a href="${u}">${t}</a>`).join(' ');
  WALK.stops.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.onclick = () => { s = p.s; pick(i); }; $('stops').append(b); });
  // walked uphill, so the start (Happy Isles) is on the left and the river runs down toward it. The page goes on below in the color of the
  // rock, so the river's bed is the top edge of the ground. PAD leaves room for the height above the marker.
  const PAD = 64, X = (m) => (LONG - m) / LONG * c.clientWidth, Y = (y) => { const h = c.clientHeight; return h - 14 - (y - LOW) / (HIGH - LOW) * (h - 14 - PAD); };
  function pick(i) { at = i; const p = WALK.stops[i]; $('stop').innerHTML = `<div><h3>${p.name}</h3><p>${p.text}</p></div>${p.photo ? figure(p.photo) : ''}`; $('stops').childNodes.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); if (k === i) { const t = $('stops'); t.scrollLeft = b.offsetLeft - t.offsetLeft - (t.clientWidth - b.offsetWidth) / 2; } }); c.setAttribute('aria-valuenow', i + 1); c.setAttribute('aria-valuetext', p.name); draw(); }
  function draw() {
    const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio); if (!w) return; c.width = w * r; c.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
    const path = () => { g.beginPath(); profile.forEach(([m, y], i) => g[i ? 'lineTo' : 'moveTo'](X(m), Y(y))); }, ink = '#17382c', press = '#a83c10';
    path(); g.lineTo(0, h); g.lineTo(w, h); g.closePath(); g.fillStyle = '#ebe5da'; g.fill();
    path(); g.strokeStyle = '#3f8198'; g.lineWidth = 4; g.lineJoin = g.lineCap = 'round'; g.stroke();
    WALK.stops.forEach((p, i) => { if (i === at) return; g.beginPath(); g.arc(X(p.s), Y(heightAt(p.s)), 6, 0, 7); g.fillStyle = ink; g.fill(); g.strokeStyle = '#fbfcf8'; g.lineWidth = 2; g.stroke(); });
    const x = X(s), y = Y(heightAt(s)); g.strokeStyle = press; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 34); g.stroke(); g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = press; g.fill(); g.strokeStyle = '#fbfcf8'; g.lineWidth = 3; g.stroke();
    const words = `${(Math.round(heightAt(s) * FT / 10) * 10).toLocaleString('en-US')} feet above the sea`; g.font = "600 15px 'Instrument Sans Variable', sans-serif"; const tw = g.measureText(words).width + 28, tx = Math.min(w - tw - 10, Math.max(10, x - tw + 20)); g.beginPath(); g.roundRect(tx, y - 62, tw, 30, 15); g.fillStyle = ink; g.fill(); g.fillStyle = '#fff'; g.fillText(words, tx + 14, y - 42);
    // the picture's shape changes with the screen, so how much it exaggerates does too
    const steep = ((h - 14 - PAD) / (HIGH - LOW)) / (w / LONG); $('steeper').textContent = `about ${Math.round(steep * 2) / 2}`;
  }
  const drag = (e) => { const r = c.getBoundingClientRect(); s = Math.min(LONG, Math.max(0, LONG - (e.clientX - r.left) / r.width * LONG)); let b = 0; WALK.stops.forEach((p, i) => { if (Math.abs(p.s - s) < Math.abs(WALK.stops[b].s - s)) b = i; }); if (b !== at) pick(b); else draw(); };
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); c.onpointermove = drag; drag(e); }; c.onpointerup = c.onpointercancel = () => { c.onpointermove = null; };
  c.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { const i = Math.min(WALK.stops.length - 1, Math.max(0, at + d)); s = WALK.stops[i].s; pick(i); e.preventDefault(); } };
  s = WALK.stops[2].s; pick(2); new ResizeObserver(draw).observe(c); document.fonts?.ready.then(draw);
}
