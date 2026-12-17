// Network first, cached copy when offline.
const CACHE = 'storyforge-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// These two headers let the page use several processor cores.
function isolate(request, res) {
  if (request.mode !== 'navigate') return res;
  const headers = new Headers(res.headers);
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  headers.set('Cross-Origin-Embedder-Policy', 'credentialless');
  return new Response(res.body, {status: res.status, statusText: res.statusText, headers});
}
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && url.hostname !== 'cdn.jsdelivr.net')) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    try {
      const res = await fetch(e.request);
      if (res.ok) cache.put(e.request, res.clone());
      return isolate(e.request, res);
    } catch (err) {
      const hit = await cache.match(e.request);
      if (hit) return isolate(e.request, hit);
      throw err;
    }
  }));
});
