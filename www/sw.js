// VOIDRUN - Offline Service Worker for PWA & Mobile Caching
var CACHE_NAME = "voidrun-v3";
var ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./assets/fonts/silkscreen-400-latin-ext.woff2",
  "./assets/fonts/silkscreen-400-latin.woff2",
  "./assets/fonts/silkscreen-700-latin-ext.woff2",
  "./assets/fonts/silkscreen-700-latin.woff2",
  "./js/config.js",
  "./js/storage.js",
  "./js/native.js",
  "./js/i18n.js",
  "./js/audio.js",
  "./js/sprites.js",
  "./js/player.js",
  "./js/obstacles.js",
  "./js/renderer.js",
  "./js/minigames.js",
  "./js/game.js",
  "./js/main.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  e.respondWith(
    caches.match(e.request).then(function (cached) {
      return cached || fetch(e.request);
    })
  );
});
