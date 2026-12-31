// The offline copy of the app. vite.config.ts fills in the file list at build time.
// Each entry changes when its file does, through a hash in the name or after "?v=".
const FILES = __FILES__;
const CACHE = "nihongo-coach-__VERSION__";
const urlOf = f => new URL(f, self.registration.scope).href;
const entries = new Map(FILES.map(f => [urlOf(f).split("?")[0], urlOf(f)]));

self.addEventListener("install", e => {
  self.skipWaiting(); // otherwise reloading keeps showing the old version until every open copy is closed
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([...entries.values()].map(url => keep(c, url)))));
});

/** Takes a file from the last version, or from a download that was cut off, before asking the network for it. */
async function keep(cache, url) {
  const have = await caches.match(url);
  return have ? cache.put(url, have) : cache.add(new Request(url, { cache: "reload" }));
}

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith("nihongo-coach-") && k !== CACHE).map(k => caches.delete(k)))));
});

self.addEventListener("fetch", e => {
  if (e.request.method === "GET" && e.request.url.startsWith(self.registration.scope)) e.respondWith(answer(e.request));
});

async function answer(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(entries.get(request.mode === "navigate" ? urlOf("./") : request.url.split(/[?#]/)[0]) ?? request)) ?? fetch(request);
}
