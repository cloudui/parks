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
import * as DV from '../src/parks/death-valley/content.js';
import * as EV from '../src/parks/everglades/content.js';
import * as BI from '../src/parks/biscayne/content.js';
import { ORIGIN as BI0, HISTORY as BIH, stretch as biStretch } from '../src/parks/biscayne/history.js';
import { FROM as BI_FROM, STEP as BI_STEP, PROFILE as BI_PROFILE } from '../src/parks/biscayne/profile.js';
import * as CC from '../src/parks/carlsbad-caverns/content.js';
import { ORIGIN as CC0, HISTORY as CCH } from '../src/parks/carlsbad-caverns/history.js';
import { FROM as CC_FROM, STEP as CC_STEP, PROFILE as CC_PROFILE } from '../src/parks/carlsbad-caverns/profile.js';
import { ORIGIN as DV0, HISTORY as DVH } from '../src/parks/death-valley/history.js';
import { ORIGIN as EV0, HISTORY as EVH, stretch as evStretch } from '../src/parks/everglades/history.js';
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
const GUIDES = { yosemite: Y, 'crater-lake': C, shenandoah: S, 'bryce-canyon': B, 'death-valley': DV, everglades: EV, biscayne: BI, 'carlsbad-caverns': CC }, CREDITS = Object.assign({}, ...Object.values(GUIDES).map((G) => G.PHOTOS)); ok(Object.keys(CREDITS).length === Object.values(GUIDES).reduce((n, G) => n + Object.keys(G.PHOTOS).length, 0), 'two parks have a photo of the same name');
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

// ---- Death Valley, the Everglades: every landmark is on the land, cameras stand on it or say they are in the air, and heights in the text are the heights drawn.
// A park drawn as a model (history.scale) keeps true positions in content.js; `tall` is [landmark, feet in the text, feet of leeway]; `unstretch` turns a drawn height back into meters. ----
for (const [id, G, O, H, tall, unstretch] of [['death-valley', DV, DV0, DVH, [['telescope', 11049, 40]]], ['everglades', EV, EV0, EVH, [], (y) => y / (evStretch(1) - evStretch(0))], ['biscayne', BI, BI0, BIH, [], (y) => y / (biStretch(1) - biStretch(0))], ['carlsbad-caverns', CC, CC0, CCH, []]]) {
  const T = land(id, O), K = H.scale ?? 1, model = ([e, no]) => [O.e + (e - O.e) / K, O.n + (no - O.n) / K], at = (p) => { const q = model(p), h = height(T.core, q); return Number.isFinite(h) ? h : height(T.far, q); }, M = Object.fromEntries(G.LANDMARKS.map((m) => [m.id, m]));
  const top = (p, r) => { let m = -1e9; for (let dj = -r; dj <= r; dj += 20) for (let di = -r; di <= r; di += 20) { const h = at([p[0] + di, p[1] + dj]); if (Number.isFinite(h)) m = Math.max(m, h); } return m * FT; };
  for (const m of G.LANDMARKS) { ok(Number.isFinite(at(m.at)), `${id}: ${m.id} is outside the land`); for (const v of m.views) ok(G.VIEWS[v], `${id}: ${m.id} is seen from a view that does not exist`); }
  for (const v of Object.values(G.VIEWS)) if (v.at) { ok(Number.isFinite(at(v.at)), `${id}: ${v.name} is outside the land`); if (!v.aloft) ok(Math.abs(v.eye - at(v.at)) < 12, `${id}: ${v.name} stands ${(v.eye - at(v.at)).toFixed(0)} m off the ground`); }
  for (const [k, ft, off] of tall) ok(Math.abs(top(M[k].at, 200) - ft) < off, `${id}: the text says ${k} is ${ft} ft, the land there is ${top(M[k].at, 200).toFixed(0)}`);
  for (const m of G.MOMENTS) ok(JSON.stringify(Object.keys(m.state)) === JSON.stringify(Object.keys(G.MOMENTS[0].state)), `${id}: the moment "${m.title}" does not set the same things as the first`);
  if (id === 'death-valley') { let low = 1e9; for (const v of T.core.v) low = Math.min(low, v); ok(Math.abs(low * FT + 282) < 8, `death-valley: the text says the floor is 282 ft below the sea, the lowest ground drawn is ${(low * FT).toFixed(0)}`); const dry = G.MOMENTS.at(-1).state.lake; ok(dry < low, 'death-valley: there is water on the floor today'); }
  if (id === 'biscayne') { const v = G.VIEWS.sky, wide = v.size[0] / v.size[1] * 2 * v.eye * Math.tan(v.vfov * Math.PI / 360) / 1609.34; ok(/25 miles across/.test(v.say) && Math.round(wide) === 25, `biscayne: the first view says 25 miles across, the camera sees ${wide.toFixed(1)}`); ok(/stretched 20 times/.test(G.VIEWS.above.say) && Math.round(biStretch(1) - biStretch(0)) === 20, 'biscayne: the page says heights are stretched 20 times, and the drawing disagrees');
    const key = unstretch(at(M.elliott.at)) * FT; ok(key > 0 && key < 12, `biscayne: Elliott Key is drawn ${key.toFixed(1)} ft above the sea`); const reef = unstretch(at(M.reef.at)) * FT; ok(reef < 0 && reef > -40, `biscayne: Long Reef is drawn ${reef.toFixed(0)} ft above the sea`);
    // the diagram: the sea's curve runs from the oldest moment to today, its heights at the moments are the moments' own, and the section crosses the bay and the key
    ok(BI.SEA_CURVE[0][0] === G.MOMENTS[0].years && BI.SEA_CURVE.at(-1)[0] === 0 && BI.SEA_CURVE.at(-1)[1] === 0, 'biscayne: the sea curve does not run from the first moment to today'); BI.SEA_CURVE.forEach((c, i) => { if (i) ok(c[0] < BI.SEA_CURVE[i - 1][0], `biscayne: the sea curve is out of order at ${c[0]} years`); });
    for (const m of G.MOMENTS) { let i = 1; while (i < BI.SEA_CURVE.length - 1 && BI.SEA_CURVE[i][0] > m.years) i++; const [y0, h0] = BI.SEA_CURVE[i - 1], [y1, h1] = BI.SEA_CURVE[i], h = h0 + (h1 - h0) * (y0 - m.years) / (y0 - y1); ok(Math.abs(h - m.state.sea) < .05, `biscayne: the moment "${m.title}" has the sea at ${m.state.sea} m and the sea curve at ${h.toFixed(2)}`); }
    BI.SEA_STAGES.forEach((r, i) => { if (i) ok(r[0] < BI.SEA_STAGES[i - 1][0], 'biscayne: the diagram’s sea stages are out of order'); }); const far = BI_FROM + BI_STEP * (BI_PROFILE.length - 1); for (const [d] of BI.SEA_LABELS) ok(d >= BI_FROM && d <= far, `biscayne: a label at ${d} m is off the section`);
    ok(Math.max(...BI_PROFILE.slice(50, 70)) > 0 && Math.min(...BI_PROFILE.slice(10, 50)) < -2, 'biscayne: the section does not cross a bay and a key'); }
  if (id === 'carlsbad-caverns') {   // the cross-section: the levels in order, the words and the drawing using the same depths, and the measured ground at the entrance agreeing with the stated height
    const L = CC.CAVE.levels, entrance = CC_PROFILE[Math.round(-CC_FROM / CC_STEP)] * FT, text = JSON.stringify([G.MOMENTS, G.LANDMARKS]);
    L.forEach((l, i) => { if (i) ok(l.down > L[i - 1].down, `carlsbad-caverns: the cave level "${l.name}" is out of order`); ok(l.at > 0 && l.at < 1 && l.wide > 0, `carlsbad-caverns: the cave level "${l.name}" is drawn off the slice`); });
    ok(CC.CAVE.lake.down > L.at(-1).down, 'carlsbad-caverns: the lake is not the lowest point'); ok(Math.abs(entrance - CC.CAVE.high) < 40, `carlsbad-caverns: the entrance is given as ${CC.CAVE.high} ft, the ground on the section there is ${entrance.toFixed(0)}`);
    ok(Math.abs(at(M.entrance.at) * FT - CC.CAVE.high) < 40, `carlsbad-caverns: the ground at the entrance's label is ${(at(M.entrance.at) * FT).toFixed(0)} ft`);
    ok(text.includes(`about ${CC.CAVE.lake.down.toLocaleString('en-US')} feet`) && CC.CAVE.today.includes(`${CC.CAVE.lake.over[0]} to ${CC.CAVE.lake.over[1]} feet below`) && text.includes(`${CC.CAVE.lake.over[0]} to ${CC.CAVE.lake.over[1]} feet`) && CC.CAVE.today.includes(`drawn at ${CC.CAVE.lake.over[0]}`), 'carlsbad-caverns: the lake’s depth or its height over the water table differs between the diagram and the text');
    ok(text.includes(`about ${L[2].down} feet below the visitor center`), 'carlsbad-caverns: the Big Room’s depth differs between the diagram and the text');
    const plain = CC_PROFILE.at(-60) * FT; ok(Math.abs(plain - (CC.CAVE.high - L[2].down)) < 120, `carlsbad-caverns: the text says the Big Room’s floor is about level with the plain; the plain on the section is at ${plain.toFixed(0)} ft and the floor at ${CC.CAVE.high - L[2].down}`);
    const [first, buried, rising] = G.MOMENTS.map((m) => m.state); ok(first.fill === 0 && buried.fill === 1 && buried.cut === 0 && rising.cut > 0 && rising.cut < 1 && G.MOMENTS.at(-1).state.cut === 1, 'carlsbad-caverns: the moments do not run sea, plain, wearing down, today');
    { const [x, z] = [(M.bigroom.at[0] - O.e), -(M.bigroom.at[1] - O.n)], ridge = at(M.bigroom.at), R = Object.fromEntries(Object.entries(T).map(([k, g]) => [k, { ...g, x: g.e - O.e, z: O.n - g.n }])), then = CCH.groundAt(R, x, z, rising); ok(then <= ridge + 1, `carlsbad-caverns: 4 million years ago the ridge over the Big Room is still buried, by ${(then - ridge).toFixed(0)} m`);
      const w = [(558827 - O.e), -(3560170 - O.n)], whites = CCH.groundAt(R, w[0], w[1], rising) * FT; ok(whites >= CC.CAVE.high - L[2].down, `carlsbad-caverns: 4 million years ago the plain is drawn at ${whites.toFixed(0)} ft, below the water table that cut the Big Room`); } }
  if (id === 'everglades') { ok(/stretched 300 times/.test(G.VIEWS.above.say) && Math.round((evStretch(1) - evStretch(0)) * K) === 300, 'everglades: the page says heights are stretched 300 times, and the drawing disagrees'); const tower = unstretch(at(M.tower.at)) * FT; ok(tower > 0 && tower < 8, `everglades: the ground at the Shark Valley tower is drawn ${tower.toFixed(1)} ft above the sea`); const span = T.core.w * T.core.cell * K / 1609.34; ok(/68 miles/.test(G.VIEWS.sky.say) && Math.round(span) === 68, `everglades: the first view says 68 miles across, the detailed land is ${span.toFixed(1)}`); }
}

// ---- house style ----
const words = [read('src/parks/yosemite/content.js'), read('src/parks/yosemite/joints.js'), ...['content', 'collapse', 'lake'].map((f) => read(`src/parks/crater-lake/${f}.js`)), ...['content', 'ridge', 'history'].map((f) => read(`src/parks/shenandoah/${f}.js`)), ...['content', 'hoodoo', 'history'].map((f) => read(`src/parks/bryce-canyon/${f}.js`)), ...['content', 'basin', 'history'].map((f) => read(`src/parks/death-valley/${f}.js`)), ...['content', 'water', 'history'].map((f) => read(`src/parks/everglades/${f}.js`)), ...['content', 'sea', 'history'].map((f) => read(`src/parks/biscayne/${f}.js`)), ...['content', 'cave', 'history'].map((f) => read(`src/parks/carlsbad-caverns/${f}.js`)), read('src/front/content.js'), read('src/front/html.js'), ...Object.keys(PAGES).map(read), JSON.stringify(CORRECTIONS)].join('\n');
for (const [re, why] of [[/\b(colour|grey|metre|centre|fibre|sulphur|mould)\w*/i, 'British spelling'], [/—/, 'an em dash (use a comma, colon or period)'], [/\b(please note|it is important to|delve|testament to)\b/i, 'filler']]) { const m = words.match(re); ok(!m, `${why}: “${m?.[0]}”`); }

console.log(bad.length ? `${bad.length} of ${n} checks failed:\n- ${bad.join('\n- ')}` : `all ${n} checks pass`); process.exit(bad.length ? 1 : 0);
