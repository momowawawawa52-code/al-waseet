const CACHE_NAME = "al-waseet-shell-v2";
const APP_SHELL = [
  "/al-waseet/",
  "/al-waseet/index.html",
  "/al-waseet/manifest.webmanifest",
  "/al-waseet/icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_SHELL.map(url => cache.add(url).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("al-waseet-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate" && url.pathname.startsWith("/al-waseet/")) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put("/al-waseet/index.html", response.clone());
        }
        return response;
      } catch (error) {
        return (await caches.match("/al-waseet/index.html")) ||
          new Response("لا يوجد اتصال بالإنترنت. اتصل بالإنترنت ثم أعد فتح الوسيط.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
      }
    })());
  }
});
