const CACHE_NAME = 'nabawi-v33';
const collectionDataFiles = new Set([
    'data-muslim.json',
    'data-abudawud.json',
    'data-tirmidhi.json',
    'data-nasai.json'
]);
const assets = [
    'index.html',
    'seerah.html',
    'adhkar.html',
    'hadith-library.html',
    'seerah.css',
    'seerah.js',
    'adhkar.css',
    'adhkar.js',
    'hadith-library.css',
    'hadith-book-names.js',
    'hadith-library.js',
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
    const requestUrl = new URL(event.request.url);
    const requestFile = requestUrl.pathname.split('/').pop();
    if (requestUrl.origin === self.location.origin && collectionDataFiles.has(requestFile)) {
        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            const cached = await cache.match(event.request);
            if (cached) return cached;

            const response = await fetch(event.request);
            if (response.ok) await cache.put(event.request, response.clone());
            return response;
        })());
        return;
    }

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