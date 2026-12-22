// Saves this page for places with no signal (public/sw.js does the work). Only in the built site: in development it would serve stale files.
export async function keepOffline(more = []) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('./sw.js'); const reg = await navigator.serviceWorker.ready;
    const used = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin));
    reg.active.postMessage({ keep: [...new Set([location.origin + location.pathname, ...used, ...more.map((u) => new URL(u, location.href).href)])] });
  } catch { /* no offline copy; the page works without one */ }
}
