const CACHE_NAME = 'medpharm-pwa-v2';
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
        '<div style="font-family:sans-serif;text-align:center;padding:50px 20px;"><h2>Network Required</h2><p>Turn on mobile data or Wi-Fi to take interactive exams or access premium content.<br><br>To read saved papers offline, go back and tap <b>Offline PDFs</b> at the top right.</p></div>',
        { headers: { 'Content-Type': 'text/html' } }
      ))
    );
    return;
  }
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
