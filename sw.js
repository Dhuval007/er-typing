const CACHE = "hmh-er-overlay-v1";
const ASSETS = [
  "./","./index.html","./style.css","./app.js","./manifest.webmanifest",
  "./assets/ds_p1.png","./assets/ds_p2.png","./assets/ps_p1.png","./assets/ps_p2.png"
];
self.addEventListener("install", (e)=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))); });
self.addEventListener("activate", (e)=>{ e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))); });
self.addEventListener("fetch", (e)=>{ e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request))); });
