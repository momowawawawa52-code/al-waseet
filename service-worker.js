"use strict";
const CACHE_NAME = "kom-pwa-v2";
const BASE_PATH = new URL("./", self.location).pathname;
const CORE_FILES = [
  BASE_PATH,
  BASE_PATH + "index.html",
  BASE_PATH + "kom-theme.css",
  BASE_PATH + "manifest.webmanifest",
  BASE_PATH + "icons/app-icon.svg",
  BASE_PATH + "auth.js",
  BASE_PATH + "navigation.js",
  BASE_PATH + "app-install.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("kom-pwa-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  if (!url.pathname.startsWith(BASE_PATH)) return;

  event.respondWith(
    fetch(request).then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        return (await caches.match(BASE_PATH + "index.html")) || Response.error();
      }
      return Response.error();
    })
  );
});