// Trojan Pub service worker: makes the website and staff app installable and lets them open offline.
const CACHE_NAME = "trojanpub-cache-v2";
const ASSETS_TO_CACHE = [
  "./index.html", "./admin.html", "./manifest.json", "./manifest-admin.json", "./trojan-logo.jpg",
  "./icon-180.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-192.png", "./icon-maskable-512.png"
];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) =>
    Promise.all(ASSETS_TO_CACHE.map((url) => cache.add(url).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});
// Pages: network first (updates show at once), cached copy when offline.
// Images and other files on this site: cached first. Firebase, fonts and other sites are never touched.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  const isPage = event.request.mode === "navigate" || event.request.url.split("?")[0].endsWith(".html");
  if (isPage) {
    event.respondWith(fetch(event.request).then((response) => {
      if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)); }
      return response;
    }).catch(() => caches.match(event.request, { ignoreSearch: true }).then((hit) =>
      hit || caches.match(event.request.url.includes("admin.html") ? "./admin.html" : "./index.html"))));
    return;
  }
  event.respondWith(caches.match(event.request).then((hit) => hit || fetch(event.request).then((response) => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)); }
    return response;
  })));
});
