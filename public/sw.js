/* 자동 생성 파일 - 직접 수정하지 말 것 (src/services/pwa.service.ts) */
const CACHE_VERSION = "survival-acfd8e281268";
const CACHE_PREFIX = 'survival-';
const PRECACHE_URLS = ["/","/en","/ja","/es","/de","/pt","/zh-tw","/images/pr01-outcome-diagram.webp","/images/pr02-outcome-diagram.webp","/images/pr03-outcome-diagram.webp","/images/pr04-outcome-diagram.webp","/images/pr05-outcome-diagram.webp","/images/pr06-outcome-diagram.webp","/images/pr09-outcome-diagram.webp","/images/pr10-outcome-diagram.webp","/images/pr11-outcome-diagram.webp","/images/pr12-outcome-diagram.webp","/images/pr13-outcome-diagram.webp","/images/pr14-outcome-diagram.webp","/images/pr15-outcome-diagram.webp","/images/pr16-outcome-diagram.webp","/images/pr17-outcome-diagram.webp","/images/pr18-outcome-diagram.webp","/images/pr19-outcome-diagram.webp","/images/pr20-outcome-diagram.webp","/images/pr21-outcome-diagram.webp","/images/pr22-outcome-diagram.webp","/images/pr23-outcome-diagram.webp","/images/pr24-outcome-diagram.webp","/images/pr25-outcome-diagram.webp","/images/pr26-outcome-diagram.webp","/images/pr27-outcome-diagram.webp","/images/pr28-outcome-diagram.webp","/images/pr29-outcome-diagram.webp","/images/pr30-outcome-diagram.webp","/images/pr31-outcome-diagram.webp","/images/pr32-outcome-diagram.webp","/images/pr33-outcome-diagram.webp","/images/pr34-outcome-diagram.webp","/images/pr35-outcome-diagram.webp","/images/pr36-outcome-diagram.webp","/images/pr37-outcome-diagram.webp","/images/pr38-outcome-diagram.webp","/images/pr39-outcome-diagram.webp","/images/pr40-outcome-diagram.webp","/assets/fuse.basic.min.js","/assets/search-index.js","/assets/ui-strings.js","/protocol-01","/protocol-02","/protocol-03","/protocol-04","/protocol-05","/protocol-06","/protocol-09","/protocol-10","/protocol-11","/protocol-12","/protocol-13","/protocol-14","/protocol-15","/protocol-16","/protocol-17","/protocol-18","/protocol-19","/protocol-20","/protocol-21","/protocol-22","/protocol-23","/protocol-24","/protocol-25","/protocol-26","/protocol-27","/protocol-28","/protocol-29","/protocol-30","/protocol-31","/protocol-32","/protocol-33","/protocol-34","/protocol-35","/protocol-36","/protocol-37","/protocol-38","/protocol-39","/protocol-40","/about","/privacy","/terms","/contact","/manifest.webmanifest","/icons/icon.svg","/assets/icon-192.png","/assets/icon-512.png"];
const EXTERNAL_URLS = ["https://cdn.tailwindcss.com","https://fonts.googleapis.com/css2?family=Chivo:ital,wght@0,300;0,400;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@500;700&family=Noto+Sans+KR:wght@400;500;700;900&family=Noto+Sans+JP:wght@400;700&display=swap","https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"];
const NAVIGATION_FALLBACK = "/";
const ALLOWED_EXTERNAL_HOSTS = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

function toAbsolute(path) {
  return new URL(path, self.location.href).href;
}

function isCacheable(response) {
  return Boolean(response) && (response.ok || response.type === 'opaque');
}

async function fetchWithTimeout(request, timeoutMs) {
  if (typeof AbortController !== 'function') return fetch(request);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAndStore(cache, key, request, timeoutMs) {
  const response = timeoutMs ? await fetchWithTimeout(request, timeoutMs) : await fetch(request);
  if (isCacheable(response)) {
    await cache.put(key, cleanPrecacheResponse(response.clone()));
  }
  return response;
}

function offlineResponse() {
  return new Response('Offline: This page is not cached on this device yet. / 오프라인 상태입니다. 이 페이지는 아직 기기에 저장되지 않았습니다.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

function cleanPrecacheResponse(response) {
  if (!response || !response.redirected) return response;
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

async function matchNavigation(cache, url) {
  let cleanPath = url.pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '') || '/';
  if (cleanPath.length > 1) cleanPath = cleanPath.replace(/\/+$/, '');
  const exactClean = await cache.match(url.origin + cleanPath);
  if (exactClean) return exactClean;
  const exactRaw = await cache.match(url.origin + url.pathname);
  if (exactRaw) return exactRaw;
  const alt = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname + '.html';
  return cache.match(url.origin + alt);
}

function resolveOfflineFallback(url) {
  const m = String(url.pathname || '/').match(/^\/(en|ja|es|de|pt|zh-tw)(?:\/|$)/i);
  return m ? ('/' + m[1].toLowerCase()) : NAVIGATION_FALLBACK;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const CORE_REQUIRED_PATHS = new Set(['/', '/assets/fuse.basic.min.js', '/assets/search-index.js', '/assets/ui-strings.js']);
    const BATCH_SIZE = 8;
    for (let i = 0; i < PRECACHE_URLS.length; i += BATCH_SIZE) {
      const batch = PRECACHE_URLS.slice(i, i + BATCH_SIZE);
      await Promise.all(batch.map(async (path) => {
        try {
          const req = new Request(toAbsolute(path), { cache: 'reload' });
          const res = await fetch(req);
          if (!res || !res.ok) {
            throw new Error('Precache failed for ' + path + ' (' + (res ? res.status : 'no response') + ')');
          }
          await cache.put(req.url, cleanPrecacheResponse(res));
        } catch (err) {
          if (CORE_REQUIRED_PATHS.has(path)) {
            throw err;
          }
        }
      }));
    }
    // 외부 자원은 실패해도 설치를 막지 않는다 (네트워크 불안정 대비)
    await Promise.all(EXTERNAL_URLS.map(async (url) => {
      try {
        const response = await fetch(new Request(url, { mode: 'no-cors' }));
        if (isCacheable(response)) await cache.put(url, response);
      } catch (error) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const cachePromise = caches.open(CACHE_VERSION);

  if (request.mode === 'navigate') {
    let cleanNavPath = url.pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '') || '/';
    if (cleanNavPath.length > 1) cleanNavPath = cleanNavPath.replace(/\/+$/, '');
    const key = url.origin + cleanNavPath;
    event.respondWith(cachePromise.then(async (cache) => {
      try {
        if (!url.searchParams.has('lang')) {
          const fresh = await fetchAndStore(cache, key, request, 4000);
          if (fresh && (fresh.ok || fresh.type === 'opaqueredirect')) return fresh;
        } else {
          const freshRedirect = await fetchWithTimeout(request, 4000);
          if (freshRedirect && (freshRedirect.ok || freshRedirect.type === 'opaqueredirect')) return freshRedirect;
        }
      } catch (error) {}
      const cached = await matchNavigation(cache, url);
      if (cached) return cached;
      return (
        (await cache.match(toAbsolute(resolveOfflineFallback(url)))) ||
        (await cache.match(toAbsolute(NAVIGATION_FALLBACK))) ||
        offlineResponse()
      );
    }));
    return;
  }

  if (url.origin === self.location.origin) {
    if (url.pathname === '/assets/search-index.js' || url.pathname === '/assets/ui-strings.js') {
      event.respondWith(cachePromise.then(async (cache) => {
        try {
          const fresh = await fetchAndStore(cache, request.url, request, 4000);
          if (fresh && fresh.ok) return fresh;
        } catch (error) {}
        return (await cache.match(request.url)) || offlineResponse();
      }));
      return;
    }
    event.respondWith(cachePromise.then(async (cache) => {
      const cached = await cache.match(request.url);
      return cached || fetchAndStore(cache, request.url, request).catch(() => offlineResponse());
    }));
    return;
  }

  if (!ALLOWED_EXTERNAL_HOSTS.includes(url.hostname)) return;

  const networkPromise = cachePromise
    .then((cache) => fetchAndStore(cache, request.url, request))
    .catch(() => null);
  event.waitUntil(networkPromise);
  event.respondWith(cachePromise.then(async (cache) => {
    const cached = await cache.match(request.url);
    if (cached) return cached;
    return (await networkPromise) || offlineResponse();
  }));
});
