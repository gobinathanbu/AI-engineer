/* AI Engineer 90 — offline support.
   App files: network first (you always get the newest version online), cache as the offline fallback.
   Fonts and the Python runtime (Pyodide on jsDelivr): cache first, since those URLs are versioned and never change. */
const SHELL = 'ai90-shell-v1', RUNTIME = 'ai90-runtime-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'icons/icon.svg', 'icons/icon-192.png',
  'js/viz.js', 'js/viz2.js', 'js/runner.js', 'js/exercises.js', 'js/exercises2.js', 'js/review.js', 'js/notebook.js',
  'js/interview-data.js', 'js/interview.js', 'js/app.js',
  ...[1, 2, 3, 4, 5, 6].map(n => `js/curriculum/phase${n}.js`)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== RUNTIME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(SHELL).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
    return;
  }
  if (/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(url.hostname)) {
    e.respondWith(caches.open(RUNTIME).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }))));
  }
});
