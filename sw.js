// Hot Laps offline cache. Built by tools/web.js; the cache name changes with every build.
var CACHE = 'hotlaps-5455ece55e32-icon3', FILES = ["./","index.html","three.min.js","manifest.webmanifest","fonts/big-shoulders-display-latin-700-normal.woff2","fonts/big-shoulders-display-latin-900-normal.woff2","fonts/hanken-grotesk-latin-400-normal.woff2","fonts/hanken-grotesk-latin-600-normal.woff2","fonts/hanken-grotesk-latin-700-normal.woff2","icons/icon-v2-180.png","icons/icon-v2-192.png","icons/icon-v2-512.png","icons/icon-v2-1024.png"];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('hotlaps-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
// the page itself: network first (an ETag check when nothing changed), the cache after 4 s or offline; everything else: cache first
self.addEventListener('fetch', function (e) {
  var q = e.request; if (q.method !== 'GET') return;
  if (q.mode === 'navigate') {
    e.respondWith(new Promise(function (done) {
      var settled = false, t = setTimeout(function () { caches.match('index.html').then(function (r) { if (!settled && r) { settled = true; done(r); } }); }, 4000);
      fetch(q, { cache: 'no-cache' }).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(CACHE).then(function (k) { k.put('index.html', c); }); } if (!settled) { settled = true; clearTimeout(t); done(r); } })
        .catch(function () { caches.match('index.html').then(function (r) { if (!settled) { settled = true; clearTimeout(t); done(r || Response.error()); } }); });
    }));
    return;
  }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(function (r) { return r || fetch(q); }));
});
