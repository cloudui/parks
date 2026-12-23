// The front page's HTML, written at build time by site.js, so the parks are there before any script runs. front.js only adds the behavior.
import { FORCES, OPENING, PARKS } from './content.js';
import { PHOTOS } from './photos.js';
import { SIZE, AT, LINES } from './map.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const small = (id) => `./parks/${id}-640.webp`, large = (id) => `./parks/${id}.webp`, opening = (id) => `./parks/${id}-open.webp`;
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.6-6 4.6z"/></svg>';
const byName = Object.fromEntries(PARKS.map((p) => [p.id, p]));
// parks with a guide come first, then by name
const ORDER = [...PARKS].sort((a, b) => !!b.guide - !!a.guide || a.name.localeCompare(b.name));

export function openingHtml() {
  const p = byName[OPENING.lead], c = PHOTOS[p.id], about = (q) => `<b>${q.name}, ${q.state}</b><span>${q.why}</span>`;
  // the other pictures' words lie unseen under the first, so the block is as tall as the longest and the headline holds still as they take turns
  const room = OPENING.next.map((id) => `<p class="room" aria-hidden="true">${about(byName[id])}</p>`).join('');
  return `<section class="open" aria-label="Opening picture">
        <div class="pics"><img class="on" src="${opening(p.id)}" alt="${esc(c.alt)}" fetchpriority="high" /></div>
        <div class="say"><h1>${OPENING.says}</h1><div class="about"><p>${about(p)}</p>${room}</div><a class="go" href="./${p.guide}">Open the ${p.name} guide</a></div>
        <p class="turns"><button type="button" aria-label="Pause the pictures"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="stop" d="M8.5 5.5v13M15.5 5.5v13"/><path class="play" d="M8 5v14l11-7z"/></svg></button><span>1 of ${OPENING.next.length + 1}</span></p>
        <p class="by">${creditHtml(p.id)}</p>
      </section>`;
}
// A park's photograph. It opens the guide where there is one, and a larger copy of itself where there is not.
export const seeHtml = (p, sizes, more = '') => {
  const c = PHOTOS[p.id], img = `<img src="${small(p.id)}" srcset="${small(p.id)} 640w, ${large(p.id)} 1400w" sizes="${sizes}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}"${more} />`;
  return p.guide ? `<a class="see" href="./${p.guide}" aria-label="${esc(p.name)}: open the guide">${img}</a>` : `<button type="button" class="see" data-see="${p.id}" aria-label="${esc(p.name)}: larger picture">${img}</button>`;
};
export const creditHtml =(id) => { const c = PHOTOS[id]; return `Photo: <a href="${esc(c.source)}">${esc(c.by)}</a>, ${c.url ? `<a href="${esc(c.url)}">${esc(c.license)}</a>` : 'public domain'}`; };

export function parksHtml() {
  const force = (f) => `<button type="button" data-force="${f.id}" aria-pressed="false">${f.name}</button>`;
  const card = (p) => { const c = PHOTOS[p.id]; return `<li class="park" id="p-${p.id}" style="--r:${(c.w / c.h).toFixed(3)}">${seeHtml(p, '(max-width: 760px) 100vw, 34vw', ' loading="lazy" decoding="async"')}<div class="words"><h3>${p.name}</h3><button type="button" class="pin" data-pin="${p.id}" aria-pressed="false" aria-label="Pin ${esc(p.name)}">${PIN}</button><p class="state">${p.state}</p><p class="why">${p.why}</p>${p.guide ? `<a class="ready" href="./${p.guide}">Open the guide</a>` : ''}</div></li>`; };
  const dot = (p) => { const [x, y] = AT[p.id]; return `<button type="button" class="dot" data-dot="${p.id}" style="left:${(x / SIZE[0] * 100).toFixed(2)}%;top:${(y / SIZE[1] * 100).toFixed(2)}%" aria-label="${esc(p.name)}, ${esc(p.state)}"><span>${p.name}</span></button>`; };
  return `<div class="bar" id="parks">
        <div class="forces" role="group" aria-label="What shaped it"><button type="button" data-force="" aria-pressed="true">All parks</button><span class="shaped" aria-hidden="true">Shaped by</span>${FORCES.map(force).join('')}<button type="button" data-force="pinned" class="yours" aria-pressed="false" hidden>Your parks</button></div>
        <div class="tools"><label class="find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input type="search" placeholder="Park or state" aria-label="Search by park or state" autocomplete="off" /></label><div class="views" role="group" aria-label="Show as"><button type="button" data-view="photos" aria-pressed="true">Photos</button><button type="button" data-view="map" aria-pressed="false">Map</button></div></div>
      </div>
      <section class="list">
        <h2 id="count" aria-live="polite">All ${PARKS.length} national parks</h2>
        <p class="none" hidden></p>
        <ul class="wall">${ORDER.map(card).join('')}</ul>
        <div class="mapview" hidden><div class="scroll"><div class="map" style="aspect-ratio:${SIZE.join('/')}"><img src="./us-relief.webp" alt="" loading="lazy" /><svg viewBox="0 0 ${SIZE.join(' ')}" aria-hidden="true"><path d="${LINES}" /></svg>${PARKS.map(dot).join('')}</div></div><aside class="chosen" aria-live="polite"></aside></div>
      </section>
      <dialog class="big" aria-label="Park"></dialog>`;
}
