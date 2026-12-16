const CACHE = "boulonnerie-v7";
const FILES = ["./","./index.html","./boulonnerie.js","./data.js","./xlsx.js","./logo-mts.png","./manifest.webmanifest","./apple-touch-icon.png","./icon-192.png","./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener("fetch", e => { e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(r => r || fetch(e.request))); });
