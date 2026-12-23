// Keeps a visited page working with weak signal or none: people read this standing in the park.
// Pages: the network first, the saved copy if that fails. Built files (their names change when they do): the saved copy first.
// Everything else (terrain, photos): the saved copy at once, refreshed behind it for next time.
const CACHE = 'wayside-1', OLD = 'geodex-1';   // on github.io other sites share this address, so only ever delete our own copies
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k === OLD || (k.startsWith('wayside-') && k !== CACHE)).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
const save = async (req, res) => { if (res.ok && res.type === 'basic') await (await caches.open(CACHE)).put(req, res.clone()); return res; };
self.addEventListener('fetch', (e) => {
  const { request: r } = e, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const saved = () => caches.match(r, { ignoreSearch: r.mode === 'navigate', ignoreVary: true });
  if (r.mode === 'navigate') e.respondWith(fetch(r).then((x) => save(new Request(u.origin + u.pathname), x)).catch(async () => (await saved()) ?? Response.error()));
  else if (u.pathname.includes('/assets/')) e.respondWith(saved().then((x) => x ?? fetch(r).then((y) => save(r, y))));
  else e.respondWith(saved().then((x) => { const fresh = fetch(r).then((y) => save(r, y)); if (x) { fresh.catch(() => {}); return x; } return fresh; }));
});
// the first visit loads before this worker is in charge, so the page sends a list of what it used, and of the photos not opened yet
self.addEventListener('message', (e) => e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(e.data.keep.map(async (u) => (await c.match(u, { ignoreVary: true })) || c.add(u))))));
