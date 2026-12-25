// שומר את קבצי האפליקציה כדי שתיפתח מהר וגם בלי אינטרנט
const CACHE = 'captions-v9';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'render.js', 'fonts.js', 'worker.js', 'hebrew.js', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('captions-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.includes('/api/')) return;
  const isFont = u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';
  if (u.origin === location.origin || isFont) {
    // קודם מהרשת (כדי לקבל עדכונים), ואם אין רשת – מהשמור
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
  }
});
