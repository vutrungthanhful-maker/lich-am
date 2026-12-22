// Mở từ bộ nhớ máy trước, tải bản mới ở nền cho lần mở sau
const C = "lich-am-v1";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
const FONT = "https://fonts.googleapis.com/css2?family=Anton&family=Be+Vietnam+Pro:wght@400;600;800&display=swap";

const saveFonts = async c => {
  const r = await fetch(FONT), css = await r.clone().text();
  await c.put(FONT, r);
  await c.addAll([...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g) || [])]);
};
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(C);
  await c.addAll(FILES);
  await saveFonts(c).catch(() => {});
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("lich-am-") && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const own = e.request.url.startsWith(self.registration.scope);
  if (!own && !/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(e.request.url)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(key, { ignoreVary: true });
    const net = () => fetch(e.request).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    if (!hit) return net();
    if (own) e.waitUntil(net().catch(() => {}));
    return hit;
  })());
});
