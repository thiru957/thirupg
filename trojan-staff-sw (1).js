// Trojan Pub staff app service worker. Only controls trojan-pub-staff.html; CodeKasa pages are untouched.
const CACHE = "trojan-staff-v2";
const FILES = ["./trojan-pub-staff.html", "./trojan-staff-manifest.json", "./trojan-staff-logo.png", "./trojan-staff-icon-180.png", "./trojan-staff-icon-192.png", "./trojan-staff-icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("trojan-staff-") && k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Page: network first, cached copy when offline. Firebase and other sites are never touched.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match("./trojan-pub-staff.html"))));
});
