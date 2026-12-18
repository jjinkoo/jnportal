// 껍데기 파일만 저장해 두고, 포털 화면(구글)은 항상 새로 불러옵니다.
const CACHE = "jnportal-v21";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "char-duo.png", "char-yong-wave.png", "char-bong-cheer.png", "grain.png", "yeosu-night.jpg", "yeosu-night-sm.jpg", "yeosu-night-xl.jpg", "char-3d.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
