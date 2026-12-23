import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { SeoService } from '../src/services/seo.service.ts';
import { ProtocolGeneratorService } from '../src/services/protocol-generator.service.ts';
import { PROTOCOL_FAQS } from '../src/content/protocol-faqs.ts';
import { renderFaqSection, renderFooter } from '../src/components/index.ts';
import { escapeJsonForScript, isSafeHref } from '../src/utils/sanitize.util.ts';
import { getLocaleRuntimeScript } from '../src/state/locale.state.ts';
import { LOCALE_OG_CODE, LOCALE_URL_SLUG, type SupportedLocale } from '../src/i18n/locales.ts';
import { UI_STRINGS } from '../src/i18n/ui-strings.ts';
import { SEO_CONFIG } from '../src/site.config.ts';
import {
  validateIndexNowKey,
  validateIndexNowEndpoint,
  selectLatestProtocolUrls,
  parseSitemapUrls,
  buildIndexNowPayload,
} from '../scripts/submit-indexnow.ts';
import worker from '../worker/index.ts';

describe('🌐 [Suite 9: SEO & AdSense] 검색엔진 최적화 및 구글 애드센스 규격 전수 검증', () => {
  const protocols = ProtocolGeneratorService.listProtocols();

  it('sitemap.xml은 AdSense 심사 기간 동안 한국어 정본 63개 클린 URL(홈 + 5개 카테고리 + 53편 + 4대 정책)만 중복 없이 포함해야 한다', () => {
    const sitemap = SeoService.generateSitemap(
      protocols.map((p) => ProtocolGeneratorService.getProtocolById(p.protocolId)!.data),
      'https://survival-protocol.com'
    );

    assert.ok(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(sitemap.includes('<loc>https://survival-protocol.com/</loc>'));
    for (const catSlug of ['food', 'shelter', 'tools', 'materials', 'medicine']) {
      assert.ok(sitemap.includes(`<loc>https://survival-protocol.com/category/${catSlug}</loc>`));
    }
    protocols.forEach((p) => {
      const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
      assert.ok(sitemap.includes(`<loc>https://survival-protocol.com/protocol-${num}</loc>`));
    });
    for (const pol of ['/about', '/privacy', '/terms', '/contact']) {
      assert.ok(sitemap.includes(`<loc>https://survival-protocol.com${pol}</loc>`));
    }

    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.strictEqual(locs.length, 1 + 5 + protocols.length + 4, '한국어 정본 URL 수량 일치 (1 + 5 + 53 + 4 = 63)');
    assert.strictEqual(new Set(locs).size, locs.length, 'sitemap.xml 내 중복 <loc> 0건');
    assert.strictEqual(locs.some((u) => /\/(en|ja|es|de|pt|zh-tw)(\/|$)/.test(u)), false, 'noindex 외국어 URL은 sitemap.xml에서 제외되어야 함');
    assert.strictEqual(sitemap.includes('?lang='), false, '비정규 ?lang= URL이 사이트맵에 포함되지 않아야 함');
  });

  it('robots.txt는 Google AdSense 크롤러(Mediapartners-Google) 및 ?lang= 재크롤링은 허용하고 ?sort=/?cat= 파라미터만 차단해야 한다', () => {
    const robots = SeoService.generateRobotsTxt('https://survival-protocol.com');
    assert.ok(robots.includes('User-agent: Mediapartners-Google'));
    assert.ok(robots.includes('User-agent: *'));
    assert.ok(robots.includes('Allow: /'));
    assert.ok(robots.includes('Disallow: /*?sort='));
    assert.ok(robots.includes('Disallow: /*&sort='));
    assert.ok(robots.includes('Disallow: /*?cat='));
    assert.ok(robots.includes('Disallow: /*&cat='));
    assert.strictEqual(/Disallow:.*lang/i.test(robots), false, 'noindex 해독 후 색인 해제를 위해 ?lang=은 robots.txt에서 차단하지 않아야 함');
    assert.ok(robots.includes('Sitemap: https://survival-protocol.com/sitemap.xml'));

    const diskRobots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf-8');
    assert.strictEqual(diskRobots.trim(), robots.trim(), '디스크 public/robots.txt가 SeoService 출력과 1:1 일치해야 함');
  });

  it('?lang= 레거시 쿼리는 Cloudflare Worker 301 정규화로 하위 경로로 통합되고 정적 <head>에는 양방향 hreflang 및 폴백 noindex가 유지되어야 한다', async () => {
    const wranglerRaw = fs.readFileSync(path.resolve('wrangler.jsonc'), 'utf-8');
    const wranglerConfig = JSON.parse(wranglerRaw);
    assert.strictEqual(wranglerConfig.assets?.directory, './public', 'wrangler.jsonc assets.directory는 ./public이어야 함');
    assert.strictEqual(wranglerConfig.assets?.html_handling, 'drop-trailing-slash', 'wrangler.jsonc html_handling은 drop-trailing-slash여야 함');
    assert.strictEqual(wranglerConfig.assets?.not_found_handling, '404-page', 'wrangler.jsonc not_found_handling은 404-page여야 함');
    assert.ok(Array.isArray(wranglerConfig.assets?.run_worker_first), 'run_worker_first 배열이 설정되어야 함');
    assert.ok(wranglerConfig.assets.run_worker_first.includes('/category/*'), 'run_worker_first에 /category/*가 포함되어야 함');
    assert.ok(wranglerConfig.assets.run_worker_first.includes('/page/*'), 'run_worker_first에 /page/*가 포함되어야 함');
    assert.ok(wranglerConfig.assets.run_worker_first.includes('/protocol-*'), 'run_worker_first에 /protocol-*가 포함되어야 함');
    assert.ok(wranglerConfig.assets.run_worker_first.includes('/en/*'), 'run_worker_first에 /en/*가 포함되어야 함');
    assert.ok(wranglerConfig.assets.run_worker_first.includes('/zh-tw/*'), 'run_worker_first에 /zh-tw/*가 포함되어야 함');
    assert.ok(wranglerConfig.assets.run_worker_first.includes('/'), 'run_worker_first에 /가 포함되어야 함');
    assert.equal(wranglerConfig.assets.run_worker_first.includes('/sw.js'), false, 'run_worker_first에서 /sw.js를 제외해 무료 정적 서빙해야 함');
    assert.equal(wranglerConfig.assets.run_worker_first.includes('/manifest.webmanifest'), false, 'run_worker_first에서 /manifest.webmanifest를 제외해 무료 정적 서빙해야 함');
    assert.ok(
      wranglerConfig.previews !== null &&
        typeof wranglerConfig.previews === 'object' &&
        !Array.isArray(wranglerConfig.previews),
      'wrangler.jsonc에 Cloudflare Workers Builds PR 프리뷰(npx wrangler preview)용 previews 블록({})이 존재해야 함'
    );

    const headersFile = fs.readFileSync(path.resolve('public/_headers'), 'utf-8');
    assert.ok(headersFile.includes('X-Content-Type-Options: nosniff'), 'public/_headers에 보안 헤더가 포함되어야 함');

    const mockAssets = {
      fetch: async (req: Request | string) => {
        const u = new URL(typeof req === 'string' ? req : req.url);
        if (u.pathname === '/sw.js') return new Response('// sw', { status: 200, headers: { 'Content-Type': 'application/javascript' } });
        if (u.pathname === '/manifest.webmanifest') return new Response('{}', { status: 200 });
        return new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      },
    };

    const esRedir = await worker.fetch(new Request('https://survival-protocol.com/protocol-36?lang=es'), { ASSETS: mockAssets });
    assert.strictEqual(esRedir.status, 301);
    assert.strictEqual(esRedir.headers.get('Location'), '/es/protocol-36');
    assert.strictEqual(esRedir.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.strictEqual(esRedir.headers.get('X-Frame-Options'), 'SAMEORIGIN');

    const zhRedir = await worker.fetch(new Request('https://survival-protocol.com/?lang=zh-TW'), { ASSETS: mockAssets });
    assert.strictEqual(zhRedir.status, 301);
    assert.strictEqual(zhRedir.headers.get('Location'), '/zh-tw');

    const zhHantRedir = await worker.fetch(new Request('https://survival-protocol.com/?lang=zh-Hant'), { ASSETS: mockAssets });
    assert.strictEqual(zhHantRedir.status, 301);
    assert.strictEqual(zhHantRedir.headers.get('Location'), '/zh-tw');

    const koRedir = await worker.fetch(new Request('https://survival-protocol.com/protocol-36?lang=ko'), { ASSETS: mockAssets });
    assert.strictEqual(koRedir.status, 301);
    assert.strictEqual(koRedir.headers.get('Location'), '/protocol-36');

    const rootKoRedir = await worker.fetch(new Request('https://survival-protocol.com/?lang=ko'), { ASSETS: mockAssets });
    assert.strictEqual(rootKoRedir.status, 301);
    assert.strictEqual(rootKoRedir.headers.get('Location'), '/');

    // 프로토타입 체인 오염(?lang=constructor / ?lang=__proto__) 방어 검증
    for (const protoKey of ['constructor', '__proto__', 'invalid']) {
      const badLangRedir = await worker.fetch(new Request(`https://survival-protocol.com/?lang=${protoKey}`), { ASSETS: mockAssets });
      assert.strictEqual(badLangRedir.status, 301);
      assert.strictEqual(badLangRedir.headers.get('Location'), '/', `?lang=${protoKey}는 루트 /로만 리디렉션되어야 함`);
    }

    // 7개국어 정책 페이지(/en/about, /about?lang=en, /en/about?lang=ko, /zh-TW/about) 라우팅 검증
    const enAboutRes = await worker.fetch(new Request('https://survival-protocol.com/en/about'), { ASSETS: mockAssets });
    assert.strictEqual(enAboutRes.status, 200);

    const polEnRedir = await worker.fetch(new Request('https://survival-protocol.com/about?lang=en'), { ASSETS: mockAssets });
    assert.strictEqual(polEnRedir.status, 301);
    assert.strictEqual(polEnRedir.headers.get('Location'), '/en/about');

    const polKoRedir = await worker.fetch(new Request('https://survival-protocol.com/en/about?lang=ko'), { ASSETS: mockAssets });
    assert.strictEqual(polKoRedir.status, 301);
    assert.strictEqual(polKoRedir.headers.get('Location'), '/about');

    const upperZhAboutRedir = await worker.fetch(new Request('https://survival-protocol.com/zh-TW/about'), { ASSETS: mockAssets });
    assert.strictEqual(upperZhAboutRedir.status, 301);
    assert.strictEqual(upperZhAboutRedir.headers.get('Location'), '/zh-tw/about');

    const swLangRedir = await worker.fetch(new Request('https://survival-protocol.com/sw.js?lang=en'), { ASSETS: mockAssets });
    assert.strictEqual(swLangRedir.status, 301);
    assert.strictEqual(swLangRedir.headers.get('Location'), '/sw.js');

    const prefixedSwRedir = await worker.fetch(new Request('https://survival-protocol.com/en/sw.js'), { ASSETS: mockAssets });
    assert.strictEqual(prefixedSwRedir.status, 301);
    assert.strictEqual(prefixedSwRedir.headers.get('Location'), '/sw.js');

    const prefixedManifestRedir = await worker.fetch(new Request('https://survival-protocol.com/ja/manifest.webmanifest'), { ASSETS: mockAssets });
    assert.strictEqual(prefixedManifestRedir.status, 301);
    assert.strictEqual(prefixedManifestRedir.headers.get('Location'), '/manifest.webmanifest');

    const doubleSlashRedir = await worker.fetch(new Request('https://survival-protocol.com//en/protocol-01?lang=en'), { ASSETS: mockAssets });
    assert.strictEqual(doubleSlashRedir.status, 301);
    assert.strictEqual(doubleSlashRedir.headers.get('Location'), '/en/protocol-01');

    const catRedir = await worker.fetch(new Request('https://survival-protocol.com/?cat=FOOD&lang=ja'), { ASSETS: mockAssets });
    assert.strictEqual(catRedir.status, 301);
    assert.strictEqual(catRedir.headers.get('Location'), '/ja/category/food');

    const pageRedir = await worker.fetch(new Request('https://survival-protocol.com/?page=2'), { ASSETS: mockAssets });
    assert.strictEqual(pageRedir.status, 301);
    assert.strictEqual(pageRedir.headers.get('Location'), '/page/2');

    const upperZhRedir = await worker.fetch(new Request('https://survival-protocol.com/zh-TW/protocol-01'), { ASSETS: mockAssets });
    assert.strictEqual(upperZhRedir.status, 301);
    assert.strictEqual(upperZhRedir.headers.get('Location'), '/zh-tw/protocol-01');

    const enArchivedRedir = await worker.fetch(new Request('https://survival-protocol.com/en/protocol-07'), { ASSETS: mockAssets });
    assert.strictEqual(enArchivedRedir.status, 301);
    assert.strictEqual(enArchivedRedir.headers.get('Location'), '/en');

    const canonRes = await worker.fetch(new Request('https://survival-protocol.com/en/protocol-36'), { ASSETS: mockAssets });
    assert.strictEqual(canonRes.status, 200);
    assert.strictEqual(canonRes.headers.get('X-Robots-Tag'), null, '정규 하위 경로에는 X-Robots-Tag가 없어야 함');
    assert.strictEqual(canonRes.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.strictEqual(canonRes.headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
    assert.strictEqual(canonRes.headers.get('X-Frame-Options'), 'SAMEORIGIN');

    for (const archived of ['/protocol-07', '/protocol-08.html']) {
      const redirRes = await worker.fetch(new Request(`https://survival-protocol.com${archived}`), { ASSETS: mockAssets });
      assert.strictEqual(redirRes.status, 301);
      assert.strictEqual(redirRes.headers.get('Location'), '/');
    }

    const wwwRes = await worker.fetch(new Request('https://www.survival-protocol.com/protocol-36?lang=en'), { ASSETS: mockAssets });
    assert.strictEqual(wwwRes.status, 301);
    assert.strictEqual(wwwRes.headers.get('Location'), 'https://survival-protocol.com/en/protocol-36', 'www + ?lang=en 은 단일 홉 301로 최종 경로에 도달해야 함');

    const swRes = await worker.fetch(new Request('https://survival-protocol.com/sw.js'), { ASSETS: mockAssets });
    assert.strictEqual(swRes.headers.get('Cache-Control'), 'public, max-age=0, must-revalidate');
    assert.strictEqual(swRes.headers.get('Service-Worker-Allowed'), '/');

    const manifestRes = await worker.fetch(new Request('https://survival-protocol.com/manifest.webmanifest'), { ASSETS: mockAssets });
    assert.strictEqual(manifestRes.headers.get('Content-Type'), 'application/manifest+json; charset=utf-8');

    const notOkManifestRes = await worker.fetch(new Request('https://survival-protocol.com/manifest.webmanifest'), {
      ASSETS: { fetch: async () => new Response('Method Not Allowed', { status: 405 }) },
    });
    assert.notStrictEqual(notOkManifestRes.headers.get('Content-Type'), 'application/manifest+json; charset=utf-8', '비-2xx 응답에는 manifest Content-Type을 덮어쓰지 않아야 함');

    const targets = ['index.html', 'protocol-01.html', 'en/protocol-36.html', 'zh-tw/index.html', 'about.html', 'en/about.html'];
    for (const file of targets) {
      const html = fs.readFileSync(path.resolve('public', file), 'utf-8');
      const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)">/);
      assert.ok(canonMatch && !canonMatch[1].includes('?lang='), `${file} canonical은 ?lang= 없는 기본 URL이어야 함`);
      assert.ok(html.includes('hreflang="ko"'), `${file} hreflang="ko" 필수`);
      assert.ok(html.includes('hreflang="x-default"'), `${file} hreflang="x-default" 필수`);

      const scriptMatch = html.match(/<script>\s*\(function\(\)\{\s*try \{\s*var params = new URLSearchParams\(window\.location\.search[\s\S]*?<\/script>/);
      assert.ok(scriptMatch, `${file} <head>에 query noindex 방어 인라인 스크립트가 포함되어야 함`);
      const code = scriptMatch[0].replace(/^<script>|<\/script>$/g, '');

      const runNoindexVm = (search: string) => {
        const appended: Array<{ attrs: Record<string, string>; setAttribute: (k: string, v: string) => void }> = [];
        const doc: any = {
          head: { appendChild: (el: any) => { appended.push(el); return el; } },
          getElementsByTagName: () => [doc.head],
          querySelector: () => null,
          createElement: () => {
            const node: any = {
              attrs: {} as Record<string, string>,
              setAttribute(k: string, v: string) {
                this.attrs[k] = v;
              },
            };
            return node;
          },
        };
        vm.runInNewContext(code, {
          window: { location: { search } },
          document: doc,
          URLSearchParams,
        });
        return appended;
      };

      const injectedEs = runNoindexVm('?lang=es');
      assert.strictEqual(injectedEs.length, 1, `${file} ?lang=es 폴백 접속 시 meta robots가 삽입되어야 함`);
      assert.strictEqual(injectedEs[0].attrs.name, 'robots');
      assert.strictEqual(injectedEs[0].attrs.content, 'noindex, follow');

      const injectedClean = runNoindexVm('');
      assert.strictEqual(injectedClean.length, 0, `${file} 기본 URL 접속 시 meta robots noindex가 삽입되지 않아야 함`);
    }
  });

  it('전 43개 빌드된 HTML은 문서별 고유 메타태그·래스터 og:image(실파일+매직바이트)·TechArticle/HowTo JSON-LD를 완벽히 포함해야 한다', () => {
    const sitemap = fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf-8');
    const allTargets = [
      { file: 'index.html', url: 'https://survival-protocol.com/' },
      { file: 'about.html', url: 'https://survival-protocol.com/about' },
      { file: 'privacy.html', url: 'https://survival-protocol.com/privacy' },
      { file: 'terms.html', url: 'https://survival-protocol.com/terms' },
      { file: 'contact.html', url: 'https://survival-protocol.com/contact' },
      ...protocols.map((p) => {
        const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
        return { file: `protocol-${num}.html`, url: `https://survival-protocol.com/protocol-${num}`, protoId: p.protocolId };
      }),
    ];

    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const item of allTargets) {
      assert.ok(sitemap.includes(`<loc>${item.url}</loc>`), `sitemap.xml에 ${item.url} 누락`);
      const html = fs.readFileSync(path.resolve('public', item.file), 'utf-8');

      // 1. canonical === og:url
      const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)">/);
      const ogUrlMatch = html.match(/<meta\s+property="og:url"\s+content="([^"]+)">/);
      assert.ok(canonMatch && ogUrlMatch, `${item.file} canonical/og:url 존재 필수`);
      assert.strictEqual(canonMatch[1], item.url, `${item.file} canonical URL 불일치`);
      assert.strictEqual(ogUrlMatch[1], canonMatch[1], `${item.file} canonical !== og:url`);

      // 2. title & meta description 유일성/비공백/마크다운 잔존 0건
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/);
      assert.ok(titleMatch && titleMatch[1].trim().length >= 5, `${item.file} title 누락`);
      assert.equal(titles.has(titleMatch[1]), false, `${item.file} title 중복: ${titleMatch[1]}`);
      titles.add(titleMatch[1]);

      const descMatches = [...html.matchAll(/<meta\s+name="description"\s+content="([^"]*)">/g)];
      assert.strictEqual(descMatches.length, 1, `${item.file} meta description은 정확히 1개여야 함`);
      const desc = descMatches[0][1];
      assert.ok(desc.trim().length >= 20, `${item.file} description 분량 부족`);
      assert.equal(/\*\*|\[[^\]]+\]\([^)]+\)/.test(desc), false, `${item.file} description에 마크다운 잔존`);
      assert.equal(descriptions.has(desc), false, `${item.file} description 중복`);
      descriptions.add(desc);

      // 3. og:image === twitter:image & 래스터 포맷(.webp/.jpg/.png) & 디스크 매직바이트 검증
      const ogImgMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)">/);
      const twImgMatch = html.match(/<meta\s+name="twitter:image"\s+content="([^"]+)">/);
      assert.ok(ogImgMatch && twImgMatch, `${item.file} og:image/twitter:image 존재 필수`);
      assert.strictEqual(ogImgMatch[1], twImgMatch[1], `${item.file} og:image !== twitter:image`);
      assert.equal(ogImgMatch[1].endsWith('.svg'), false, `${item.file} og:image가 미지원 .svg 포맷입니다: ${ogImgMatch[1]}`);

      const relImgPath = ogImgMatch[1].replace(/^https:\/\/survival-protocol\.com\//, '');
      const diskImgPath = path.resolve('public', relImgPath);
      assert.ok(fs.existsSync(diskImgPath), `${item.file} og:image 파일 디스크 누락: ${diskImgPath}`);
      const buf = fs.readFileSync(diskImgPath);
      assert.ok(buf.length > 100, `${item.file} og:image 바이트 손상`);
      if (relImgPath.endsWith('.webp')) {
        assert.strictEqual(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${relImgPath} WebP RIFF 매직바이트 불일치`);
        assert.strictEqual(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${relImgPath} WebP 시그니처 불일치`);
      } else if (relImgPath.endsWith('.jpg') || relImgPath.endsWith('.jpeg')) {
        assert.ok(buf[0] === 0xff && buf[1] === 0xd8, `${relImgPath} JPEG 매직바이트 불일치`);
      }

      // 4. 프로토콜 상세 페이지: JSON-LD 파싱 & 참고문헌 섹션 확인
      if (item.protoId) {
        assert.ok(html.includes('id="reference-safety-section"'), `[${item.protoId}] 하단 참고 문헌 및 안전 수칙 섹션 누락`);
        const jsonLdBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
        assert.ok(jsonLdBlocks.length >= 2, `[${item.protoId}] HowTo + TechArticle JSON-LD 필수`);
        const types = jsonLdBlocks.map((b) => JSON.parse(b[1])['@type']);
        assert.ok(types.includes('HowTo'), `[${item.protoId}] HowTo 스키마 누락`);
        assert.ok(types.includes('TechArticle'), `[${item.protoId}] TechArticle 스키마 누락`);
      }
    }
  });

  it('전 6개 글로벌 언어 페이지(/en, /ja, /es, /de, /pt, /zh-tw)는 AdSense 심사 기간 동안 noindex, follow · AdSense 미삽입 · 자기참조 canonical · 현지화 JSON-LD를 만족해야 한다', () => {
    const sitemap = fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf-8');
    const localeChecks: Array<{ slug: string; hreflang: string; ogLocale: string }> = [
      { slug: 'en', hreflang: 'en', ogLocale: LOCALE_OG_CODE.en },
      { slug: 'ja', hreflang: 'ja', ogLocale: LOCALE_OG_CODE.ja },
      { slug: 'es', hreflang: 'es', ogLocale: LOCALE_OG_CODE.es },
      { slug: 'de', hreflang: 'de', ogLocale: LOCALE_OG_CODE.de },
      { slug: 'pt', hreflang: 'pt', ogLocale: LOCALE_OG_CODE.pt },
      { slug: 'zh-tw', hreflang: 'zh-Hant', ogLocale: LOCALE_OG_CODE['zh-TW'] },
    ];

    for (const { slug, hreflang, ogLocale } of localeChecks) {
      const idxUrl = `https://survival-protocol.com/${slug}`;
      assert.strictEqual(sitemap.includes(`<loc>${idxUrl}</loc>`), false, `sitemap.xml에서 noindex 외국어 ${idxUrl} 제외 필수`);
      const idxHtml = fs.readFileSync(path.resolve('public', slug, 'index.html'), 'utf-8');
      assert.ok(idxHtml.includes('<meta name="robots" content="noindex, follow">'), `${slug}/index.html noindex 필수`);
      assert.strictEqual(idxHtml.includes('adsbygoogle.js'), false, `${slug}/index.html AdSense 미삽입 필수`);
      const idxCanon = idxHtml.match(/<link\s+rel="canonical"\s+href="([^"]+)">/);
      const idxOgUrl = idxHtml.match(/<meta\s+property="og:url"\s+content="([^"]+)">/);
      assert.strictEqual(idxCanon?.[1], idxUrl, `${slug}/index.html canonical 불일치`);
      assert.strictEqual(idxOgUrl?.[1], idxUrl, `${slug}/index.html og:url 불일치`);

      for (const pol of ['about', 'privacy', 'terms', 'contact']) {
        const polUrl = `https://survival-protocol.com/${slug}/${pol}`;
        const polHtml = fs.readFileSync(path.resolve('public', slug, `${pol}.html`), 'utf-8');
        assert.ok(polHtml.includes('<meta name="robots" content="noindex, follow">'), `${slug}/${pol}.html noindex 필수`);
        assert.strictEqual(polHtml.includes('adsbygoogle.js'), false, `${slug}/${pol}.html AdSense 미삽입 필수`);
        const polCanon = polHtml.match(/<link\s+rel="canonical"\s+href="([^"]+)">/);
        const polOgUrl = polHtml.match(/<meta\s+property="og:url"\s+content="([^"]+)">/);
        const polOgLocale = polHtml.match(/<meta\s+property="og:locale"\s+content="([^"]+)">/);
        assert.strictEqual(polCanon?.[1], polUrl, `${slug}/${pol}.html canonical 불일치`);
        assert.strictEqual(polOgUrl?.[1], polUrl, `${slug}/${pol}.html og:url 불일치`);
        assert.strictEqual(polOgLocale?.[1], ogLocale, `${slug}/${pol}.html og:locale 불일치`);
      }

      for (const p of protocols) {
        const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
        const expectedUrl = `https://survival-protocol.com/${slug}/protocol-${num}`;
        const html = fs.readFileSync(path.resolve('public', slug, `protocol-${num}.html`), 'utf-8');
        assert.ok(html.includes('<meta name="robots" content="noindex, follow">'), `${slug}/protocol-${num} noindex 필수`);
        assert.strictEqual(html.includes('adsbygoogle.js'), false, `${slug}/protocol-${num} AdSense 미삽입 필수`);
        const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)">/);
        const ogUrlMatch = html.match(/<meta\s+property="og:url"\s+content="([^"]+)">/);
        assert.strictEqual(canonMatch?.[1], expectedUrl, `${slug}/protocol-${num}.html canonical 불일치`);
        assert.strictEqual(ogUrlMatch?.[1], expectedUrl, `${slug}/protocol-${num}.html og:url 불일치`);

        const jsonLdBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((b) => JSON.parse(b[1]));
        const howTo = jsonLdBlocks.find((d) => d['@type'] === 'HowTo');
        const tech = jsonLdBlocks.find((d) => d['@type'] === 'TechArticle');
        const faq = jsonLdBlocks.find((d) => d['@type'] === 'FAQPage');
        assert.strictEqual(howTo?.url, expectedUrl, `${slug}/protocol-${num} HowTo.url 불일치`);
        assert.strictEqual(tech?.inLanguage, hreflang, `${slug}/protocol-${num} TechArticle.inLanguage 불일치`);
        assert.strictEqual(tech?.publishingPrinciples, `https://survival-protocol.com/${slug}/about`, `${slug}/protocol-${num} TechArticle.publishingPrinciples 현지화 불일치`);
        assert.strictEqual(tech?.mainEntityOfPage?.['@id'], expectedUrl, `${slug}/protocol-${num} TechArticle.@id 불일치`);
        assert.strictEqual(
          tech?.publisher?.logo?.url,
          'https://survival-protocol.com/assets/icon-512.png',
          `${slug}/protocol-${num} TechArticle publisher.logo.url 불일치`
        );
        if (faq) {
          assert.strictEqual(faq.inLanguage, hreflang, `${slug}/protocol-${num} FAQPage.inLanguage 불일치`);
        }
      }
    }
    assert.ok(fs.existsSync(path.resolve('public/assets/icon-512.png')), 'public/assets/icon-512.png 실존 필수');
    const ja1 = fs.readFileSync(path.resolve('public/ja/protocol-01.html'), 'utf-8');
    const zh1 = fs.readFileSync(path.resolve('public/zh-tw/protocol-01.html'), 'utf-8');
    assert.ok(/"totalTime"\s*:\s*"P/.test(ja1), 'ja/protocol-01 HowTo totalTime 누락 금지');
    assert.ok(/"totalTime"\s*:\s*"P/.test(zh1), 'zh-tw/protocol-01 HowTo totalTime 누락 금지');

    // buildLocalizedPathClient() VM 실실행 검증 (정책 페이지 포함 7개국어 하위 경로 일관성)
    const localeScriptCode = getLocaleRuntimeScript();
    const fnMatch = localeScriptCode.match(/var LOCALE_SLUGS_CLIENT = [\s\S]*?function buildLocalizedPathClient\(targetLocale\)\s*\{[\s\S]*?\n\s{4}\}/);
    assert.ok(fnMatch, 'locale.state.ts에 buildLocalizedPathClient 정의가 있어야 함');
    const runBuildPath = (pathname: string, targetLocale: string) => {
      const ctx: Record<string, any> = {
        window: { location: { pathname, hash: '' } },
      };
      return vm.runInNewContext(`${fnMatch[0]}; buildLocalizedPathClient(${JSON.stringify(targetLocale)});`, ctx);
    };
    assert.strictEqual(runBuildPath('/about', 'en'), '/en/about');
    assert.strictEqual(runBuildPath('/en/privacy', 'ja'), '/ja/privacy');
    assert.strictEqual(runBuildPath('/zh-tw/terms', 'ko'), '/terms');
  });

  it('ads.txt는 구글 공식 AdSense 규격 형식을 만족해야 한다', () => {
    const adsTxt = SeoService.generateAdsTxt();
    assert.strictEqual(adsTxt.trim(), 'google.com, pub-4169469417741632, DIRECT, f08c47fec0942fa0');
  });

  it('generateJsonLd / generateArticleJsonLd / stripMarkdown는 유효한 스키마와 따옴표·XSS 안전성을 보장해야 한다', () => {
    const proto1 = JSON.parse(JSON.stringify(ProtocolGeneratorService.getProtocolById('PR-01')!.data));
    proto1.summary = '**깨끗한** [물](/protocol-01) "따옴표" </script><script>alert(1)</script>';
    const jsonLdRaw = SeoService.generateJsonLd(proto1, 'https://survival-protocol.com');
    assert.equal(jsonLdRaw.includes('</script'), false, 'HowTo JSON-LD는 </script 태그 조기 탈출을 이스케이프해야 함');
    assert.equal(jsonLdRaw.includes('&quot;'), false, 'JSON-LD 문자열 내부에 리터럴 &quot;가 혼입되면 안 됨');

    const parsed = JSON.parse(jsonLdRaw);
    assert.strictEqual(parsed['@context'], 'https://schema.org');
    assert.strictEqual(parsed['@type'], 'HowTo');
    assert.strictEqual(parsed.name, proto1.title);
    assert.strictEqual(parsed.description, '깨끗한 물 "따옴표" </script><script>alert(1)</script>');
    assert.strictEqual(parsed.step.length, proto1.steps.length);
    assert.ok(parsed.step[0].name.includes(proto1.steps[0].title));
    assert.strictEqual(parsed.supply.length, proto1.materials.length);

    const articleRaw = SeoService.generateArticleJsonLd(proto1, 'https://survival-protocol.com', 'https://survival-protocol.com/images/pr01-outcome-diagram.webp');
    assert.equal(articleRaw.includes('</script'), false, 'TechArticle JSON-LD </script 탈출 방어');
    const articleParsed = JSON.parse(articleRaw);
    assert.strictEqual(articleParsed['@type'], 'TechArticle');
    assert.strictEqual(articleParsed.image, 'https://survival-protocol.com/images/pr01-outcome-diagram.webp');
  });

  it('renderAdsenseHeadScript는 기본 설정된 공식 클라이언트 ID(ca-pub-4169469417741632)와 메타/스크립트 태그를 반환해야 한다', () => {
    const tag = SeoService.renderAdsenseHeadScript();
    assert.ok(tag.includes('<meta name="google-adsense-account" content="ca-pub-4169469417741632">'));
    assert.ok(tag.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4169469417741632'));
  });

  it('generateFaqJsonLd는 유효한 Schema.org FAQPage 스키마를 생성하고 악성 <script> XSS 탈출을 방어해야 한다', () => {
    const maliciousFaqs = [
      {
        question: '주의할 점은?</script><script>alert(1)</script>',
        causeDiagnostic: '테스트 "원인"',
        resolution: '안전 조치 </script>',
      },
      ...(PROTOCOL_FAQS['PR-01'] || []),
    ];
    const jsonLdRaw = SeoService.generateFaqJsonLd(maliciousFaqs);
    assert.ok(jsonLdRaw, 'FAQ JSON-LD 문자열이 생성되어야 합니다.');
    assert.equal(jsonLdRaw.includes('<script'), false, 'JSON-LD 내부에는 태그 조기 탈출 방지를 위해 < 문자가 유니코드 이스케이프되어야 합니다.');
    assert.equal(jsonLdRaw.includes('</script'), false, 'JSON-LD 내부에 </script가 노출되면 안 됩니다.');
    const parsed = JSON.parse(jsonLdRaw);

    assert.strictEqual(parsed['@context'], 'https://schema.org');
    assert.strictEqual(parsed['@type'], 'FAQPage');
    assert.strictEqual(parsed.mainEntity.length, maliciousFaqs.length);
    assert.strictEqual(parsed.mainEntity[0]['@type'], 'Question');
    assert.strictEqual(parsed.mainEntity[0].name, maliciousFaqs[0].question);
  });

  it('SeoService.generateFaqJsonLd 및 renderFaqSection 빈 데이터 엣지 케이스 방어 검증', () => {
    assert.strictEqual(SeoService.generateFaqJsonLd([]), null);
    assert.strictEqual(SeoService.generateFaqJsonLd(null as any), null);
    assert.strictEqual(renderFaqSection([]), '');
    assert.strictEqual(renderFaqSection(), '');
  });

  it('전체 프로토콜 HTML(전 38편)은 접이식 FAQ, 마크다운 정제된 JSON-LD, HowTo.totalTime, 보안 유틸 무결성을 탑재해야 한다', () => {
    assert.strictEqual(SeoService.parseIsoDuration('30분'), 'PT30M');
    assert.strictEqual(SeoService.parseIsoDuration('1시간 20분'), 'PT1H20M');
    assert.strictEqual(SeoService.parseIsoDuration('2시간 (대나무 40분 + 냉각 20분 + 끓이기 1시간)'), 'PT2H');
    assert.strictEqual(SeoService.parseIsoDuration('여과 2시간 + 햇빛 살균 6시간 (포함)'), 'PT8H');
    assert.strictEqual(SeoService.parseIsoDuration('바닥 깔창 제작 15분 / 3~4시간 주기 교체 2분'), 'PT15M');
    assert.strictEqual(SeoService.parseIsoDuration('즉각 대응 (3분 + 20~40분 집중 냉각)'), 'PT23M');
    assert.strictEqual(SeoService.parseIsoDuration('invalid'), undefined);
    assert.doesNotThrow(() => escapeJsonForScript(undefined));
    assert.strictEqual(escapeJsonForScript(undefined), 'null');
    assert.strictEqual(isSafeHref('//evil.com'), false);
    assert.strictEqual(isSafeHref('http:alert(1)'), false);
    assert.strictEqual(isSafeHref('https://survival-protocol.com/protocol-01'), true);
    assert.strictEqual(isSafeHref('/about'), true);

    const publicDir = path.resolve('public');
    protocols.forEach((p) => {
      const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
      const filePath = path.join(publicDir, `protocol-${num}.html`);
      assert.ok(fs.existsSync(filePath), `HTML 파일이 존재해야 합니다: ${filePath}`);

      const html = fs.readFileSync(filePath, 'utf-8');
      assert.strictEqual(/Step \d+:\s*(?:\d+단계|Step \d+)/.test(html), false, `[${p.protocolId}] HowToStep.name 접두사 중복 금지`);

      // 1. FAQ 섹션 마크업 존재 여부
      assert.ok(
        html.includes('aria-labelledby="faq-section-heading"'),
        `[${p.protocolId}] 접이식 FAQ 섹션 아코디언이 누락되었습니다.`
      );

      // 2. 가독성을 위해 기본 상태에서 접혀있어야 함 (<details> without open, #faq-section 스코프 한정)
      const faqSectionStart = html.indexOf('aria-labelledby="faq-section-heading"');
      const faqSlice = faqSectionStart >= 0 ? html.slice(faqSectionStart, faqSectionStart + 12000) : '';
      const detailsMatches = faqSlice.match(/<details\b[^>]*>/g) || [];
      assert.ok(detailsMatches.length >= 2, `[${p.protocolId}] 최소 2개 이상의 FAQ 아코디언이 있어야 합니다.`);
      for (const d of detailsMatches) {
        assert.ok(
          !d.includes(' open'),
          `[${p.protocolId}] 사용자의 쾌적한 열람을 위해 FAQ는 기본 접힘 상태(open 속성 없음)여야 합니다: ${d}`
        );
      }

      // 3. Schema.org HowTo totalTime & FAQPage JSON-LD (마크다운 ** 미노출)
      assert.ok(
        /"totalTime":\s*"P(?:\d+D)?(?:T(?:\d+H)?(?:\d+M)?)?"/.test(html),
        `[${p.protocolId}] HowTo JSON-LD totalTime(ISO 8601)이 누락되었습니다.`
      );
      const faqLdMatch = html.match(/id="faq-json-ld"[^>]*>([\s\S]*?)<\/script>/);
      assert.ok(faqLdMatch, `[${p.protocolId}] Schema.org FAQPage JSON-LD가 누락되었습니다.`);
      assert.ok(/"@type":\s*"FAQPage"/.test(faqLdMatch[1]));
      assert.strictEqual(/\*\*/.test(faqLdMatch[1]), false, `[${p.protocolId}] FAQPage JSON-LD에 마크다운 **가 남지 않아야 함`);
    });
  });

  it('Stage 1 SEO: 상세/인덱스 페이지와 클라이언트 핫스왑 <title>이 검색 키워드 전방 배치 포맷을 유지해야 한다', () => {
    const koIdxHtml = fs.readFileSync(path.resolve('public/index.html'), 'utf-8');
    const koIdxTitle = koIdxHtml.match(/<title\b[^>]*>([^<]+)<\/title>/)?.[1] || '';
    assert.strictEqual(koIdxTitle, UI_STRINGS.ko.indexPageTitle, 'index.html <title>은 indexPageTitle과 일치해야 함');

    const enIdxHtml = fs.readFileSync(path.resolve('public/en/index.html'), 'utf-8');
    const enIdxTitle = enIdxHtml.match(/<title\b[^>]*>([^<]+)<\/title>/)?.[1] || '';
    assert.strictEqual(enIdxTitle.replace(/&amp;/g, '&'), UI_STRINGS.en.indexPageTitle, 'en/index.html <title>은 en indexPageTitle과 일치해야 함');

    const p47Html = fs.readFileSync(path.resolve('public/protocol-47.html'), 'utf-8');
    const p47Title = p47Html.match(/<title\b[^>]*>([^<]+)<\/title>/)?.[1] || '';
    assert.ok(p47Title.includes(' | 재난에서 살아남기'), `상세 <title> 키워드|브랜드 형식 확인 (실제: ${p47Title})`);
    assert.ok(p47Title.indexOf('지진') < p47Title.indexOf('|'), '상세 제목 키워드가 | 기호보다 앞에 와야 함');

    const enP47Html = fs.readFileSync(path.resolve('public/en/protocol-47.html'), 'utf-8');
    const enP47Title = enP47Html.match(/<title\b[^>]*>([^<]+)<\/title>/)?.[1] || '';
    assert.ok(enP47Title.endsWith('| SURVIVAL PROTOCOL'), `영문 상세 <title> 브랜드 접미사 확인 (실제: ${enP47Title})`);
    assert.ok(enP47Title.indexOf('|') > 10, '영문 상세 제목 키워드가 브랜드명보다 앞에 와야 함');

    const localeScript = getLocaleRuntimeScript();
    assert.ok(localeScript.includes("el.textContent = proto[field] + ' | ' + cleanBrand;"), 'locale.state.ts 클라이언트 <title> 갱신도 키워드 전방 형식이어야 함');
    assert.equal(/\bif\s*\(\s*lang\s*===\s*'ko'\s*\)/.test(localeScript), false, 'switchLocale 내부에 미선언 변수 lang 참조가 남아있어선 안 됨');

    // node:vm 기반 switchLocale('en') 실실행 회귀 검증 (ReferenceError, crosslink 로케일 접두사, 제휴 배너 숨김)
    const makeEl = (tag: string, attrs: Record<string, string> = {}) => {
      const classes = new Set<string>();
      const el: any = {
        tagName: tag.toUpperCase(),
        id: attrs.id || '',
        textContent: '',
        innerHTML: '',
        placeholder: '',
        className: '',
        classList: {
          add: (...c: string[]) => c.forEach((x) => classes.add(x)),
          remove: (...c: string[]) => c.forEach((x) => classes.delete(x)),
          contains: (x: string) => classes.has(x),
        },
        getAttribute: (k: string) => (k in attrs ? attrs[k] : null),
        setAttribute: (k: string, v: string) => { attrs[k] = String(v); },
      };
      return el;
    };
    const titleEl = makeEl('title', { 'data-proto': 'title' });
    const summaryEl = makeEl('p', { 'data-proto': 'summary' });
    const affiliateEl = makeEl('aside', { 'data-ko-only-affiliate': 'true' });
    const bySelector: Record<string, any[]> = {
      '[data-i18n]': [],
      '[data-i18n-placeholder]': [],
      '[data-proto]': [titleEl, summaryEl],
      '[data-proto-item]': [],
      '[data-proto-fatal]': [],
      '[data-proto-outcome]': [],
      '[data-proto-faq]': [],
      'text[data-svg-step]': [],
      'text[data-svg-outcome-label]': [],
      '[data-svg-legend-step]': [],
      '[data-svg-legend-outcome-idx]': [],
      '[data-locale-btn]': [],
      '[data-ko-only-affiliate]': [affiliateEl],
    };
    const vmCtx: Record<string, any> = {
      window: {
        __PROTOCOLS__: {
          en: {
            protocolId: 'PR-01',
            title: 'Wilderness Water Filter',
            summary: 'See [Clay Hearth](/protocol-06#step-01) next.',
            steps: [],
          },
        },
        __UI_STRINGS__: UI_STRINGS,
        __PROTOCOL_BASE_PATH__: '/protocol-01',
        location: { pathname: '/protocol-01', hash: '', href: 'https://survival-protocol.com/protocol-01' },
      },
      document: {
        title: '',
        documentElement: { lang: 'ko', getAttribute: () => 'ko', removeAttribute: () => {} },
        getElementById: () => null,
        querySelectorAll: (sel: string) => bySelector[sel] || [],
        addEventListener: () => {},
      },
      showToast: () => {},
    };
    vmCtx.window.document = vmCtx.document;
    vm.runInNewContext(`${localeScript}\nwindow.__switchLocaleTest = switchLocale;`, vmCtx);
    assert.doesNotThrow(() => vmCtx.window.__switchLocaleTest('en'), 'switchLocale("en") 실행 시 ReferenceError가 없어야 함');
    assert.strictEqual(titleEl.textContent, 'Wilderness Water Filter | SURVIVAL PROTOCOL');
    assert.ok(summaryEl.innerHTML.includes('href="/en/protocol-06#step-01"'), '비한국어 핫스왑 크로스링크에 /en 접두사가 반영되어야 함');
    assert.strictEqual(affiliateEl.classList.contains('hidden'), true, '비한국어 전환 시 한국어 제휴 요소는 hidden 처리되어야 함');
  });

  it('Stage 1 RSS: 7개국어 RSS 2.0 피드 생성, HTML autodiscovery, Footer 링크 및 Worker Content-Type이 무결해야 한다', async () => {
    const sampleProtos = [
      {
        ...ProtocolGeneratorService.getProtocolById('PR-01')!.data,
        summary: '**굵은 요약** & <script>테스트</script> [흙탕물 필터](/protocol-01)',
      },
    ];
    const generatedKoRss = SeoService.generateRssFeed(sampleProtos, 'ko', 'https://survival-protocol.com');
    assert.equal(generatedKoRss.includes('<script>테스트'), false, 'RSS XML에 미이스케이프 태그가 노출되면 안 됨');
    assert.ok(generatedKoRss.includes('&lt;script&gt;'), 'RSS XML <description> 특수문자 XML 이스케이프 검증');

    for (const [localeKey, slug] of Object.entries(LOCALE_URL_SLUG) as Array<[SupportedLocale, string]>) {
      const rssDiskPath = slug ? path.resolve('public', slug, 'rss.xml') : path.resolve('public', 'rss.xml');
      assert.ok(fs.existsSync(rssDiskPath), `${localeKey} rss.xml 파일이 빌드되어야 함: ${rssDiskPath}`);
      const rssXml = fs.readFileSync(rssDiskPath, 'utf-8');
      assert.ok(rssXml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), `${localeKey} rss.xml XML 헤더 필수`);
      assert.ok(rssXml.includes('<rss version="2.0"'), `${localeKey} rss.xml RSS 2.0 선언 필수`);
      assert.ok(rssXml.includes('<item>') && rssXml.includes('/protocol-47'), `${localeKey} rss.xml에 최신 프로토콜 포함 필수`);

      const expectedRssUrl = slug ? `https://survival-protocol.com/${slug}/rss.xml` : 'https://survival-protocol.com/rss.xml';
      assert.ok(rssXml.includes(`href="${expectedRssUrl}"`), `${localeKey} rss.xml atom:link self 참조 일치 필수`);

      const htmlDiskPath = slug ? path.resolve('public', slug, 'index.html') : path.resolve('public', 'index.html');
      const idxHtml = fs.readFileSync(htmlDiskPath, 'utf-8');
      assert.ok(idxHtml.includes(`type="application/rss+xml"`) && idxHtml.includes(expectedRssUrl), `${localeKey} index <head> RSS alternate 링크 필수`);

      const footerHtml = renderFooter('index', localeKey, '/');
      assert.ok(footerHtml.includes('/category/food'), `${localeKey} Footer 정적 카테고리 링크 필수`);
      assert.strictEqual(footerHtml.includes('/sitemap.xml'), false, `${localeKey} Footer에 /sitemap.xml 노출 금지`);
      assert.strictEqual(footerHtml.includes('/manifest.webmanifest'), false, `${localeKey} Footer에 /manifest.webmanifest 노출 금지`);
    }

    const mockAssets = {
      fetch: async (req: Request) => {
        const u = new URL(req.url);
        if (u.pathname === '/assets/tailwind.min.css') {
          return new Response('body{margin:0}', { status: 200, headers: { 'Content-Type': 'text/plain' } });
        }
        if (u.pathname.endsWith('.xml')) {
          return new Response('<?xml version="1.0"?><rss version="2.0"></rss>', { status: 200 });
        }
        return new Response('<!DOCTYPE html><html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } });
      },
    };
    const koRssRes = await worker.fetch(new Request('https://survival-protocol.com/rss.xml'), { ASSETS: mockAssets });
    assert.strictEqual(koRssRes.status, 200);
    assert.strictEqual(koRssRes.headers.get('Content-Type'), 'application/rss+xml; charset=utf-8');

    const enRssRes = await worker.fetch(new Request('https://survival-protocol.com/en/rss.xml'), { ASSETS: mockAssets });
    assert.strictEqual(enRssRes.status, 200);
    assert.strictEqual(enRssRes.headers.get('Content-Type'), 'application/rss+xml; charset=utf-8');

    const cssRes = await worker.fetch(new Request('https://survival-protocol.com/assets/tailwind.min.css'), { ASSETS: mockAssets });
    assert.strictEqual(cssRes.status, 200);
    assert.strictEqual(cssRes.headers.get('Content-Type'), 'text/css; charset=utf-8');
    assert.strictEqual(cssRes.headers.get('Cache-Control'), 'public, max-age=3600');

    const htmlRes = await worker.fetch(new Request('https://survival-protocol.com/protocol-01'), { ASSETS: mockAssets });
    assert.strictEqual(htmlRes.status, 200);
    assert.strictEqual(htmlRes.headers.get('Content-Type'), 'text/html; charset=utf-8');
    assert.ok(htmlRes.headers.get('Strict-Transport-Security')?.includes('max-age='));

    const httpRedirRes = await worker.fetch(new Request('http://survival-protocol.com/protocol-01'), { ASSETS: mockAssets });
    assert.strictEqual(httpRedirRes.status, 301);
    assert.strictEqual(httpRedirRes.headers.get('Location'), 'https://survival-protocol.com/protocol-01');

    const webpAssets = {
      fetch: async () => new Response(new Uint8Array([82, 73, 70, 70]), { status: 200, headers: { 'Content-Type': 'image/webp' } }),
    };
    const webpRes = await worker.fetch(new Request('https://survival-protocol.com/images/pr01-icon.webp'), { ASSETS: webpAssets });
    assert.strictEqual(webpRes.status, 200);
    assert.strictEqual(webpRes.headers.get('Content-Type'), 'image/webp');

    const failAssets = { fetch: async () => { throw new Error('upstream down'); } };
    const errRes = await worker.fetch(new Request('https://survival-protocol.com/protocol-01'), { ASSETS: failAssets });
    assert.strictEqual(errRes.status, 502);
  });

  it('Stage 1 Verification & IndexNow: 네이버 인증 태그 렌더링, public 키 파일 및 submit-indexnow 헬퍼가 정확해야 한다', () => {
    const tags = SeoService.renderVerificationMetaTags({
      googleSiteVerification: 'test-google-token',
      naverSiteVerification: 'test-naver-token',
    });
    assert.ok(tags.includes('<meta name="google-site-verification" content="test-google-token">'));
    assert.ok(tags.includes('<meta name="naver-site-verification" content="test-naver-token">'));
    if (SEO_CONFIG.naverSiteVerification) {
      const idxHtml = fs.readFileSync(path.resolve('public/index.html'), 'utf-8');
      assert.ok(
        idxHtml.includes(`<meta name="naver-site-verification" content="${SEO_CONFIG.naverSiteVerification}">`),
        '빌드된 public/index.html에 naver-site-verification 메타태그가 포함되어야 함'
      );
    }

    assert.strictEqual(validateIndexNowKey(SEO_CONFIG.indexNowKey), true, '기본 IndexNow 키 형식이 유효해야 함');
    assert.strictEqual(validateIndexNowKey('short'), false, '8자 미만 키는 거부해야 함');
    assert.strictEqual(validateIndexNowKey('bad key!'), false, '공백/특수문자 포함 키는 거부해야 함');

    const keyTxtPath = path.resolve('public', `${SEO_CONFIG.indexNowKey}.txt`);
    assert.ok(fs.existsSync(keyTxtPath), `IndexNow 키 인증 파일이 빌드되어야 함: ${keyTxtPath}`);
    assert.strictEqual(fs.readFileSync(keyTxtPath, 'utf-8').trim(), SEO_CONFIG.indexNowKey);

    const parsedUrls = parseSitemapUrls(fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf-8'));
    assert.ok(parsedUrls.length === 1 + 5 + protocols.length + 4 && parsedUrls.includes('https://survival-protocol.com/protocol-47'));

    const latest1 = selectLatestProtocolUrls(parsedUrls, 'https://survival-protocol.com', 1);
    const maxNum = Math.max(...protocols.map((p) => Number(p.protocolId.replace(/\D/g, ''))));
    const latestSlug = String(maxNum).padStart(2, '0');
    assert.ok(latest1.includes(`https://survival-protocol.com/protocol-${latestSlug}`), '--latest 1에 한국어 최신 프로토콜 포함 필수');

    assert.strictEqual(validateIndexNowEndpoint('https://api.indexnow.org/indexnow'), 'https://api.indexnow.org/indexnow');
    assert.throws(() => validateIndexNowEndpoint('http://api.indexnow.org/indexnow'));
    assert.throws(() => validateIndexNowEndpoint('https://evil.example.com/indexnow'));

    const payload = buildIndexNowPayload({
      host: 'https://survival-protocol.com/',
      key: SEO_CONFIG.indexNowKey,
      keyLocation: `https://survival-protocol.com/${SEO_CONFIG.indexNowKey}.txt`,
      urlList: ['https://survival-protocol.com/protocol-47', 'https://survival-protocol.com/protocol-47'],
    });
    assert.strictEqual(payload.host, 'survival-protocol.com');
    assert.deepStrictEqual(payload.urlList, ['https://survival-protocol.com/protocol-47']);
  });
});
