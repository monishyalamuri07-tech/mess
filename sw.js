const CACHE = "lputouch-v57";

const ASSETS = [
    "./",
    "./index.html",
    "./jsqr.min.js",
    "./manifest.json?v=42",
    "./student.jpg",
    "./sounds/beep_sound_trimmed.mp3",
    "./icons/icon-192.png?v=42",
    "./icons/icon-192-maskable.png?v=42",
    "./icons/icon-512.png?v=42",
    "./icons/icon-512-maskable.png?v=42"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE).then(cache => cache.addAll(ASSETS))
    );
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(k => k !== CACHE)
                    .map(k => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    // For HTML navigation & manifest.json, ALWAYS use Network-First so app name and UI update immediately
    if (event.request.mode === "navigate" || event.request.url.includes("manifest.json")) {
        event.respondWith(
            fetch(event.request)
                .then(networkResponse => {
                    if (networkResponse && networkResponse.status === 200) {
                        const clone = networkResponse.clone();
                        caches.open(CACHE).then(cache => cache.put(event.request, clone));
                    }
                    return networkResponse;
                })
                .catch(() => caches.match(event.request).then(cached => cached || caches.match("./index.html")))
        );
        return;
    }

    // For other assets, serve cached or fetch & cache
    event.respondWith(
        caches.match(event.request).then(cached => {
            const fetchPromise = fetch(event.request).then(networkResponse => {
                if (networkResponse && networkResponse.status === 200) {
                    const clone = networkResponse.clone();
                    caches.open(CACHE).then(cache => cache.put(event.request, clone));
                }
                return networkResponse;
            }).catch(() => { });

            return cached || fetchPromise;
        })
    );
});
