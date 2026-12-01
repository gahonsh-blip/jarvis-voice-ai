/* JARVIS offline shell.
 *
 * The app must open and do real work with no network at all: files, notes,
 * the clock and delete-confirmations all run on the device, so the shell and
 * the agent pages are precached. Documents are network-first (fresh when
 * online) with the offline page as the fallback, and API calls are never
 * cached so a stale answer can never be shown as a live one.
 */
const CACHE = 'jarvis-shell-v3';
const SHELL = ['/', '/index.html', '/mobile.html', '/agent.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // never serve a cached API answer

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req);
        if (hit) return hit;
        if (req.mode === 'navigate') {
          return (await caches.match('/mobile.html')) || (await caches.match('/index.html')) || Response.error();
        }
        return Response.error();
      })
  );
});
