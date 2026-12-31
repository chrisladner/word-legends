/* Word Legends – Offline-Cache.
   App-Dateien: mit Internet immer frisch vom Server (höchstens 2,5 s warten), ohne Internet aus dem Cache.
   Schrift von Google Fonts: einmal laden, dann aus dem Cache. */
const VERSION = 'wl-v13';   // wie VERSION in app.js – immer beide zusammen hochzählen
const FONT_CACHE = 'wl-fonts';
const NET_WAIT = 2500;
// Bis wl-v4 konnte sich die offene Seite nach einem Update nicht selbst neu laden
const LEGACY = /^wl-v[1-4]$/;
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './words.js',
  './grammar.js',
  './exam.js',
  './scene.js',
  './schreiben.js',
  './legends-status.js',
  './legends-sync.js',
  './app.js',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  // cache: 'reload' – frisch vom Server, nicht aus dem Browser-Zwischenspeicher (sonst können alte Dateien hängen bleiben)
  event.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  const cleanup = (async () => {
    // Nur eigene Caches: Geo Legends liegt auf derselben Adresse (chrisladner.github.io) und hat eigene.
    const old = (await caches.keys()).filter(k => /^wl-/.test(k) && k !== VERSION && k !== FONT_CACHE);
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
    return old.some(k => LEGACY.test(k));
  })();
  event.waitUntil(cleanup);
  // Update von einer alten Version: die offene Seite einmal neu laden, dann ist es sofort zu sehen.
  // Nicht in waitUntil – die Seite kann erst laden, wenn dieser Worker fertig aktiviert ist.
  cleanup.then(fromLegacy => fromLegacy && reloadWindows(), () => {});
});

async function reloadWindows() {
  const wins = await self.clients.matchAll({ type: 'window' });
  wins.forEach(w => { if (w.navigate) w.navigate(w.url).catch(() => {}); });
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    let saved = Promise.resolve();
    const network = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) {
        const copy = res.clone();
        saved = caches.open(VERSION).then(c => c.put(req, copy));
      }
      return res;
    });
    // Kommt die Antwort erst nach der Wartezeit, wird der Cache trotzdem aufgefrischt
    event.waitUntil(network.then(() => saved).catch(() => {}));
    event.respondWith(freshOrCached(req, network));
    return;
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async cache => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
        return res;
      })
    );
  }
});

async function freshOrCached(req, network) {
  const timeout = new Promise(resolve => setTimeout(resolve, NET_WAIT, null));
  const res = await Promise.race([network.catch(() => null), timeout]);
  if (res && res.ok) return res;
  const hit = await caches.match(req, { ignoreSearch: true })
    || (req.mode === 'navigate' && await caches.match('./index.html'));
  // nichts im Cache: auf das Netz warten
  return hit || res || network;
}
