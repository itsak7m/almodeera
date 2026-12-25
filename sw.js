// Other sites can live on the same address, so these names say whose they are.
const CORE = 'almodeera-core-da44a2ae6a8a';
const MAP = 'almodeera-map-ff8005d1ce7a';
const FILES = ["./assets/alexandria-arabic-wght-normal-BMWQQIfH.woff2","./assets/alexandria-latin-wght-normal-9GNYQ01K.woff2","./assets/aref-ruqaa-arabic-400-normal-AKnCEuAE.woff2","./assets/aref-ruqaa-arabic-700-normal-D30apH1C.woff2","./assets/aref-ruqaa-latin-400-normal-BaTgTcXa.woff2","./assets/aref-ruqaa-latin-700-normal-DsYZho2f.woff2","./assets/index-CdFs9WRe.css","./assets/index-Dm8LSRZI.js","./assets/map-Bp8PX4d-.css","./assets/map-CeEJuBjC.js","./assets/maplibre-gl-worker-BPA7b1nu.js","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./index.html","./licenses.txt","./manifest.webmanifest"];
const PIECES = ["./map/amman.pmtiles","./map/jordan.pmtiles","./map/world.pmtiles"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('almodeera-') && name !== CORE && name !== MAP) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

// The map is big, so it comes after the app and a failed download never breaks the camera.
let getting = null;
const getMap = () =>
  (getting ??= (async () => {
    const cache = await caches.open(MAP);
    for (const piece of PIECES) if (!(await cache.match(piece))) await cache.add(piece);
  })().finally(() => {
    getting = null;
  }));

self.addEventListener('message', (event) => {
  if (event.data === 'get-map') event.waitUntil(getMap().catch(() => {}));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    (async () => {
      if (request.mode === 'navigate') return (await caches.match('./index.html')) ?? fetch(request);
      return (await caches.match(request, { ignoreSearch: true })) ?? fetch(request);
    })(),
  );
});
