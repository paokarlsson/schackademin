// Höj versionen när någon fil ändras, så hämtas allt på nytt.
const VERSION = 'schack90-v3';
const FILER = ['./', 'chess.js', 'niva.js', 'problem.json', 'instrument-sans.woff2', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILER.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('schack90-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request)).then(r => r || fetch(e.request)));
});
