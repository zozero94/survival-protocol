export interface AssetFetcher {
  fetch(request: Request | string): Promise<Response>;
}

export interface WorkerEnv {
  ASSETS: AssetFetcher;
}

const CANONICAL_HOST = 'survival-protocol.com';
const WWW_HOST = 'www.survival-protocol.com';

const LOCALE_SLUG_MAP = new Map<string, string>([
  ['ko', ''],
  ['en', 'en'],
  ['ja', 'ja'],
  ['es', 'es'],
  ['de', 'de'],
  ['pt', 'pt'],
  ['zh-tw', 'zh-tw'],
  ['zh-hant', 'zh-tw'],
]);

const STATIC_ROOT_PATHS = new Set(['/sw.js', '/manifest.webmanifest', '/robots.txt', '/sitemap.xml', '/ads.txt']);
const ARCHIVED_PROTOCOL_RE = /^\/protocol-0?[78](?:\.html)?$/i;
const CATEGORY_PARAM_MAP = new Map<string, string>([
  ['food', 'food'],
  ['water', 'food'],
  ['shelter', 'shelter'],
  ['fire', 'shelter'],
  ['tools', 'tools'],
  ['materials', 'materials'],
  ['medicine', 'medicine'],
]);

function applySecurityHeaders(headers: Headers, isHttps: boolean = true): Headers {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isHttps) {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  return headers;
}

function buildSecurityHeaders(extraHeaders: Record<string, string> = {}, isHttps: boolean = true): Headers {
  return applySecurityHeaders(new Headers(extraHeaders), isHttps);
}

function normalizeBasePath(rawPath: string): string {
  const collapsed = (rawPath || '/').replace(/\\/g, '/').replace(/\/+/g, '/');
  if (collapsed === '/index.html') return '/';
  const withoutIndexHtml = collapsed.replace(/\/index\.html$/i, '') || '/';
  const withoutHtml =
    withoutIndexHtml.length > 1 ? withoutIndexHtml.replace(/\.html$/i, '') : withoutIndexHtml;
  return withoutHtml.length > 1 ? withoutHtml.replace(/\/+$/, '') : withoutHtml;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const isWww = url.hostname.toLowerCase() === WWW_HOST;
    const isHttpCanonical = url.protocol === 'http:' && url.hostname.toLowerCase() === CANONICAL_HOST;
    const isHttps = url.protocol === 'https:';

    const collapsedRawPath = (url.pathname || '/').replace(/\\/g, '/').replace(/\/+/g, '/');
    const prefixMatch = collapsedRawPath.match(/^\/(en|ja|es|de|pt|zh-tw)(?:(\/.*))?$/i);
    const rawSlug = prefixMatch ? prefixMatch[1] : '';
    const normalizedSlug = rawSlug.toLowerCase();
    const hasUppercaseSlug = Boolean(rawSlug && rawSlug !== normalizedSlug);
    const rawRest = prefixMatch ? (prefixMatch[2] || '/') : collapsedRawPath;
    const basePath = normalizeBasePath(rawRest);

    const isArchived = ARCHIVED_PROTOCOL_RE.test(basePath);
    const hadLangParam = url.searchParams.has('lang');
    const hadCatParam = basePath === '/' && url.searchParams.has('cat');
    const hadPageParam = basePath === '/' && url.searchParams.has('page');
    const isPrefixedStaticAsset = Boolean(normalizedSlug) && STATIC_ROOT_PATHS.has(basePath);

    if (isWww || isHttpCanonical || hasUppercaseSlug || isArchived || hadLangParam || hadCatParam || hadPageParam || isPrefixedStaticAsset) {
      const cleanParams = new URLSearchParams(url.searchParams);
      let targetSlug = normalizedSlug;

      if (hadLangParam) {
        const rawLang = (cleanParams.get('lang') || '').trim().toLowerCase();
        cleanParams.delete('lang');
        if (LOCALE_SLUG_MAP.has(rawLang)) {
          targetSlug = LOCALE_SLUG_MAP.get(rawLang) || '';
        }
      }

      let targetBase = isArchived ? '/' : basePath;
      if (hadCatParam || hadPageParam) {
        const rawCat = (cleanParams.get('cat') || '').trim().toLowerCase();
        const rawPage = (cleanParams.get('page') || '').trim();
        cleanParams.delete('cat');
        cleanParams.delete('page');
        const catSlug = CATEGORY_PARAM_MAP.get(rawCat);
        const pageNum = parseInt(rawPage, 10);
        const validPage = !Number.isNaN(pageNum) && pageNum >= 2 ? pageNum : 1;
        if (catSlug) {
          targetBase = validPage >= 2 ? `/category/${catSlug}/page/${validPage}` : `/category/${catSlug}`;
        } else if (validPage >= 2) {
          targetBase = `/page/${validPage}`;
        } else {
          targetBase = '/';
        }
      }
      if (STATIC_ROOT_PATHS.has(targetBase)) {
        targetSlug = '';
      }

      const finalPath = targetSlug
        ? targetBase === '/'
          ? `/${targetSlug}`
          : `/${targetSlug}${targetBase}`
        : targetBase;
      const safeFinalPath = /^\/(?:[^/\\]|$)/.test(finalPath) ? finalPath : '/';
      const qs = cleanParams.toString();
      const relativeTarget = `${safeFinalPath}${qs ? `?${qs}` : ''}`;
      const location = (isWww || isHttpCanonical) ? `https://${CANONICAL_HOST}${relativeTarget}` : relativeTarget;
      const isHostOnlyRedirect = (isWww || isHttpCanonical) && !hasUppercaseSlug && !isArchived && !hadLangParam && !hadCatParam && !hadPageParam && !isPrefixedStaticAsset;

      return new Response(null, {
        status: 301,
        headers: buildSecurityHeaders({
          Location: location,
          'Cache-Control': isHostOnlyRedirect ? 'public, max-age=3600' : 'public, max-age=86400',
        }, isHttps),
      });
    }

    let assetRes: Response;
    try {
      assetRes = await env.ASSETS.fetch(request);
    } catch {
      return new Response('Upstream asset fetch error', {
        status: 502,
        headers: buildSecurityHeaders({ 'Content-Type': 'text/plain; charset=utf-8' }, isHttps),
      });
    }

    const headers = applySecurityHeaders(new Headers(assetRes.headers), isHttps);

    if (assetRes.ok) {
      const currentCt = (headers.get('Content-Type') || '').toLowerCase();
      if (url.pathname === '/sw.js') {
        headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
        headers.set('Service-Worker-Allowed', '/');
      } else if (url.pathname === '/assets/tailwind.min.css') {
        headers.set('Content-Type', 'text/css; charset=utf-8');
        headers.set('Cache-Control', 'public, max-age=3600');
      } else if (url.pathname === '/manifest.webmanifest') {
        headers.set('Content-Type', 'application/manifest+json; charset=utf-8');
        headers.set('Cache-Control', 'public, max-age=3600');
      } else if (
        url.pathname === '/rss.xml' ||
        /^\/(?:en|ja|es|de|pt|zh-tw)\/rss\.xml$/i.test(url.pathname)
      ) {
        headers.set('Content-Type', 'application/rss+xml; charset=utf-8');
        headers.set('Cache-Control', 'public, max-age=3600');
      } else if (currentCt.startsWith('text/html') && !currentCt.includes('charset=')) {
        headers.set('Content-Type', 'text/html; charset=utf-8');
      }
    }

    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
