/* Offline support for Our Recipe Box: network-first so every deploy shows up right away
   when online, with a full cache fallback when signal drops (like in a grocery store),
   when it is too weak to answer, or when the server answers with an error. */
const CACHE = "recipebox-v28";
const WAIT = 4000; // ms to wait for the page before opening the saved copy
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
  "./data/recipes-13.js",
  "./data/lighter.js",
  "./data/recipe-info.js",
  "./data/safety.js",
  "./data/label-words.js",
  "./data/shopping.js",
  "./data/pantry.js",
  "./data/prep.js",
  "./data/kitchen.js",
  "./data/additions.js",
  "./data/thanksgiving.js",
  "./data/staples.js",
  "./data/holidays.js",
  "./data/pans.js",
  "./data/updates.js",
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
  "./app/label.js",
  "./app/together.js",
  "./app/send.js",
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

// pages opened from the saved copy take the rest of their files from it too, so old and new files never mix
const saved = new Set();
let _cacheP = null;
const openCache = () => _cacheP || (_cacheP = caches.open(CACHE));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return; // the AI's status is only true right now
  const page = req.mode === "navigate";
  const copy = () => caches.match(req).then((hit) => hit || (page ? caches.match("./index.html") : undefined));
  if (!page && saved.has(e.clientId)) {
    e.respondWith(copy().then((hit) => hit || fetch(req)));
    return;
  }
  const stop = new AbortController();
  let tid;
  const clear = () => { if (tid !== undefined && typeof clearTimeout === "function") { clearTimeout(tid); tid = undefined; } };
  const live = fetch(req, { signal: stop.signal }).then((res) => {
    clear();
    if (res && res.ok) {
      const keep = res.clone();
      openCache().then((c) => c.put(req, keep)).catch(() => {});
    }
    return res;
  }, (err) => { clear(); throw err; });
  const fallBack = (res) => copy().then((hit) => {
    if (!hit) return res || live;
    stop.abort(); // or a stuck request would hold up the next visit
    if (page && e.resultingClientId) saved.add(e.resultingClientId);
    return hit;
  });
  const slow = new Promise((done) => { tid = setTimeout(() => { tid = undefined; done(); }, page ? WAIT : WAIT * 2); });
  e.respondWith(
    Promise.race([live, slow]).then((res) => (res && res.status < 400 ? res : fallBack(res)), () => fallBack()) // a redirect has status 0 and is fine
  );
});
