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
const pics = $('.pics'); let turn = 0;
async function open(f) {
  const { says, lead } = f ?? OPENING, p = park[lead], mine = ++turn;
  $('.say h1').textContent = says; $('.say b').textContent = `${p.name}, ${p.state}`; $('.say span').textContent = p.why; const go = $('.say .go'); go.hidden = !p.guide; if (p.guide) { go.href = `./${p.guide}`; go.textContent = `Open the ${p.name} guide`; } $('.open .by').innerHTML = creditHtml(lead);
  const img = new Image(); img.src = opening(lead); img.alt = PHOTOS[lead].alt;
  try { await img.decode(); } catch { /* shown when it arrives */ }
  if (mine !== turn) return; // another was chosen while this one loaded
  pics.append(img); img.getBoundingClientRect(); img.classList.add('on');
  const old = $$('img', pics).slice(0, -1); old.forEach((o) => { o.alt = ''; }); setTimeout(() => old.forEach((o) => o.remove()), 900);
}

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
  at.by = b.dataset.force; at.find = $('.find input').value = ''; show(); if (at.by !== 'pinned') open(force[at.by]); toList(); middle($('.forces'), b);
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
  big.showModal();
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-see]'); if (b) see(b.dataset.see); });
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
show(); if (at.by) middle($('.forces'), $(`[data-force="${at.by}"]`)); addEventListener('load', () => keepOffline(['./us-relief.webp']));
