const CACHE_NAME = 'nabawi-v1';
const assets = [
    'index.html',
    'style.css',
    'script.js',
    'manifest.json',
    'icons.png'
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