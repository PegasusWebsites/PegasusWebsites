const CACHE_NAME = "pegasus-hub-shell-v4";
const APP_SHELL = [
  "./index.html",
  "./login.html",
  "./manifest.webmanifest",
  "./css/styles.css",
  "./logo1.png",
  "./assets/logo.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./js/app.js",
  "./js/login.js",
  "./js/pwa.js",
  "./js/firebase.js",
  "./js/firebase-config.js",
  "./js/modules/utils.js",
  "./js/modules/settings.js",
  "./js/modules/prospecting.js",
  "./js/modules/projects.js",
  "./js/modules/dashboard.js",
  "./js/modules/companies.js",
  "./js/modules/funnel.js",
  "./js/modules/meetings.js",
  "./js/prospecting-config.js",
  "./js/modules/auth.js",
  "./js/modules/db.js"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("pegasus-hub-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/.netlify/functions/")) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        const fallback = await cache.match(new URL("./index.html", self.registration.scope).href);
        if (fallback) return fallback;
      }
      return Response.error();
    }
  })());
});
