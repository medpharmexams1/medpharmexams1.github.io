const CACHE_NAME = 'medpharm-pwa-v1';
const CORE_ASSETS = ['./', './index.html', './style.css', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.pathname.endsWith('.pdf')) {
    e.respondWith(
      caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
        return res;
      }))
    );
    return;
  }
  if (url.pathname.includes('mks.html') || url.hostname.includes('selar.com')) {
    e.respondWith(
      fetch(e.request).catch(() => new Response(
        '<h2 style="font-family:sans-serif;text-align:center;margin-top:60px;">Network Required</h2><p style="font-family:sans-serif;text-align:center;">Please turn on mobile data or Wi-Fi to access live exams and premium content.</p>',
        { headers: { 'Content-Type': 'text/html' } }
      ))
    );
    return;
  }
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
