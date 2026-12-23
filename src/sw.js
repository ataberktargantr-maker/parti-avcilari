/*
 * Çevrimdışı çalışma. __SURUM__ ve __DOSYALAR__ derlemede doldurulur (vite.config.js).
 * Sayfa önce ağdan gelir (3 sn beklenir), olmazsa kurulu sürümden. Kurulu sürümün dosyaları birlikte değişir:
 * yeni sayfa eski dosyalarla karışmasın diye ağdan gelen sayfa önbelleğe yazılmaz.
 */
const ONBELLEK = 'pa-__SURUM__';
const DOSYALAR = __DOSYALAR__;
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(ONBELLEK)
      .then((c) => c.addAll(DOSYALAR.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  ),
);
/* Aynı alan adında başka uygulamalar da olabilir: yalnız kendi önbellekleri silinir. */
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x.startsWith('pa-') && x !== ONBELLEK).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  ),
);
const kurulu = (r) => caches.match(r, { cacheName: ONBELLEK, ignoreSearch: true });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    const sure = new Promise((_, red) => setTimeout(() => red(new Error('yavaş')), 3000));
    e.respondWith(
      Promise.race([fetch(r), sure])
        .then((x) => (x.ok ? x : Promise.reject(new Error(x.status))))
        .catch(async () => (await kurulu('index.html')) || fetch(r)),
    );
  } else e.respondWith(kurulu(r).then((x) => x || fetch(r)));
});
