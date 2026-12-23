// The list of pages, and what every page shares: its head tags and the band across the top. A small Vite plugin writes both into
// each HTML file where it finds <!-- head --> and <!-- band -->. To add a page: make its HTML file with those two markers and list it here.
import { TOPICS } from './src/record/sources.js';
import { CORRECTIONS } from './src/record/corrections.js';
import { openingHtml, parksHtml } from './src/front/html.js';
import { PHOTOS as FRONT_PHOTOS } from './src/front/photos.js';
import { PARKS } from './src/front/content.js';
import { sceneHtml, footHtml } from './src/parks/html.js';

export const PAGES = {
  'index.html': { path: '', title: 'Wayside: how the national parks got their shape', description: 'Every US national park, sorted by what shaped it: ice, volcanoes, rivers, moving ground, the sea, caves or wind. In photographs and on a map.', css: ['/src/front/front.css'], preload: ['./parks/yose-open.webp'] },
  'yosemite.html': { path: 'yosemite', title: 'Yosemite Valley: how it formed and what to look at · Wayside', description: 'Yosemite Valley drawn from measured ground. Look out from Tunnel View and Glacier Point, tap El Capitan or Half Dome to learn why it looks that way, and run ten million years of rivers, ice and rockfall.', css: ['/src/parks/park.css', '/src/parks/yosemite/yosemite.css'], preload: ['/photos/tunnel-view.webp'] },
  'crater-lake.html': { path: 'crater-lake', title: 'Crater Lake: how it formed and what to look at · Wayside', description: 'Crater Lake drawn from measured ground. Stand on the rim, put the lost mountain back, watch it fall in, and see the hole fill with rain and snow.', css: ['/src/parks/park.css', '/src/parks/crater-lake/crater-lake.css'], preload: ['/photos/west-rim.webp'] },
  'shenandoah.html': { path: 'shenandoah', title: 'Shenandoah: how the Blue Ridge formed and what to look at · Wayside', description: 'Shenandoah drawn from measured ground. Stand on the Blue Ridge, run 570 million years of lava, sea and mountains, and see why a ridge stands beside a valley.', css: ['/src/parks/park.css', '/src/parks/shenandoah/shenandoah.css'], preload: ['/photos/crescent-rock.webp'] },
  'bryce-canyon.html': { path: 'bryce-canyon', title: 'Bryce Canyon: how the hoodoos formed and what to look at · Wayside', description: 'Bryce Canyon drawn from measured ground. Stand on the rim, watch it wear back, and take a wall of rock apart into hoodoos with frost and rain.', css: ['/src/parks/park.css', '/src/parks/bryce-canyon/bryce-canyon.css'], preload: ['/photos/sunset-point.webp'] },
  'about.html': { path: 'about', title: 'How Wayside was made, and how far to trust it', description: 'What on this site is measured, what is worked out and what is drawn by guesswork; that it was built with AI; its sources; and every correction.', css: ['/src/about.css'] },
};

const sources = () => TOPICS.map(([topic, list]) => `<h3>${topic}</h3><ul class="sources">${list.map(([, s]) => `<li>${s.by}${s.year ? `, ${s.year}` : ''}. <a href="${s.url}">${s.title}</a>. <span>Read: ${s.read}.</span></li>`).join('')}</ul>`).join('');
const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const corrections = () => CORRECTIONS.length ? `<ol class="log">${CORRECTIONS.map((c) => `<li><time datetime="${c.date}">${day(c.date)}</time>, ${c.where}<p><del>${c.was}</del></p><p>${c.now}</p><p class="credit">${c.why}</p></li>`).join('')}</ol>` : '<p>None yet.</p>';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const FONTS = ['newsreader/files/newsreader-latin-opsz-normal.woff2', 'instrument-sans/files/instrument-sans-latin-wght-normal.woff2'];
const parkPhotos = () => `<ul class="sources">${PARKS.map((p) => { const c = FRONT_PHOTOS[p.id]; return `<li>${p.name}: ${c.by}, <a href="${esc(c.source)}">${c.title}</a>. ${c.url ? `<a href="${esc(c.url)}">${c.license}</a>` : c.license}.</li>`; }).join('')}</ul>`;

export function sitePlugin() {
  return {
    name: 'wayside-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { filename }) {
        const page = PAGES[filename.split('/').pop()];
        if (!page) return html;
        const head = [
          '<meta charset="utf-8" />', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />',
          `<title>${esc(page.title)}</title>`, `<meta name="description" content="${esc(page.description)}" />`, '<meta name="theme-color" content="#17382c" />',
          `<meta property="og:title" content="${esc(page.title)}" />`, `<meta property="og:description" content="${esc(page.description)}" />`, '<meta property="og:type" content="website" />',
          '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />', '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
          ...FONTS.map((f) => `<link rel="preload" href="/node_modules/@fontsource-variable/${f}" as="font" type="font/woff2" crossorigin />`),
          ...(page.preload ?? []).map((f) => `<link rel="preload" href="${f}" as="image" />`),
          ...['/src/style.css', ...page.css].map((c) => `<link rel="stylesheet" href="${c}" />`),
        ].join('\n    ');
        const band = `<header class="band"><a class="mark" href="./">Wayside</a>${page.path ? '<nav aria-label="Site"><a href="./">All parks</a></nav>' : ''}</header>`;   // no park is named here: there will be too many (owner, 2026-12-22)
        return html.replace('<!-- head -->', head).replace('<!-- band -->', band).replace('<!-- scene -->', () => sceneHtml(page.path)).replace('<!-- foot -->', () => footHtml).replace('<!-- opening -->', openingHtml).replace('<!-- parks -->', parksHtml).replace('<!-- park photos -->', parkPhotos).replace('<!-- sources -->', sources).replace('<!-- corrections -->', corrections);
      },
    },
  };
}
