// Keeps the last loaded copy of the calculator, so the installed app opens offline.
// The network comes first, so an update shows the next time the app opens.
const cacheName = 'bdo-crafting-sessions';
const page = new URL('bdo-crafting-sessions.html', self.location).href;

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(cacheName).then(cache => cache.add(new Request(page, {cache: 'reload'}))));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function load() {
  const cache = await caches.open(cacheName);
  // On a stalled connection, open the saved copy after 4 seconds.
  const fresh = fetch(page, {cache: 'no-cache', signal: AbortSignal.timeout(4000)}).then(async response => {
    if (!response.ok) throw new Error('Status ' + response.status);
    const copy = response.clone();
    await cache.put(page, copy);
    return response;
  });
  return fresh.catch(async () => await cache.match(page) ?? fetch(page));
}

self.addEventListener('fetch', event => {
  if (event.request.mode === 'navigate' && event.request.url.split(/[?#]/)[0] === page) event.respondWith(load());
});
