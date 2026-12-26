"use strict";
// My phone page without signal: every file comes from the network when it can (and a copy is kept), else from the
// last copy kept. Only this site's own files; page.bin stays encrypted in the cache.
const KEEP = "classdash-v1";

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(KEEP).then((c) => c.addAll(["./", "sw.js"])).catch(() => {}));
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) {
      const copy = r.clone();
      e.waitUntil(caches.open(KEEP).then((c) => c.put(e.request, copy)));
    }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then((hit) =>
    hit || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))));
});
