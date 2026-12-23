// Fetches the front page's photographs and makes the sizes the site uses:
//   WAYSIDE_CONTACT="a web page or email" node scripts/park-photos.mjs [id ...]
// The list is src/front/photos.js. Originals go to data/raw/parks/ (not in git); a file already there is not fetched again, so after changing
// a photo in the list, name its id. Ask the owner before fetching, and use only a contact they chose: Wikimedia's robot policy
// (https://wikitech.wikimedia.org/wiki/Robot_policy) wants a way to reach whoever runs this, and refuses clients without one. The script asks
// for one picture at a time, waits as long as it is told to, and stops if it is refused twice. Making sizes from files already here needs no contact.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { PHOTOS } from '../src/front/photos.js';
import { FORCES, OPENING } from '../src/front/content.js';

const root = new URL('../', import.meta.url).pathname, raw = `${root}data/raw/parks/`, out = `${root}public/parks/`; mkdirSync(raw, { recursive: true }); mkdirSync(out, { recursive: true });
const leads = new Set([OPENING.lead, ...OPENING.next, ...FORCES.map((f) => f.lead)]), only = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const contact = process.env.WAYSIDE_CONTACT;
const get = async (c, to) => { // the image server keeps files by the hash of their name, and makes copies only at set widths
  if (!contact) throw new Error('not here yet, and WAYSIDE_CONTACT is not set');
  const name = c.title.replaceAll(' ', '_'), h = createHash('md5').update(name).digest('hex'), dir = `${h[0]}/${h.slice(0, 2)}/${encodeURIComponent(name)}`, base = 'https://upload.wikimedia.org/wikipedia/commons/';
  const url = c.full > 1920 ? `${base}thumb/${dir}/1920px-${encodeURIComponent(name)}${/\.tiff?$/i.test(name) ? '.jpg' : ''}` : base + dir;
  for (let tries = 0; ; tries++) {
    const r = await fetch(url, { headers: { 'User-Agent': `WaysideBuild/0.1 (${contact})` }, signal: AbortSignal.timeout(40000) });
    if (r.status === 429) { const why = (await r.text()).slice(0, 200); if (tries) { console.log(`Refused twice, stopping: ${why}`); process.exit(1); } await sleep((+r.headers.get('retry-after') || 60) * 1000 + 1000); continue; }
    if (!r.ok || !r.headers.get('content-type').startsWith('image/')) throw new Error(`${r.status}`); writeFileSync(to, Buffer.from(await r.arrayBuffer())); return;
  }
};
const webp = (from, to, w, h, q, cut = []) => execFileSync('cwebp', ['-quiet', ...cut, '-q', q, '-m', '6', '-metadata', 'none', '-resize', w, h, from, '-o', to].map(String));
for (const [id, c] of Object.entries(PHOTOS)) {
  if (only.length ? !only.includes(id) : existsSync(`${out}${id}.webp`) && (!leads.has(id) || existsSync(`${out}${id}-open.webp`))) continue;
  const from = `${raw}${id}.jpg`, wide = leads.has(id);
  try {
    if (only.length || !existsSync(from)) { await get(c, from); await sleep(1500); }
    const w = Math.min(1400, c.full), W = Math.min(1920, c.full), H = Math.floor(W * c.h / c.w), t = c.trim ?? 0, cut = t ? ['-crop', W * t, H * t, W * (1 - 2 * t), H * (1 - 2 * t)].map((v, i) => i ? Math.round(v) : v) : [];
    webp(from, `${out}${id}.webp`, w, 0, 70, cut); webp(from, `${out}${id}-640.webp`, 640, 0, 70, cut);
    if (wide) webp(from, `${out}${id}-open.webp`, Math.min(1920, c.full), 0, 72);
    console.log(id);
  } catch (e) { console.log(`${id}: ${e.message}`); }
}
