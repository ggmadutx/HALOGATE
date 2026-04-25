const CACHE_VERSION = "2";
const STATIC_CACHE_NAME = "halogate-static-v" + CACHE_VERSION;
const DYNAMIC_CACHE_NAME = "halogate-dynamic-v" + CACHE_VERSION;

const STATIC_ASSETS = ["/", "/manifest.json", "/favicon.png"];

const CACHE_STRATEGIES = {
  cacheFirst: ["fonts.googleapis.com", "fonts.gstatic.com", ".woff2", ".woff", ".ttf"],
  networkFirst: ["/api/", ".html"],
  staleWhileRevalidate: [".png", ".jpg", ".svg", ".ico"],
};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((error) => {
        console.warn("Failed to cache some static assets:", error);
      });
    }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(
            (name) =>
              name.startsWith("halogate-") &&
              name !== STATIC_CACHE_NAME &&
              name !== DYNAMIC_CACHE_NAME,
          )
          .map((name) => caches.delete(name)),
      );
    }),
  );
  self.clients.claim();
});

function matchesCacheStrategy(url, patterns) {
  return patterns.some((pattern) => url.includes(pattern));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET") {
    return;
  }

  if (url.pathname.endsWith(".js") || url.pathname.endsWith(".css")) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (matchesCacheStrategy(url.href, CACHE_STRATEGIES.cacheFirst)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (matchesCacheStrategy(url.pathname, CACHE_STRATEGIES.networkFirst)) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (matchesCacheStrategy(url.pathname, CACHE_STRATEGIES.staleWhileRevalidate)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  event.respondWith(networkFirst(request));
});

async function cacheFirst(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(STATIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    return new Response("Offline - resource not available", { status: 503 });
  }
}

async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }

    if (request.destination === "document") {
      return caches.match("/");
    }

    return new Response(
      JSON.stringify({ error: "Offline", message: "You are currently offline" }),
      {
        status: 503,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(DYNAMIC_CACHE_NAME);
  const cachedResponse = await cache.match(request);

  const fetchPromise = fetch(request)
    .then((networkResponse) => {
      if (networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    })
    .catch(() => null);

  return cachedResponse || fetchPromise || new Response("Offline", { status: 503 });
}

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
