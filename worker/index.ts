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

function buildSecurityHeaders(extraHeaders: Record<string, string> = {}): Headers {
  const headers = new Headers(extraHeaders);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  return headers;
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

    const collapsedRawPath = (url.pathname || '/').replace(/\\/g, '/').replace(/\/+/g, '/');
    const prefixMatch = collapsedRawPath.match(/^\/(en|ja|es|de|pt|zh-tw)(?:(\/.*))?$/i);
    const rawSlug = prefixMatch ? prefixMatch[1] : '';
    const normalizedSlug = rawSlug.toLowerCase();
    const hasUppercaseSlug = Boolean(rawSlug && rawSlug !== normalizedSlug);
    const rawRest = prefixMatch ? (prefixMatch[2] || '/') : collapsedRawPath;
    const basePath = normalizeBasePath(rawRest);

    const isArchived = ARCHIVED_PROTOCOL_RE.test(basePath);
    const hadLangParam = url.searchParams.has('lang');
    const isPrefixedStaticAsset = Boolean(normalizedSlug) && STATIC_ROOT_PATHS.has(basePath);

    if (isWww || hasUppercaseSlug || isArchived || hadLangParam || isPrefixedStaticAsset) {
      const cleanParams = new URLSearchParams(url.searchParams);
      let targetSlug = normalizedSlug;

      if (hadLangParam) {
        const rawLang = (cleanParams.get('lang') || '').trim().toLowerCase();
        cleanParams.delete('lang');
        if (LOCALE_SLUG_MAP.has(rawLang)) {
          targetSlug = LOCALE_SLUG_MAP.get(rawLang) || '';
        }
      }

      const targetBase = isArchived ? '/' : basePath;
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
      const location = isWww ? `https://${CANONICAL_HOST}${relativeTarget}` : relativeTarget;
      const isHostOnlyRedirect = isWww && !hasUppercaseSlug && !isArchived && !hadLangParam && !isPrefixedStaticAsset;

      return new Response(null, {
        status: 301,
        headers: buildSecurityHeaders({
          Location: location,
          'Cache-Control': isHostOnlyRedirect ? 'public, max-age=3600' : 'public, max-age=86400',
        }),
      });
    }

    let assetRes: Response;
    try {
      assetRes = await env.ASSETS.fetch(request);
    } catch {
      return new Response('Upstream asset fetch error', {
        status: 502,
        headers: buildSecurityHeaders({ 'Content-Type': 'text/plain; charset=utf-8' }),
      });
    }

    const headers = new Headers(assetRes.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Frame-Options', 'SAMEORIGIN');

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
