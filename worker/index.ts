export interface AssetFetcher {
  fetch(request: Request | string): Promise<Response>;
}

export interface WorkerEnv {
  ASSETS: AssetFetcher;
}

const CANONICAL_HOST = 'survival-protocol.com';
const WWW_HOST = 'www.survival-protocol.com';

const PERMANENT_HOME_REDIRECTS = new Set([
  '/protocol-07',
  '/protocol-07.html',
  '/protocol-7',
  '/protocol-7.html',
  '/protocol-08',
  '/protocol-08.html',
  '/protocol-8',
  '/protocol-8.html',
]);

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.hostname.toLowerCase() === WWW_HOST) {
      const target = `https://${CANONICAL_HOST}${url.pathname}${url.search}`;
      return new Response(null, {
        status: 301,
        headers: {
          Location: target,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    if (PERMANENT_HOME_REDIRECTS.has(url.pathname)) {
      return new Response(null, {
        status: 301,
        headers: {
          Location: '/',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);

    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Frame-Options', 'SAMEORIGIN');

    if (url.searchParams.has('lang')) {
      headers.set('X-Robots-Tag', 'noindex, follow');
    }

    if (url.pathname === '/sw.js') {
      headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
      headers.set('Service-Worker-Allowed', '/');
    } else if (url.pathname === '/manifest.webmanifest') {
      headers.set('Content-Type', 'application/manifest+json; charset=utf-8');
      headers.set('Cache-Control', 'public, max-age=3600');
    }

    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
