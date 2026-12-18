import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { PwaService } from '../src/services/pwa.service.ts';
import { getPwaRuntimeScript } from '../src/state/pwa.state.ts';
import { SITE_META, PWA_PATHS, EXTERNAL_RUNTIME_ASSETS } from '../src/site.config.ts';

test('PWA Suite: computeCacheVersion은 결정론적이며 변경에 민감해야 한다', () => {
  const entries1 = [
    { url: '/protocol-01.html', content: '<html>content-a</html>' },
    { url: '/index.html', content: '<html>content-index</html>' },
  ];
  const entries2 = [
    { url: '/protocol-01.html', content: '<html>content-a</html>' },
    { url: '/index.html', content: '<html>content-index</html>' },
  ];
  const externalUrls = [EXTERNAL_RUNTIME_ASSETS.googleFontsCss];

  const version1 = PwaService.computeCacheVersion(entries1, externalUrls);
  const version2 = PwaService.computeCacheVersion(entries2, externalUrls);

  assert.equal(version1, version2, '동일한 콘텐츠와 외부 자원에 대해 해시 버전이 일치해야 합니다.');
  assert.match(version1, /^survival-[a-f0-9]{12}$/, '캐시 버전 형식은 survival-[12자리 16진수]여야 합니다.');

  // 내용 변경 시 버전 변경 검증
  const entriesModified = [
    { url: '/protocol-01.html', content: '<html>content-MODIFIED</html>' },
    { url: '/index.html', content: '<html>content-index</html>' },
  ];
  const versionModified = PwaService.computeCacheVersion(entriesModified, externalUrls);
  assert.notEqual(version1, versionModified, '콘텐츠가 1바이트라도 변경되면 캐시 버전이 달라져야 합니다.');
});

test('PWA Suite: buildServiceWorker는 필수 생명주기와 오프라인 캐시 전략(cleanUrls, ui-strings Network-First, catch 격리)을 포함해야 한다', () => {
  const swCode = PwaService.buildServiceWorker({
    cacheVersion: 'survival-test123456',
    precacheUrls: ['/protocol-01', '/'],
    externalUrls: [EXTERNAL_RUNTIME_ASSETS.googleFontsCss],
    navigationFallback: '/',
  });

  assert.ok(swCode.includes('CACHE_VERSION = "survival-test123456"'), '버전 상수가 주입되어야 합니다.');
  assert.ok(swCode.includes('"/protocol-01"'), '클린 URL 사전 캐시 경로가 포함되어야 합니다.');
  assert.ok(swCode.includes("addEventListener('install'"), 'install 이벤트 핸들러가 존재해야 합니다.');
  assert.ok(swCode.includes("addEventListener('activate'"), 'activate 이벤트 핸들러가 존재해야 합니다.');
  assert.ok(swCode.includes("addEventListener('fetch'"), 'fetch 이벤트 핸들러가 존재해야 합니다.');
  assert.ok(swCode.includes('skipWaiting()'), '즉시 활성화를 위한 skipWaiting이 있어야 합니다.');
  assert.ok(swCode.includes('clients.claim()'), '즉시 제어를 위한 clients.claim이 있어야 합니다.');
  assert.ok(swCode.includes("request.mode === 'navigate'"), '네비게이션 요청 처리가 분기되어야 합니다.');
  assert.ok(swCode.includes("url.pathname === '/assets/ui-strings.js'"), 'ui-strings.js Network-First 분기가 존재해야 합니다.');
  assert.ok(swCode.includes('cleanPrecacheResponse'), 'Cloudflare/CDN 리디렉트 응답 복제 처리가 있어야 합니다.');
  assert.ok(swCode.includes(".replace(/\\.html$/, '')"), 'matchNavigation에서 .html 역정규화가 존재해야 합니다.');
  assert.ok(swCode.includes('resolveOfflineFallback'), 'Subdirectory 언어별 오프라인 루트 폴백이 존재해야 합니다.');
  assert.ok(swCode.includes('.catch(() => offlineResponse())'), '동일 출처 비프리캐시 자산 오프라인 실패 격리가 있어야 합니다.');
});

test('PWA Suite: buildManifest는 유효한 Web App Manifest JSON을 생성해야 한다', () => {
  const manifestRaw = PwaService.buildManifest('/protocol-01.html');
  const manifest = JSON.parse(manifestRaw);

  assert.equal(manifest.name, SITE_META.name);
  assert.equal(manifest.short_name, SITE_META.shortName);
  assert.equal(manifest.start_url, '/protocol-01.html');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, SITE_META.themeColor);
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, '아이콘 배열이 포함되어야 합니다.');
  assert.equal(manifest.icons[0].src, PWA_PATHS.icon);
  assert.ok(manifest.icons.some((i: any) => i.type === 'image/png' && i.sizes === '192x192'), '192x192 PNG 아이콘이 등록되어야 합니다.');
  assert.ok(manifest.icons.some((i: any) => i.type === 'image/png' && i.sizes === '512x512'), '512x512 PNG 아이콘이 등록되어야 합니다.');
});

test('PWA Suite: 빌드된 public/sw.js 문법 무결성, PRECACHE_URLS 디스크 실존 및 opaqueredirect 리디렉션 통과/오프라인 폴백 실행 검증', async () => {
  const publicDir = path.resolve(import.meta.dirname, '../public');
  const swPath = path.join(publicDir, 'sw.js');
  const swCode = fs.readFileSync(swPath, 'utf-8');
  assert.doesNotThrow(() => new vm.Script(swCode, { filename: 'public/sw.js' }), 'public/sw.js에 JS 구문 오류가 없어야 함');
  const match = swCode.match(/const PRECACHE_URLS = (\[[\s\S]*?\]);/);
  assert.ok(match, 'PRECACHE_URLS 배열이 sw.js에 존재해야 함');
  const urls: string[] = JSON.parse(match[1]);
  assert.ok(urls.length >= 50, `PRECACHE_URLS에 핵심 경로가 등록되어야 함 (${urls.length})`);
  assert.equal(
    urls.some((u) => u.startsWith('/images/')),
    false,
    '모바일 초기 대역폭 절감을 위해 호버 WebP(/images/*.webp)는 사전 캐시에서 제외되고 런타임 Cache-First로 처리되어야 함'
  );
  for (const locRoot of ['/en', '/ja', '/es', '/de', '/pt', '/zh-tw']) {
    assert.ok(urls.includes(locRoot), `PRECACHE_URLS에 외국어 루트 ${locRoot}가 등록되어야 함`);
  }
  assert.ok(urls.includes('/assets/tailwind.min.css'), 'PRECACHE_URLS에 자체 호스팅 /assets/tailwind.min.css가 포함되어야 함');
  const tailwindCssPath = path.join(publicDir, 'assets/tailwind.min.css');
  assert.ok(fs.existsSync(tailwindCssPath), 'public/assets/tailwind.min.css 파일이 생성되어야 함');
  assert.ok(fs.statSync(tailwindCssPath).size > 10240, '자체 호스팅 Tailwind CSS 번들이 10KB 이상이어야 함');
  assert.ok(swCode.includes("response.type === 'opaque'"), 'cleanPrecacheResponse는 opaque 리디렉션 응답에서 RangeError를 방지해야 함');
  assert.ok(swCode.includes("'/assets/tailwind.min.css'"), 'sw.js에 /assets/tailwind.min.css 경로가 포함되어야 함');
  for (const htmlRel of ['index.html', 'protocol-01.html', 'about.html']) {
    const htmlContent = fs.readFileSync(path.join(publicDir, htmlRel), 'utf-8');
    assert.strictEqual(htmlContent.includes('cdn.tailwindcss.com'), false, `${htmlRel}에 런타임 cdn.tailwindcss.com이 남아있어서는 안 됨`);
    assert.ok(htmlContent.includes('/assets/tailwind.min.css'), `${htmlRel}에 자체 호스팅 /assets/tailwind.min.css 링크가 포함되어야 함`);
  }
  for (const u of urls) {
    const clean = u === '/' ? '/index.html' : u;
    const directPath = path.join(publicDir, clean);
    const htmlPath = path.join(publicDir, `${clean}.html`);
    const dirIndexPath = path.join(publicDir, clean, 'index.html');
    const existsAsFile =
      (fs.existsSync(directPath) && fs.statSync(directPath).isFile()) ||
      fs.existsSync(htmlPath) ||
      fs.existsSync(dirIndexPath);
    assert.ok(existsAsFile, `PRECACHE 대상 실존 확인 실패: ${u}`);
  }

  // node:vm 기반 opaqueredirect & 오프라인 언어별 폴백 실실행 검증
  const listeners: Record<string, (ev: any) => void> = {};
  const cacheStore = new Map<string, any>();
  cacheStore.set('https://survival-protocol.com/en', { ok: true, status: 200, type: 'basic', body: 'EN_ROOT' });
  cacheStore.set('https://survival-protocol.com/', { ok: true, status: 200, type: 'basic', body: 'KO_ROOT' });
  let mockFetchMode: 'opaqueredirect' | 'offline' = 'opaqueredirect';
  const mockCache = {
    async match(k: string) { return cacheStore.get(k) || undefined; },
    async put(k: string, v: any) { cacheStore.set(k, v); },
  };
  const swCtx: Record<string, any> = {
    location: { origin: 'https://survival-protocol.com', href: 'https://survival-protocol.com/sw.js' },
    caches: { async open() { return mockCache; }, async keys() { return []; }, async delete() { return true; } },
    addEventListener(name: string, fn: (ev: any) => void) { listeners[name] = fn; },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
    fetch: async () => {
      if (mockFetchMode === 'offline') throw new Error('offline');
      return { ok: false, status: 0, type: 'opaqueredirect', clone() { return this; } };
    },
    AbortController,
    URL,
    Response,
    Request,
    Set,
    setTimeout,
    clearTimeout,
  };
  swCtx.self = swCtx;
  vm.runInNewContext(swCode, swCtx);
  assert.ok(typeof listeners.fetch === 'function', 'sw.js fetch 리스너가 등록되어야 함');

  const dispatchNavigate = async (reqUrl: string) => {
    let respondedPromise: Promise<any> | null = null;
    listeners.fetch({
      request: { method: 'GET', mode: 'navigate', url: reqUrl },
      respondWith(p: Promise<any>) { respondedPromise = p; },
    });
    assert.ok(respondedPromise, 'respondWith가 호출되어야 함');
    return respondedPromise;
  };

  mockFetchMode = 'opaqueredirect';
  const langRedirRes = await dispatchNavigate('https://survival-protocol.com/?lang=en');
  assert.strictEqual(langRedirRes.type, 'opaqueredirect', '?lang=en 301 opaqueredirect를 삼키지 않고 그대로 반환해야 함');
  const upperRedirRes = await dispatchNavigate('https://survival-protocol.com/zh-TW/protocol-01');
  assert.strictEqual(upperRedirRes.type, 'opaqueredirect', '/zh-TW/protocol-01 301 opaqueredirect를 그대로 반환해야 함');

  mockFetchMode = 'offline';
  const enFallback = await dispatchNavigate('https://survival-protocol.com/en/protocol-01');
  assert.strictEqual(enFallback.body, 'EN_ROOT', '오프라인 미방문 /en/protocol-01 접근 시 /en 루트로 폴백되어야 함');

  // opaque 리디렉션 응답 cleanPrecacheResponse 실실행 및 tailwind.min.css SWR 확인
  cacheStore.set('https://survival-protocol.com/assets/tailwind.min.css', { ok: true, status: 200, type: 'basic', body: 'CSS_CACHED' });
  let waitPromise: Promise<any> | null = null;
  let swrPromise: Promise<any> | null = null;
  swCtx.fetch = async () => ({ ok: false, status: 0, type: 'opaque', redirected: true, clone() { return this; } });
  listeners.fetch({
    request: { method: 'GET', mode: 'no-cors', url: 'https://survival-protocol.com/assets/tailwind.min.css' },
    respondWith(p: Promise<any>) { swrPromise = p; },
    waitUntil(p: Promise<any>) { waitPromise = p; },
  });
  const cssFast = await swrPromise;
  assert.strictEqual(cssFast.body, 'CSS_CACHED', 'tailwind.min.css는 캐시 존재 시 SWR로 즉시 반환되어야 함');
  if (waitPromise) await waitPromise;
  assert.strictEqual(
    swCtx.cleanPrecacheResponse({ ok: false, status: 0, type: 'opaque', redirected: true }).status,
    0,
    'cleanPrecacheResponse는 opaque status=0 응답에서 RangeError 없이 원본을 반환해야 함'
  );
});

test('PWA Suite: buildIconSvg 및 래스터 192/512 아이콘 PNG 매직 바이트·규격을 만족해야 한다', () => {
  const svg = PwaService.buildIconSvg();
  assert.ok(svg.startsWith('<svg'), 'SVG 루트 태그로 시작해야 합니다.');
  assert.ok(svg.includes('viewBox="0 0 512 512"'), '512x512 뷰포트가 지정되어야 합니다.');
  assert.ok(svg.includes('#fde68a'), 'Stitch 다크 브루탈리즘 앰버 비콘 컬러가 포함되어야 합니다.');
  assert.ok(svg.endsWith('</svg>\n'), 'SVG 닫는 태그로 끝나야 합니다.');

  const assetsDir = path.resolve(import.meta.dirname, '../content/assets');
  for (const name of ['icon-192.png', 'icon-512.png']) {
    const buf = fs.readFileSync(path.join(assetsDir, name));
    assert.ok(buf.byteLength > 1500, `${name} 크기가 충분해야 함 (${buf.byteLength})`);
    assert.deepStrictEqual(
      [...buf.subarray(0, 4)],
      [0x89, 0x50, 0x4e, 0x47],
      `${name} PNG 매직 바이트 검증`
    );
  }
});

test('PWA Suite: getPwaRuntimeScript는 선언적 HTML 속성을 동기화해야 한다', () => {
  const script = getPwaRuntimeScript();
  assert.ok(script.includes("root.setAttribute('data-network'"), '네트워크 상태 감지 속성이 설정되어야 합니다.');
  assert.ok(script.includes("root.setAttribute('data-offline-ready'"), '오프라인 준비 상태 속성이 설정되어야 합니다.');
  assert.ok(script.includes(PWA_PATHS.serviceWorker), '서비스 워커 등록 경로가 포함되어야 합니다.');
});
