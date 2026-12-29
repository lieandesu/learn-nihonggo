// The offline copy of the app. vite.config.ts fills in the file list at build time.
const FILES = __FILES__;
const CACHE = "nihongo-coach-__VERSION__";

self.addEventListener("install", e => {
  self.skipWaiting(); // otherwise reloading keeps showing the old version until every open copy is closed
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith("nihongo-coach-") && k !== CACHE).map(k => caches.delete(k)))));
});

self.addEventListener("fetch", e => {
  if (e.request.method === "GET" && e.request.url.startsWith(self.registration.scope)) e.respondWith(answer(e.request));
});

async function answer(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(request.mode === "navigate" ? "./" : request)) ?? fetch(request);
}
