// Quick checks on what the site says and shows, without a browser: node scripts/check.mjs (about a second). Run it before every commit.
// It cannot tell whether a fact is true. It catches the ways a true fact goes wrong later: a page and its record drifting apart, a missing
// credit, a height that disagrees with the ground it is drawn on.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SOURCES } from '../src/record/sources.js';
import { CORRECTIONS } from '../src/record/corrections.js';
import * as Y from '../src/parks/yosemite/content.js';
import * as C from '../src/parks/crater-lake/content.js';
import { ORIGIN as Y0 } from '../src/parks/yosemite/history.js';
import { ORIGIN as C0 } from '../src/parks/crater-lake/history.js';
import * as S from '../src/parks/shenandoah/content.js';
import * as B from '../src/parks/bryce-canyon/content.js';
import { ORIGIN as S0 } from '../src/parks/shenandoah/history.js';
import { ORIGIN as B0 } from '../src/parks/bryce-canyon/history.js';
import { fillLake } from '../src/parks/crater-lake/lake.js';
import profile from '../src/parks/yosemite/river-profile.js';
import { PAGES } from '../site.js';
import { PARKS, FORCES, OPENING } from '../src/front/content.js';
import { PHOTOS as PARK_PHOTOS } from '../src/front/photos.js';
import { AT, SIZE } from '../src/front/map.js';

const bad = []; let n = 0; const ok = (is, what) => { n++; if (!is) bad.push(what); };
const root = new URL('../', import.meta.url).pathname, read = (p) => readFileSync(root + p, 'utf8');

// ---- pages and photographs ----
for (const f of Object.keys(PAGES)) { ok(existsSync(root + f), `${f} is listed in site.js but missing`); if (existsSync(root + f)) for (const m of ['head', 'band']) ok(read(f).includes(`<!-- ${m} -->`), `${f} has no <!-- ${m} --> marker`); }
const GUIDES = { yosemite: Y, 'crater-lake': C, shenandoah: S, 'bryce-canyon': B }, CREDITS = Object.assign({}, ...Object.values(GUIDES).map((G) => G.PHOTOS)); ok(Object.keys(CREDITS).length === Object.values(GUIDES).reduce((n, G) => n + Object.keys(G.PHOTOS).length, 0), 'two parks have a photo of the same name');
for (const [id, p] of Object.entries(CREDITS)) { ok(existsSync(`${root}public/photos/${id}.webp`), `photo ${id} missing`); for (const k of p.drawn ? ['alt', 'source'] : ['alt', 'by', 'date', 'license', 'url', 'source']) ok(p[k], `photo ${id} has no ${k}`); }
for (const [g, G] of Object.entries(GUIDES)) for (const id of G.SIGHTS.list) { const m = G.LANDMARKS.find((x) => x.id === id); ok(m?.ask?.endsWith('?') && m.photo && m.ask.length < 60, `${g}: ${id} is shown below the stage without a question or a photo`); }
for (const f of readdirSync(`${root}public/photos`)) ok(CREDITS[f.replace('.webp', '')], `photos/${f} has no credit in content.js`);
for (const G of Object.values(GUIDES)) { const used = [...G.LANDMARKS, ...G.QUESTIONS, ...(G.WALK?.stops ?? []), ...Object.values(G.VIEWS)].map((x) => x.photo).filter(Boolean); for (const id of used) ok(G.PHOTOS[id], `photo ${id} is used but not described`); for (const id of Object.keys(G.PHOTOS)) ok(used.includes(id), `photo ${id} is described but not used`); }

// ---- the front page: every park has a source, a place on the map, and a credited photograph in each size ----
const forces = new Set(FORCES.map((f) => f.id)), leads = new Set([OPENING.lead, ...OPENING.next, ...FORCES.map((f) => f.lead)]); ok(new Set(PARKS.map((p) => p.id)).size === PARKS.length, 'a park is listed twice');
for (const p of PARKS) {
  const c = PARK_PHOTOS[p.id], [x, y] = AT[p.id] ?? []; ok(SOURCES[`park-${p.id}`] || p.guide, `${p.name} has no source`); ok(p.by.every((b) => forces.has(b)), `${p.name} is in a group that does not exist`); ok(x > 0 && y > 0 && x < SIZE[0] && y < SIZE[1], `${p.name} is not on the map: run scripts/us-map.mjs`);
  ok(p.why.length <= 130 && /[.]$/.test(p.why), `${p.name}: the reason is too long, or does not end in a period`); if (p.guide) ok(PAGES[`${p.guide}.html`], `${p.name} links to a guide that does not exist`);
  for (const k of ['title', 'alt', 'by', 'license', 'source', 'w', 'h']) ok(c?.[k], `${p.name}: photo has no ${k}`); ok(/^(CC0|CC BY|Public domain)/.test(c?.license), `${p.name}: the photo license is not one we may use`); if (/^CC BY/.test(c?.license)) ok(c.url, `${p.name}: photo has no license link`);
  for (const f of [`${p.id}.webp`, `${p.id}-640.webp`, ...(leads.has(p.id) ? [`${p.id}-open.webp`] : [])]) ok(existsSync(`${root}public/parks/${f}`), `public/parks/${f} is missing: run scripts/park-photos.mjs`);
}
for (const f of FORCES) { ok(PARKS.find((p) => p.id === f.lead)?.by.includes(f.id), `${f.name} opens on a park that is not in it`); }

// ---- the record: every source cited exists, every source listed is cited ----
const facts = readdirSync(`${root}docs/facts`).map((f) => read(`docs/facts/${f}`)).join('\n'), cited = new Set([...facts.matchAll(/\[([a-z0-9-]+)\](?!\()/g)].map((m) => m[1]));
for (const k of cited) ok(SOURCES[k], `docs/facts cites [${k}], which is not in src/record/sources.js`);
for (const k of Object.keys(SOURCES)) ok(cited.has(k), `source ${k} is listed but nothing in docs/facts cites it`);
CORRECTIONS.forEach((c, i) => { for (const k of ['date', 'where', 'was', 'now', 'why']) ok(c[k], `correction ${i} has no ${k}`); if (i) ok(c.date <= CORRECTIONS[i - 1].date, `corrections are not newest first at ${c.date}`); });

// ---- the time slider ----
for (const [id, { MOMENTS }] of Object.entries(GUIDES)) MOMENTS.forEach((m, i) => { if (i) { ok(m.u > MOMENTS[i - 1].u, `${id}: moment ${i} is out of order`); ok(m.years < MOMENTS[i - 1].years, `${id}: moment ${i} is not later than the one before`); } });

// ---- heights in the text against the ground the drawing uses ----
function land(id, origin) {
  const buf = gunzipSync(readFileSync(`${root}public/terrain/${id}.bin`)), len = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + len)), L = {}; let at = 4 + len; ok(JSON.stringify(head.origin) === JSON.stringify(origin), `${id}: history.js and the terrain file have different origins`);
  for (const g of head.layers) { const N = g.w * g.h, v = new Float32Array(N); for (let j = 0, up = 0, k = 0; j < g.h; j++) for (let i = 0, p = up; i < g.w; i++, k++) { p = (p + buf[at + k] + (buf[at + N + k] << 8)) & 65535; if (!i) up = p; v[k] = head.base + p * head.step; } at += 2 * N; L[g.name] = { ...g, v }; }
  return L;
}
const L = land('yosemite', Y0);
const height = (g, [e, no]) => { const i = Math.floor((e - g.e) / g.cell), j = Math.floor((g.n - no) / g.cell); return i < 0 || j < 0 || i >= g.w || j >= g.h ? NaN : g.v[j * g.w + i]; }, FT = 3.28084, core = L.core;
const near = (p, r = 6) => { let m = -1; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) m = Math.max(m, height(core, [p[0] + di * core.cell, p[1] + dj * core.cell])); return m * FT; };
for (const m of Y.LANDMARKS) ok(Number.isFinite(height(core, m.at)), `${m.id} is outside the land`);
const by = Object.fromEntries(Y.LANDMARKS.map((m) => [m.id, m]));
for (const [id, ft] of [['halfdome', 8840], ['sentineldome', 8122], ['cloudsrest', 9930], ['glacierpoint', 7214], ['northdome', 7540], ['cathedral', 6630]]) { const h = near(by[id].at); ok(Math.abs(h - ft) < 25, `${id}: the text says ${ft} ft, the land there is ${h.toFixed(0)}`); }
// the ice, where its height is on record (docs/facts/yosemite.md)
const iceOver = (g, p) => (height(L[g], p) - height(core, p)) * FT, gp = iceOver('big', by.glacierpoint.at); ok(gp > 600 && gp < 800, `the largest ice is ${gp.toFixed(0)} ft over Glacier Point; it should be about 700`);
for (const id of ['halfdome', 'sentineldome', 'elcap']) ok(iceOver('big', by[id].at) < 0, `the largest ice covers ${id}`);
for (const id of ['cathedral', 'northdome']) ok(iceOver('big', by[id].at) > 0, `the largest ice does not cover ${id}`);
ok(height(L.last, [265900, 4177900]) > 520 && !(height(L.last, [264900, 4177700]) > height(core, [264900, 4177700])), 'the last glacier does not end at Bridalveil Meadow');
{ const mid = [271500, 4180300], thick = iceOver('last', mid); ok(thick > 900 && thick < 1650, `the last glacier is ${thick.toFixed(0)} ft thick in mid-valley; a third to a half of the depth is about 1,000 to 1,600`); }
for (const f of Y.FALLS) ok(f.top[2] > f.foot[2] + 50, 'a waterfall runs uphill');
for (const s of Y.WALK.stops) ok(s.s > 0 && s.s < profile.at(-1)[0], `${s.name} is off the river`);

// ---- Crater Lake: the ground, the hole and the mountain that filled it ----
{ const T = land('crater-lake', C0), top = (p, r = 8) => { let m = -1; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) m = Math.max(m, height(T.core, [p[0] + di * 10, p[1] + dj * 10])); return m * FT; }, C1 = Object.fromEntries(C.LANDMARKS.map((m) => [m.id, m]));
  for (const m of C.LANDMARKS) ok(Number.isFinite(height(T.core, m.at)), `${m.id} is outside the land`);
  for (const [id, ft, off] of [['scott', 8930, 25], ['hillman', 6175 + 1980, 60 /* a sharp top, rounded off by 10 m data */], ['wizard', 6175 + 760, 25]]) ok(Math.abs(top(C1[id].at) - ft) < off, `${id}: the text says ${ft} ft, the land there is ${top(C1[id].at).toFixed(0)}`);
  for (const [id, ft, r] of [['merriam', 500, 8], ['dome', 90, 4], ['platform', 850, 0]]) { const under = 1882 * FT - top(C1[id].at, r); ok(Math.abs(under - ft) < (id === 'platform' ? 170 : 20), `${id}: the text says ${ft} ft down, the floor there is ${under.toFixed(0)}`); }
  const lake = C.MOMENTS.at(-1).state.lake; let deep = 1e9, high = 0; for (const v of T.core.v) deep = Math.min(deep, v); for (const v of T.mazama.v) high = Math.max(high, v); const d = (lake - deep) * FT;
  ok(d > 1900 && d < 1960, `the lake is drawn ${d.toFixed(0)} ft deep; it is about 1,943 to 1,949`); ok(Math.abs(high * FT - 12000) < 250, `the mountain is drawn ${(high * FT).toFixed(0)} ft high; about 12,000 is published`);
  const years = fillLake(1), full = years.findIndex((y) => y > lake - 3); ok(Math.abs(years[0] - deep) < 12, 'the lake does not start at the bottom of its basin'); ok(full > 300 && full < 540, `the lake fills in ${full} years; 420 is published`); ok(Math.abs(years.at(-1) - lake) < 1, 'the lake does not settle at its level today'); }

// ---- Shenandoah and Bryce Canyon: every landmark is on the land, and the heights the text gives are the heights drawn ----
for (const [id, G, O, tall] of [['shenandoah', S, S0, [['hawksbill', 4050, 40], ['stonyman', 4011, 40], ['oldrag', 3280, 40], ['bigmeadows', 3500, 60]]], ['bryce-canyon', B, B0, [['boat', 8070, 30], ['table', 10200, 40]]]]) {
  const T = land(id, O), at = (p) => { const h = height(T.core, p); return Number.isFinite(h) ? h : height(T.far, p); }, top = (p, r) => { let m = -1; for (let dj = -r; dj <= r; dj += 10) for (let di = -r; di <= r; di += 10) m = Math.max(m, at([p[0] + di, p[1] + dj]) || -1); return m * FT; }, M = Object.fromEntries(G.LANDMARKS.map((m) => [m.id, m]));
  for (const m of G.LANDMARKS) { ok(Number.isFinite(at(m.at)), `${id}: ${m.id} is outside the land`); for (const v of m.views) ok(G.VIEWS[v], `${id}: ${m.id} is seen from a view that does not exist`); }
  for (const v of Object.values(G.VIEWS)) if (v.at) ok(Math.abs(v.eye - at(v.at)) < 12, `${id}: ${v.name} stands ${(v.eye - at(v.at)).toFixed(0)} m off the ground`);
  for (const [k, ft, off] of tall) ok(Math.abs(top(M[k].at, 150) - ft) < off, `${id}: the text says ${k} is ${ft} ft, the land there is ${top(M[k].at, 150).toFixed(0)}`);
}

// ---- house style ----
const words = [read('src/parks/yosemite/content.js'), read('src/parks/yosemite/joints.js'), ...['content', 'collapse', 'lake'].map((f) => read(`src/parks/crater-lake/${f}.js`)), ...['content', 'ridge', 'history'].map((f) => read(`src/parks/shenandoah/${f}.js`)), ...['content', 'hoodoo', 'history'].map((f) => read(`src/parks/bryce-canyon/${f}.js`)), read('src/front/content.js'), read('src/front/html.js'), ...Object.keys(PAGES).map(read), JSON.stringify(CORRECTIONS)].join('\n');
for (const [re, why] of [[/\b(colour|grey|metre|centre|fibre|sulphur|mould)\w*/i, 'British spelling'], [/—/, 'an em dash (use a comma, colon or period)'], [/\b(please note|it is important to|delve|testament to)\b/i, 'filler']]) { const m = words.match(re); ok(!m, `${why}: “${m?.[0]}”`); }

console.log(bad.length ? `${bad.length} of ${n} checks failed:\n- ${bad.join('\n- ')}` : `all ${n} checks pass`); process.exit(bad.length ? 1 : 0);
