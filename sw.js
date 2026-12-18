/* ============================================================================
   Pavan Digital Service - Progressive Web App Service Worker
   Supports GitHub Pages & Local Express | Offline Tools + Font Caching
   ============================================================================ */

const CACHE_VERSION = 'pds-pwa-v15';
const RUNTIME_CACHE = 'pds-runtime-v15';
const FONT_CACHE = 'pds-fonts-v1';

const PRECACHE_URLS = [
    './',
    './index.html',
    './offline.html',
    './style.css?v=12',
    './main.js?v=12',
    './ads-manager.js',
    './whatsapp-widget.js',
    './manifest.webmanifest',
    './favicon.svg',
    './pds-logo.png',
    './logo.png',
    './pwa-192x192.png',
    './pwa-512x512.png',
    './apple-touch-icon.png',
    './exam-tools.html',
    './exam-tools.js',
    './typing-calculator.html',
    './typing-calculator.js',
    './document-checklist.html',
    './document-checklist.js',
    './passport-sheet.html',
    './passport-sheet.js?v=15',
    './pdf-tools.html',
    './pdf-tools.js',
    './application-maker.html',
    './application-maker.js',
    './exam-calendar.html',
    './exam-calendar.js',
    './resume-maker.html',
    './resume-maker.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    const keepCaches = new Set([CACHE_VERSION, RUNTIME_CACHE, FONT_CACHE]);
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.map((key) => (keepCaches.has(key) ? null : caches.delete(key)))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    // Never intercept AdSense, Google Analytics, Firebase APIs, or Apps Script submissions
    if (
        url.hostname.includes('googlesyndication.com') ||
        url.hostname.includes('googleadservices.com') ||
        url.hostname.includes('doubleclick.net') ||
        url.hostname.includes('script.google.com') ||
        url.hostname.includes('firestore.googleapis.com') ||
        url.hostname.includes('identitytoolkit.googleapis.com') ||
        url.hostname.includes('firebaseio.com')
    ) {
        return;
    }

    // Cache-First for Google Fonts, Font Awesome & jsDelivr CDN (pdf-lib, pdf.js)
    if (
        url.hostname === 'fonts.googleapis.com' ||
        url.hostname === 'fonts.gstatic.com' ||
        url.hostname === 'cdnjs.cloudflare.com' ||
        url.hostname === 'cdn.jsdelivr.net'
    ) {
        event.respondWith(
            caches.open(FONT_CACHE).then((cache) =>
                cache.match(request).then((cached) => {
                    if (cached) return cached;
                    return fetch(request).then((response) => {
                        if (response && (response.status === 200 || response.type === 'opaque')) {
                            cache.put(request, response.clone());
                        }
                        return response;
                    }).catch(() => cached);
                })
            )
        );
        return;
    }

    // Only handle same-origin requests beyond CDN fonts
    if (url.origin !== self.location.origin) return;

    // Network-First with Cache + Offline Fallback for HTML navigations
    if (request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html')) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response && response.status === 200) {
                        const copy = response.clone();
                        caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() =>
                    caches.match(request).then((cached) =>
                        cached || caches.match('./offline.html')
                    )
                )
        );
        return;
    }

    // Network-First with Cache Fallback for CSS & JS so deployments never mix new HTML with stale CSS
    if (
        request.destination === 'style' ||
        request.destination === 'script' ||
        url.pathname.endsWith('.css') ||
        url.pathname.endsWith('.js')
    ) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response && response.status === 200) {
                        const copy = response.clone();
                        caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => caches.match(request))
        );
        return;
    }

    // Stale-While-Revalidate for same-origin images and manifest
    event.respondWith(
        caches.match(request).then((cached) => {
            const networkFetch = fetch(request)
                .then((response) => {
                    if (response && response.status === 200) {
                        const copy = response.clone();
                        caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => cached);

            return cached || networkFetch;
        })
    );
});
