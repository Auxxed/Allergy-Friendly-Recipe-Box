/* Offline support for Our Recipe Box: network-first so every deploy shows up right away
   when online, with a full cache fallback when signal drops (like in a grocery store). */
const CACHE = "recipebox-v15";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./data/recipes-1.js",
  "./data/recipes-2.js",
  "./data/recipes-3.js",
  "./data/recipes-4.js",
  "./data/recipes-5.js",
  "./data/recipes-6.js",
  "./data/recipes-7.js",
  "./data/recipes-8.js",
  "./data/recipes-9.js",
  "./data/recipes-10.js",
  "./data/recipes-11.js",
  "./data/recipes-12.js",
  "./data/lighter.js",
  "./data/recipe-info.js",
  "./data/safety.js",
  "./data/shopping.js",
  "./data/pantry.js",
  "./data/prep.js",
  "./data/kitchen.js",
  "./data/additions.js",
  "./data/thanksgiving.js",
  "./data/staples.js",
  "./data/holidays.js",
  "./app/core.js",
  "./app/sync.js",
  "./app/standalone.js",
  "./app/browse.js",
  "./app/shopping.js",
  "./app/pantry.js",
  "./app/plan.js",
  "./app/detail.js",
  "./app/holidays.js",
  "./app/ai.js",
  "./app/main.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});
