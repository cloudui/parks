// The front page: choosing what shaped a park, searching, pinning, and the map. The HTML is already there (html.js).
import { FORCES, OPENING, PARKS } from './content.js';
import { PHOTOS } from './photos.js';
import { small, large, opening, creditHtml } from './html.js';
import { keepOffline } from '../offline.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const park = Object.fromEntries(PARKS.map((p) => [p.id, p])), force = Object.fromEntries(FORCES.map((f) => [f.id, f]));
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036fʻ‘’'.]/g, '').replace(/[–-]/g, ' ').toLowerCase();
const text = Object.fromEntries(PARKS.map((p) => [p.id, plain(`${p.name} ${p.state}`)]));
const KEY = 'wayside-parks', load = () => { try { return JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem('geodex-parks') /* the site's first name */) ?? []; } catch { return []; } };
const pins = new Set(load().filter((id) => park[id])), at = { by: '', find: '', view: 'photos', dot: OPENING.lead };

// ---- the opening picture ----
// With no group chosen, the pictures in ROUND take turns. `own` is false while a group's picture is up instead.
const ROUND = [OPENING.lead, ...OPENING.next], STAY = 7000, pics = $('.pics'), go = $('.say .go'), turns = $('.turns');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = $('.open'), said = $('.about p');
const now = { turn: 0, spot: 0, own: true, paused: calm || !!navigator.connection?.saveData, seen: true, held: false, timer: 0 }; // reduced motion and data saving start paused
// A group's picture, at once. Or, with no group, the round's picture at `spot`: when the timer asks (`wait`), nothing changes until it has loaded.
async function open(f, spot = 0, wait = false) {
  const lead = f ? f.lead : ROUND[spot], p = park[lead], mine = ++now.turn, more = !f && !p.guide && force[p.by[0]];
  const words = () => {
    $('.say h1').textContent = (f ?? OPENING).says; $('b', said).textContent = `${p.name}, ${p.state}`; $('span', said).textContent = p.why; $('.by', hero).innerHTML = creditHtml(lead); hero.classList.remove('turning');
    // a park with no guide yet leads to the other parks shaped the same way
    go.hidden = !p.guide && !more; go.classList.toggle('more', !p.guide);
    if (p.guide) { go.href = `./${p.guide}`; go.textContent = `Open the ${p.name} guide`; } else if (more) { go.href = `#${more.id}`; go.textContent = `Parks ${more.says[0].toLowerCase()}${more.says.slice(1)}`; }
    now.own = !f; if (!f) now.spot = spot; turns.hidden = !!f; $('span', turns).textContent = `${now.spot + 1} of ${ROUND.length}`;
  };
  const img = new Image(); img.src = opening(lead); img.alt = PHOTOS[lead].alt;
  if (!wait) words();
  let ok = true; try { await img.decode(); } catch { ok = false; /* a group's picture is shown when it arrives */ }
  if (mine !== now.turn || (wait && !(ok && going()))) return; // another was chosen while this one loaded, or the turns stopped
  if (wait) { if (!calm) { hero.classList.add('turning'); await new Promise((r) => setTimeout(r, 300)); if (mine !== now.turn) return; } words(); }
  pics.append(img); img.getBoundingClientRect(); img.classList.add('on');
  const old = $$('img', pics).slice(0, -1); old.forEach((o) => { o.alt = ''; }); setTimeout(() => old.forEach((o) => o.remove()), 900);
}
// The turns stop where they would be a nuisance or a waste: off screen, behind the larger picture, or with the pointer on the button they would change.
const going = () => now.own && !now.paused && now.seen && !now.held && !document.hidden && !$('.big').open;
function arm() {
  clearTimeout(now.timer); if (!going()) return; const next = (now.spot + 1) % ROUND.length;
  new Image().src = opening(ROUND[next]); // fetched while this one is up, and only one ahead
  now.timer = setTimeout(async () => { await open(null, next, true); arm(); }, STAY);
}
function pause(on) { now.paused = on; turns.classList.toggle('paused', on); $('button', turns).setAttribute('aria-label', on ? 'Play the pictures' : 'Pause the pictures'); arm(); }
$('button', turns).addEventListener('click', () => pause(!now.paused));
for (const [on, off] of [['pointerenter', 'pointerleave'], ['focus', 'blur']]) { go.addEventListener(on, () => { now.held = true; arm(); }); go.addEventListener(off, () => { now.held = false; arm(); }); }
document.addEventListener('visibilitychange', arm);
new IntersectionObserver(([e]) => { now.seen = e.isIntersecting; arm(); }, { threshold: 0.35 }).observe(hero);
go.addEventListener('click', (e) => { if (!go.classList.contains('more')) return; e.preventDefault(); const b = $(`.forces [data-force="${go.hash.slice(1)}"]`); b.click(); b.focus({ preventScroll: true }); scrollTo({ top: hero.offsetHeight }); });

// slides a strip sideways until one thing in it is in the middle, without moving the page
const middle = (strip, el) => { const a = strip.getBoundingClientRect(), b = el.getBoundingClientRect(); strip.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: 'instant' }); };

// ---- which parks show ----
const wall = $('.wall'), none = $('.none'), count = $('#count');
const shown = (p) => (!at.by || (at.by === 'pinned' ? pins.has(p.id) : p.by.includes(at.by))) && plain(at.find).split(' ').every((w) => text[p.id].includes(w));
function show() {
  const ids = new Set(PARKS.filter(shown).map((p) => p.id)), n = ids.size;
  $$('.park', wall).forEach((li) => { li.hidden = !ids.has(li.id.slice(2)); }); $$('.dot').forEach((d) => d.classList.toggle('off', !ids.has(d.dataset.dot)));
  const f = force[at.by], parks = n === 1 ? 'park' : 'parks';
  count.textContent = at.find ? `${n} ${parks} for “${at.find}”` : f ? `${n} ${parks} ${f.says[0].toLowerCase()}${f.says.slice(1)}` : at.by === 'pinned' ? `Your ${n === 1 ? 'park' : `${n} parks`}` : `All ${n} national parks`;
  none.hidden = n > 0; if (!n) none.textContent = at.by === 'pinned' && !at.find ? 'Nothing pinned yet. Use the bookmark beside a park’s name.' : 'No park matches. Try a state, such as Utah, or choose “All parks”.';
  $$('[data-force]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.force === at.by)); $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === at.view));
  wall.hidden = at.view === 'map'; $('.mapview').hidden = at.view !== 'map';
  if (at.view === 'map') { if (n && !ids.has(at.dot)) at.dot = f?.lead && ids.has(f.lead) ? f.lead : [...ids][0]; choose(at.dot); }
  drawPins();
  history.replaceState(null, '', [at.by, at.view === 'map' ? 'map' : ''].filter(Boolean).join('-') ? `#${[at.by, at.view === 'map' ? 'map' : ''].filter(Boolean).join('-')}` : location.pathname + location.search);
}
// once the page is scrolled past the opening picture, a new choice starts again from the top of the list
const toList = () => { const bar = $('.bar'); if (bar.getBoundingClientRect().top <= 1) scrollTo({ top: $('.open').offsetHeight, behavior: 'instant' }); };

$('.forces').addEventListener('click', (e) => {
  const b = e.target.closest('[data-force]'); if (!b) return;
  at.by = b.dataset.force; at.find = $('.find input').value = ''; show(); if (at.by !== 'pinned') { open(force[at.by]); arm(); } toList(); middle($('.forces'), b);
});
$('.find input').addEventListener('input', (e) => { at.find = e.target.value.trim(); if (at.find && at.by) at.by = ''; show(); });
$('.find input').addEventListener('focus', () => { const y = $('.open').offsetHeight; if (scrollY < y) scrollTo({ top: y }); });
$('.views').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (!b) return; at.view = b.dataset.view; show(); const y = $('.open').offsetHeight; if (scrollY < y - 1) scrollTo({ top: y }); else toList(); });

// ---- pins, kept on this device ----
function drawPins() {
  $$('[data-pin]').forEach((b) => { const on = pins.has(b.dataset.pin); b.setAttribute('aria-pressed', on); }); $$('.dot').forEach((d) => d.classList.toggle('pinned', pins.has(d.dataset.dot)));
  const y = $('.yours'); y.hidden = !pins.size && at.by !== 'pinned'; y.textContent = `Your parks (${pins.size})`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pin]'); if (!b) return; const id = b.dataset.pin;
  pins.has(id) ? pins.delete(id) : pins.add(id); try { localStorage.setItem(KEY, JSON.stringify([...pins])); } catch { /* private window: pins last until it closes */ }
  if (at.by === 'pinned') show(); else drawPins();
});

// ---- one park, up close ----
const words = (p) => `<h2>${p.name}</h2><p class="state">${p.state}</p><p class="why">${p.why}</p><div class="do">${p.guide ? `<a class="go" href="./${p.guide}">Open the guide</a>` : '<span class="soon">No guide yet</span>'}<button type="button" class="pin" data-pin="${p.id}" aria-pressed="${pins.has(p.id)}" aria-label="Pin ${p.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.6-6 4.6z"/></svg><i></i></button></div>`;
const big = $('.big');
function see(id) {
  const p = park[id], c = PHOTOS[id];
  big.setAttribute('aria-label', p.name); big.innerHTML = `<img src="${large(id)}" width="${c.w}" height="${c.h}" alt="${c.alt.replace(/"/g, '&quot;')}" /><div class="side">${words(p)}${p.by.length ? `<p class="also">Shaped by ${p.by.map((b) => `<button type="button" data-go="${b}">${force[b].name.toLowerCase()}</button>`).join(' and ').replace(' and ', p.by.length > 2 ? ', ' : ' and ')}</p>` : ''}<p class="credit">${creditHtml(id)}</p></div><button type="button" class="close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg></button>`;
  big.showModal(); arm();
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-see]'); if (b) see(b.dataset.see); });
big.addEventListener('close', arm);
big.addEventListener('click', (e) => { if (e.target === big || e.target.closest('.close')) big.close(); const g = e.target.closest('[data-go]'); if (g) { big.close(); $(`.forces [data-force="${g.dataset.go}"]`).click(); } });

// ---- the map ----
function choose(id, slide = true) {
  at.dot = id; const p = park[id], c = PHOTOS[id]; $$('.dot').forEach((d) => d.classList.toggle('on', d.dataset.dot === id));
  $('.chosen').innerHTML = `<button type="button" class="see" data-see="${id}" aria-label="${p.name}: larger picture"><img src="${small(id)}" srcset="${small(id)} 640w, ${large(id)} 1400w" sizes="400px" width="${c.w}" height="${c.h}" alt="${c.alt.replace(/"/g, '&quot;')}" /></button>${words(p)}`;
  if (slide) middle($('.scroll'), $(`[data-dot="${id}"]`));
}
$('.map').addEventListener('click', (e) => { const d = e.target.closest('.dot'); if (d) choose(d.dataset.dot, false); });

// ---- start: an address such as #ice or #volcano-map opens there ----
const hash = location.hash.slice(1).split('-'); if (hash.includes('map')) at.view = 'map'; const f0 = hash.find((h) => force[h] || h === 'pinned'); if (f0) { at.by = f0; if (force[f0]) open(force[f0]); }
show(); pause(now.paused); if (at.by) middle($('.forces'), $(`[data-force="${at.by}"]`)); addEventListener('load', () => keepOffline(['./us-relief.webp']));
