import { createHash } from 'node:crypto';
import { SITE_META, PWA_PATHS } from '../site.config.ts';

/**
 * 서비스 워커 로직이 바뀌면 이 값을 올린다. 캐시 버전 해시에 포함되어
 * 콘텐츠가 그대로여도 기존 방문자의 캐시가 새 로직으로 교체된다.
 */
export const SW_TEMPLATE_REVISION = 15;

export interface PrecacheEntry {
  url: string;      // 사이트 루트 기준 경로 (예: '/protocol-01')
  content: string;  // 파일 내용 (캐시 버전 해시 계산용)
}

export interface ServiceWorkerOptions {
  cacheVersion: string;
  precacheUrls: string[];
  externalUrls: string[];
  navigationFallback: string;
}

/**
 * [Service Layer]
 * 오프라인 열람(PWA)용 서비스 워커, 웹 앱 매니페스트, 아이콘을 빌드 타임에 생성한다.
 * 모든 메서드는 순수 함수(문자열 반환)이며, 파일 쓰기는 pipeline.ts가 담당한다.
 */
export class PwaService {
  /**
   * 사전 캐시 대상 파일 내용 + 외부 자원 목록 + 템플릿 리비전으로 캐시 버전을 만든다.
   * 콘텐츠가 한 글자라도 바뀌면 sw.js 바이트가 바뀌고, 브라우저가 새 워커를 설치해 캐시를 교체한다.
   */
  public static computeCacheVersion(entries: PrecacheEntry[], externalUrls: string[]): string {
    const hash = createHash('sha256');
    hash.update(`rev:${SW_TEMPLATE_REVISION}\n`);
    for (const entry of [...entries].sort((a, b) => a.url.localeCompare(b.url))) {
      hash.update(`${entry.url}\n${entry.content}\n`);
    }
    for (const url of externalUrls) {
      hash.update(`ext:${url}\n`);
    }
    return `survival-${hash.digest('hex').slice(0, 12)}`;
  }

  /**
   * 캐시 전략
   * - 페이지 이동(navigate): 온라인 시 최신 서버 응답 우선(Network-First) + 오프라인 시 로컬 캐시 즉시 폴백.
   *   ?lang= 요청은 Worker 301 리디렉션(`opaqueredirect`)을 통과시키고 캐시에 저장하지 않는다.
   * - 같은 출처 정적 자원: cache-first (버전 해시로 무효화되므로 안전).
   * - 허용된 외부 CDN/폰트(ALLOWED_EXTERNAL_HOSTS): stale-while-revalidate, opaque 응답 허용.
   * - 그 외 외부 API/텔레메트리(Firebase RTDB, SDK, GA4, AdSense 등): 서비스 워커 가로채기 즉시 바이패스.
   * - 오프라인 + 캐시 미스: navigationFallback 페이지 → 그것도 없으면 최소 안내 문구.
   */
  public static buildServiceWorker(options: ServiceWorkerOptions): string {
    const { cacheVersion, precacheUrls, externalUrls, navigationFallback } = options;

    return `/* 자동 생성 파일 - 직접 수정하지 말 것 (src/services/pwa.service.ts) */
const CACHE_VERSION = ${JSON.stringify(cacheVersion)};
const CACHE_PREFIX = 'survival-';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls)};
const EXTERNAL_URLS = ${JSON.stringify(externalUrls)};
const NAVIGATION_FALLBACK = ${JSON.stringify(navigationFallback)};
const ALLOWED_EXTERNAL_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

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
  // opaque 리디렉션 응답(status === 0)은 new Response() 재래핑 시 RangeError가 발생하므로 원본을 유지한다
  if (response.type === 'opaque' || response.status < 200 || response.status > 599) {
    return response;
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

async function matchNavigation(cache, url) {
  let cleanPath = url.pathname.replace(/\\/index\\.html$/, '').replace(/\\.html$/, '') || '/';
  if (cleanPath.length > 1) cleanPath = cleanPath.replace(/\\/+$/, '');
  const exactClean = await cache.match(url.origin + cleanPath);
  if (exactClean) return exactClean;
  const exactRaw = await cache.match(url.origin + url.pathname);
  if (exactRaw) return exactRaw;
  const alt = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname + '.html';
  return cache.match(url.origin + alt);
}

function resolveOfflineFallback(url) {
  const m = String(url.pathname || '/').match(/^\\/(en|ja|es|de|pt|zh-tw)(?:\\/|$)/i);
  return m ? ('/' + m[1].toLowerCase()) : NAVIGATION_FALLBACK;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const CORE_REQUIRED_PATHS = new Set(['/', '/assets/fuse.basic.min.js', '/assets/search-index.js', '/assets/ui-strings.js', '/assets/tailwind.min.css', '/assets/protocol-runtime.js', '/assets/feed-runtime.js', '/assets/policy-runtime.js']);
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
    let cleanNavPath = url.pathname.replace(/\\/index\\.html$/, '').replace(/\\.html$/, '') || '/';
    if (cleanNavPath.length > 1) cleanNavPath = cleanNavPath.replace(/\\/+$/, '');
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
    if (
      url.pathname === '/assets/search-index.js' ||
      url.pathname === '/assets/ui-strings.js' ||
      url.pathname === '/assets/tailwind.min.css' ||
      url.pathname === '/assets/protocol-runtime.js' ||
      url.pathname === '/assets/feed-runtime.js' ||
      url.pathname === '/assets/policy-runtime.js' ||
      (url.pathname.startsWith('/assets/feed-catalog-') && url.pathname.endsWith('.json'))
    ) {
      event.respondWith(cachePromise.then(async (cache) => {
        const cached = await cache.match(request.url);
        const networkPromise = fetchAndStore(cache, request.url, request, 4000).catch(() => null);
        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        return (await networkPromise) || offlineResponse();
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
`;
  }

  public static buildManifest(startUrl: string): string {
    const manifest = {
      name: SITE_META.name,
      short_name: SITE_META.shortName,
      description: SITE_META.description,
      lang: SITE_META.lang,
      start_url: startUrl,
      scope: '/',
      display: 'standalone',
      background_color: SITE_META.backgroundColor,
      theme_color: SITE_META.themeColor,
      icons: [
        { src: PWA_PATHS.icon, sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      ],
    };
    return JSON.stringify(manifest, null, 2);
  }

  /** Stitch 다크 브루탈리즘 마스터 브랜드 아이콘 (컴퍼스 모놀리스 + 앰버 스파크 비콘) */
  public static buildIconSvg(): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#0b0d10"/>
  <path d="M24 56V24H56M456 24H488V56M24 456V488H56M456 488H488V456" fill="none" stroke="#333333" stroke-width="6" stroke-linecap="square" stroke-linejoin="miter"/>
  <line x1="256" y1="80" x2="256" y2="432" stroke="#333333" stroke-width="4"/>
  <path d="M128 112H384V272L256 408L128 272V112Z" fill="none" stroke="#f8fafc" stroke-width="20" stroke-linecap="square" stroke-linejoin="miter"/>
  <path d="M172 256L256 164L340 256" fill="none" stroke="#f8fafc" stroke-width="18" stroke-linecap="square" stroke-linejoin="miter"/>
  <polygon points="256,220 292,256 256,292 220,256" fill="#fde68a"/>
</svg>
`;
  }
}
