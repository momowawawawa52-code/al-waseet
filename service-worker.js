"use strict";

// منصة كوم — resilient PWA cache
const CACHE_NAME = "kom-pwa-v10-public-signup";
const BASE_PATH = new URL("./", self.location).pathname;
const CORE_FILES = [
  BASE_PATH,
  BASE_PATH + "index.html",
  BASE_PATH + "kom-theme.css",
  BASE_PATH + "kom-home-palette.css",
  BASE_PATH + "kom-page-identities.css",
  BASE_PATH + "kom-brand-tokens.css",
  BASE_PATH + "kom-practical-tools.css",
  BASE_PATH + "manifest.webmanifest",
  BASE_PATH + "icons/kom-icon-registry.json",
  BASE_PATH + "icons/app-icon.svg",
  BASE_PATH + "icons/icon-192.png",
  BASE_PATH + "icons/icon-512.png",
  BASE_PATH + "auth.js",
  BASE_PATH + "navigation.js",
  BASE_PATH + "kom-vehicle-catalog.js",
  BASE_PATH + "kom-ai-client.js",
  BASE_PATH + "kom-practical-tools.js",
  BASE_PATH + "app-install.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Cache each resource independently so one optional asset cannot
    // prevent the installed app's service worker from activating.
    await Promise.all(CORE_FILES.map(async (path) => {
      try {
        const response = await fetch(path, { cache: "reload" });
        if (response && response.ok) {
          await cache.put(path, response);
        }
      } catch (error) {
        console.warn("KOM: precache skipped", path, error);
      }
    }));

    // The category and specialty UI references the 601 approved SVG assets.
    // Cache them in small batches so offline navigation can render the same
    // icon library without creating an unbounded burst of requests.
    try {
      const registryResponse = await cache.match(BASE_PATH + "icons/kom-icon-registry.json");
      if (registryResponse) {
        const registry = await registryResponse.json();
        const iconPaths = [...new Set((registry.items || [])
          .map((item) => item && item.assetPath)
          .filter((path) => typeof path === "string" && /^icons\/library\/[a-z0-9-]+\.svg$/.test(path)))];
        for (let index = 0; index < iconPaths.length; index += 24) {
          const batch = iconPaths.slice(index, index + 24);
          await Promise.all(batch.map(async (assetPath) => {
            const url = BASE_PATH + assetPath;
            try {
              const response = await fetch(url, { cache: "reload" });
              if (response && response.ok) await cache.put(url, response);
            } catch (error) {
              console.warn("KOM: offline icon precache skipped", assetPath, error);
            }
          }));
        }
      }
    } catch (error) {
      console.warn("KOM: icon registry unavailable for offline precache", error);
    }

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("kom-pwa-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE_PATH)) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;

      if (request.mode === "navigate") {
        return (await cache.match(BASE_PATH + "index.html")) || Response.error();
      }

      return Response.error();
    }
  })());
});
