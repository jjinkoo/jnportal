// 껍데기 파일만 저장해 두고, 포털 화면(구글)은 항상 새로 불러옵니다.
const CACHE = "jnportal-v23";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "char-duo.png", "char-yong-wave.png", "char-bong-cheer.png", "grain.png", "yeosu-night.jpg", "yeosu-night-sm.jpg", "yeosu-night-xl.jpg", "char-3d.webp"];
const APP_URL = "https://script.google.com/macros/s/AKfycbyGtIl2hw-qr3-tLvoknz6PUwwwMyjuOleA2r2GakeCHm5e8TZn8vkjTVDRCmgjwNFs/exec";
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
// ▼ 앱 알림(푸시): 포털이 "새 건 있음"만 알려 오면, 몇 건인지 포털에 물어 알림과 아이콘 숫자를 띄웁니다.
self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let n = 0, title = "입교생 포털", body = "새 알림이 있습니다. 눌러서 확인하세요.";
    try {
      const s = await self.registration.pushManager.getSubscription();
      if (s) { const r = await fetch(APP_URL + "?badge=" + encodeURIComponent(s.endpoint)); const j = await r.json(); n = +j.n || 0; if (j.title) title = j.title; if (j.body) body = j.body; }
    } catch (x) {}
    try { if (self.navigator.setAppBadge) { if (n) await self.navigator.setAppBadge(n); else await self.navigator.clearAppBadge(); } } catch (x) {}
    await self.registration.showNotification(title, { body, icon: "icon-192.png", tag: "jn-alert", renotify: true, data: { url: "./" } });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ("focus" in c) return c.focus();
    return self.clients.openWindow("./");
  }));
});
