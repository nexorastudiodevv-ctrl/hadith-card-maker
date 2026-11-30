const CACHE_NAME = 'nabawi-v18';
const assets = [
    'index.html',
    'adhkar.html',
    'adhkar.css',
    'adhkar.js',
    'style.css',
    'script.js',
    'manifest.json',
    'icons.png',
    'data-bukhari.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log('Caching assets...');
            return cache.addAll(assets);
        })
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            // محاولة جلب الملف من الشبكة إذا لم يكن موجوداً في التخزين المؤقت
            return response || fetch(event.request).catch(() => caches.match('index.html'));
        })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(names => Promise.all(
            names
                .filter(name => name !== CACHE_NAME)
                .map(name => caches.delete(name))
        ))
    );
});