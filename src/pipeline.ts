import fs from 'fs';
import path from 'path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'url';
import { CONFIG } from './config.ts';
import type { Protocol } from './types/index.ts';
import type { SupportedLocale } from './i18n/locales.ts';
import {
  SUPPORTED_LOCALES,
  LOCALE_URL_SLUG,
  NON_KO_LOCALE_SLUGS,
  getLocalizedPath,
} from './i18n/locales.ts';
import { UI_STRINGS } from './i18n/ui-strings.ts';
import { renderCanonicalProtocolPage } from './render.ts';
import { renderIndexPage } from './render-index.ts';
import {
  renderAboutPage,
  renderPrivacyPage,
  renderTermsPage,
  renderContactPage,
} from './render-policy.ts';
import { renderNotFoundPage } from './render-not-found.ts';
import {
  PROTOCOL_CATEGORIES,
  CATEGORY_SLUG_MAP,
  STATIC_FEED_PAGE_SIZE,
} from './types/protocol.types.ts';
import {
  buildProtocolRuntimeJs,
  buildFeedRuntimeJs,
  buildPolicyRuntimeJs,
} from './state/runtime-bundles.ts';
import { selectRelatedProtocolIds, buildProtocolOutboundMap, buildFeedCatalogItem } from './components/index.ts';
import { ShortsService } from './services/shorts.service.ts';
import { TopicCuratorService } from './services/topic-curator.service.ts';
import { PwaService } from './services/pwa.service.ts';
import { SeoService } from './services/seo.service.ts';
import { AffiliateService } from './services/affiliate.service.ts';
import { SearchService, type SearchDocument } from './services/search.service.ts';
import { EXTERNAL_RUNTIME_ASSETS, SITE_META, SEO_CONFIG } from './site.config.ts';
import { resolveProtocolTimestamps } from './utils/protocol-timestamp.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultRootDir = path.resolve(__dirname, '..');

export interface BuildResult {
  totalProtocols: number;
  compiledPages: string[];
  cacheVersion: string;
  precacheCount: number;
}

/**
 * [Pipeline Layer]
 * Content, State, Components를 조합하여 public/ 디렉토리에 정적 웹 및 PWA 오프라인 캐시를 구축하는 핵심 빌더
 */
export async function buildSite(options: { rootDir?: string; silent?: boolean } = {}): Promise<BuildResult> {
  const root = options.rootDir || defaultRootDir;
  const log = options.silent ? () => {} : console.log;

  log('===========================================================');
  log('⚔️ [생존 교범 // SURVIVAL PROTOCOL] 빌드 파이프라인');
  log('===========================================================\n');

  // 1. Content Layer에서 전체 마스터 프로토콜 데이터셋 동적 로드
  const protocolsDir = path.join(root, 'content/protocols');
  const protocolFiles = fs
    .readdirSync(protocolsDir)
    .filter((f) => f.endsWith('.json'))
    .sort((a, b) => {
      const na = parseInt(a, 10);
      const nb = parseInt(b, 10);
      if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
      return a.localeCompare(b);
    });

  const allMasterProtocols: Protocol[] = [];
  for (const file of protocolFiles) {
    const filePath = path.join(protocolsDir, file);
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed: Protocol = JSON.parse(raw);

    // 타임스탬프(createdAt, updatedAt, contentHash) 자동 감지 및 결정론적 동기화
    const timestamps = resolveProtocolTimestamps(parsed, filePath, root);
    parsed.createdAt = timestamps.createdAt;
    if (timestamps.updatedAt) {
      parsed.updatedAt = timestamps.updatedAt;
    }
    parsed.contentHash = timestamps.contentHash;

    allMasterProtocols.push(parsed);
  }

  // 1-2. 다국어 로케일 데이터셋 동적 수집 (content/protocols/locales/*.json)
  const localesDir = path.join(root, 'content/protocols/locales');
  const localesCache: Record<string, Partial<Record<SupportedLocale, Protocol>>> = {};

  if (fs.existsSync(localesDir)) {
    const localeFiles = fs.readdirSync(localesDir).filter((f) => f.endsWith('.json'));
    for (const lFile of localeFiles) {
      const parts = lFile.replace('.json', '').split('.');
      if (parts.length >= 2) {
        const lang = parts[parts.length - 1] as SupportedLocale;
        const baseName = parts.slice(0, -1).join('.');
        try {
          const parsed = JSON.parse(fs.readFileSync(path.join(localesDir, lFile), 'utf-8'));
          if (!localesCache[baseName]) localesCache[baseName] = {};
          localesCache[baseName][lang] = parsed;
        } catch (e) {}
      }
    }
  }

  log(`📂 [1/4 Content Layer] 전체 프로토콜(${allMasterProtocols.length}개) 및 다국어 로케일 캐시 로드 완료`);

  // 2. SVG 도면 로드
  const svgsMap: Record<string, string> = {};
  const svgsDir = path.join(root, 'content/svgs');
  if (fs.existsSync(svgsDir)) {
    const svgFiles = fs.readdirSync(svgsDir).filter((f) => f.endsWith('.svg'));
    for (const file of svgFiles) {
      svgsMap[file] = fs.readFileSync(path.join(svgsDir, file), 'utf-8');
    }
  }
  log(`🎨 [2/4 Content Layer] 공용 SVG 도면(${Object.keys(svgsMap).length}개) 매핑 완료`);

  const publicDir = path.join(root, 'public');
  fs.mkdirSync(publicDir, { recursive: true });

  // 2-2. 이미지 에셋 동기화 (content/images -> public/images)
  const contentImagesDir = path.join(root, 'content/images');
  const publicImagesDir = path.join(publicDir, 'images');
  fs.mkdirSync(publicImagesDir, { recursive: true });
  let imageCount = 0;
  if (fs.existsSync(contentImagesDir)) {
    const imgFiles = fs.readdirSync(contentImagesDir).filter((f) => f.match(/\.(png|jpe?g|webp|gif|svg)$/i));
    for (const f of imgFiles) {
      fs.copyFileSync(path.join(contentImagesDir, f), path.join(publicImagesDir, f));
      imageCount++;
    }
  }
  if (imageCount > 0) {
    log(`🖼️ [2/4 Content Layer] 이미지 에셋(${imageCount}개) public/images 복사 완료`);
  }

  // 2-3. SVG 도면 정적 에셋 동기화 (content/svgs -> public/svgs, 호버 프리뷰 썸네일 <img src> 렌더링용 명시적 width/height 보장)
  const publicSvgsDir = path.join(publicDir, 'svgs');
  fs.mkdirSync(publicSvgsDir, { recursive: true });
  for (const [svgFile, svgContent] of Object.entries(svgsMap)) {
    const normalizedSvg = svgContent.replace(/<svg\b([^>]*)>/i, (fullTag, attrs) => {
      const vbMatch = attrs.match(/viewBox=["']\s*0\s+0\s+(\d+)\s+(\d+)\s*["']/i);
      if (!vbMatch) return fullTag;
      const [, w, h] = vbMatch;
      let cleanAttrs = attrs
        .replace(/\s+width=["'][^"']*["']/gi, '')
        .replace(/\s+height=["'][^"']*["']/gi, '');
      return `<svg${cleanAttrs} width="${w}" height="${h}">`;
    });
    fs.writeFileSync(path.join(publicSvgsDir, svgFile), normalizedSvg, 'utf-8');
  }

  // 1-3. 다국어 FAQ 데이터셋 동적 수집 (content/protocol-faqs-locales.json)
  const faqsLocalesPath = path.join(root, 'content/protocol-faqs-locales.json');
  let faqsLocalesCache: Record<string, Record<string, any[]>> = {};
  if (fs.existsSync(faqsLocalesPath)) {
    try {
      faqsLocalesCache = JSON.parse(fs.readFileSync(faqsLocalesPath, 'utf-8'));
    } catch (e) {}
  }

  // 프로토콜별 7개국어 맵 사전 구성 (메인 피드 & 상세 페이지 공통 SSOT)
  const localesByProtocolId: Record<string, Partial<Record<SupportedLocale, Protocol>>> = {};
  for (const proto of allMasterProtocols) {
    const num = proto.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
    const pMap: Partial<Record<SupportedLocale, Protocol>> = { ko: JSON.parse(JSON.stringify(proto)) };
    for (const [baseKey, langObj] of Object.entries(localesCache)) {
      if (baseKey.startsWith(`${num}-`) || baseKey.toLowerCase().includes(proto.protocolId.toLowerCase())) {
        for (const [lKey, lProto] of Object.entries(langObj)) {
          const localizedClone: Protocol = JSON.parse(JSON.stringify(lProto));
          localizedClone.protocolId = localizedClone.protocolId || proto.protocolId;
          localizedClone.category = localizedClone.category || proto.category;
          // 마스터와 동일한 등록 및 최종 수정 일시 전파 (다국어 탭 전환 시 시각적 일치 보장)
          localizedClone.createdAt = proto.createdAt;
          if (proto.updatedAt) {
            localizedClone.updatedAt = proto.updatedAt;
          }
          if (proto.contentHash) {
            localizedClone.contentHash = proto.contentHash;
          }
          // 다국어 FAQ 데이터셋 동적 매핑 보강
          if ((!localizedClone.faqs || localizedClone.faqs.length === 0) && faqsLocalesCache[lKey]?.[proto.protocolId]) {
            localizedClone.faqs = faqsLocalesCache[lKey][proto.protocolId];
          }
          pMap[lKey as SupportedLocale] = localizedClone;
        }
      }
    }
    localesByProtocolId[proto.protocolId] = pMap;
  }

  // 3-0. 검색 전용 인메모리 슬림 인덱스 구축 (7개국어 전수 자동 구성)
  const searchDocsByLocale: Record<SupportedLocale, SearchDocument[]> = {} as any;
  for (const lang of Object.keys(SUPPORTED_LOCALES) as SupportedLocale[]) {
    const protosForLang = allMasterProtocols.map((master) => {
      return localesByProtocolId[master.protocolId]?.[lang] || master;
    });
    searchDocsByLocale[lang] = SearchService.buildSlimIndex(protosForLang, lang);
  }

  // 3-1. 메인 인덱스 & 정적 페이지네이션(/page/N) & 5대 분과 정적 카테고리 아카이브(/category/{slug}) 컴파일
  const sortedForFeed = [...allMasterProtocols].sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    const numA = parseInt(a.protocolId.replace(/\D/g, '') || '0', 10);
    const numB = parseInt(b.protocolId.replace(/\D/g, '') || '0', 10);
    if (timeB !== timeA) return timeB - timeA;
    return numB - numA;
  });
  const allProtocolsById: Record<string, Protocol> = Object.fromEntries(
    allMasterProtocols.map((p) => [p.protocolId, p])
  );
  const allLocales = Object.keys(SUPPORTED_LOCALES) as SupportedLocale[];
  const precacheEntries: Array<{ url: string; content: string }> = [];
  const compiledPages: string[] = [];

  for (const lang of allLocales) {
    const slug = LOCALE_URL_SLUG[lang];
    const targetDir = slug ? path.join(publicDir, slug) : publicDir;
    fs.mkdirSync(targetDir, { recursive: true });
    // 기존 정적 분할 폴더 초기화 (고아 페이지 방지)
    fs.rmSync(path.join(targetDir, 'page'), { recursive: true, force: true });
    fs.rmSync(path.join(targetDir, 'category'), { recursive: true, force: true });

    // 전체 홈 피드 페이지네이션 (/, /page/2, ...)
    const totalPages = Math.ceil(sortedForFeed.length / STATIC_FEED_PAGE_SIZE) || 1;
    for (let pNum = 1; pNum <= totalPages; pNum++) {
      const slice = sortedForFeed.slice(
        (pNum - 1) * STATIC_FEED_PAGE_SIZE,
        pNum * STATIC_FEED_PAGE_SIZE
      );
      const html = renderIndexPage(slice, localesByProtocolId, searchDocsByLocale, lang, {
        currentPage: pNum,
        totalPages,
        totalItems: sortedForFeed.length,
        allProtocolsById,
        pageSize: STATIC_FEED_PAGE_SIZE,
      });
      if (pNum === 1) {
        fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
        compiledPages.push(slug ? `${slug}/index.html` : 'index.html');
        precacheEntries.push({ url: getLocalizedPath('/', lang), content: html });
      } else {
        const pageDir = path.join(targetDir, 'page');
        fs.mkdirSync(pageDir, { recursive: true });
        fs.writeFileSync(path.join(pageDir, `${pNum}.html`), html, 'utf-8');
        compiledPages.push(slug ? `${slug}/page/${pNum}.html` : `page/${pNum}.html`);
      }
    }

    // 5대 분과 정적 카테고리 아카이브 (/category/{catSlug}, /category/{catSlug}/page/{pNum})
    const catBaseDir = path.join(targetDir, 'category');
    fs.mkdirSync(catBaseDir, { recursive: true });
    for (const cat of PROTOCOL_CATEGORIES) {
      const catSlug = CATEGORY_SLUG_MAP[cat];
      const catList = sortedForFeed.filter((p) => p.category === cat);
      const catTotalPages = Math.ceil(catList.length / STATIC_FEED_PAGE_SIZE) || 1;
      for (let pNum = 1; pNum <= catTotalPages; pNum++) {
        const slice = catList.slice(
          (pNum - 1) * STATIC_FEED_PAGE_SIZE,
          pNum * STATIC_FEED_PAGE_SIZE
        );
        const html = renderIndexPage(slice, localesByProtocolId, searchDocsByLocale, lang, {
          category: cat,
          currentPage: pNum,
          totalPages: catTotalPages,
          totalItems: catList.length,
          allProtocolsById,
          pageSize: STATIC_FEED_PAGE_SIZE,
        });
        if (pNum === 1) {
          fs.writeFileSync(path.join(catBaseDir, `${catSlug}.html`), html, 'utf-8');
          compiledPages.push(slug ? `${slug}/category/${catSlug}.html` : `category/${catSlug}.html`);
          if (lang === 'ko') {
            precacheEntries.push({ url: `/category/${catSlug}`, content: html });
          }
        } else {
          const catPageDir = path.join(catBaseDir, catSlug, 'page');
          fs.mkdirSync(catPageDir, { recursive: true });
          fs.writeFileSync(path.join(catPageDir, `${pNum}.html`), html, 'utf-8');
          compiledPages.push(
            slug ? `${slug}/category/${catSlug}/page/${pNum}.html` : `category/${catSlug}/page/${pNum}.html`
          );
        }
      }
    }
  }
  log(`📑 [3/4 Presentational] 홈 피드 정적 분할(${Math.ceil(sortedForFeed.length / STATIC_FEED_PAGE_SIZE)}p) 및 5대 카테고리 아카이브 컴파일 완료`);

  // 3-2-1. 호버 프리뷰 썸네일: 방안 A+ WebP(/images/*.webp)는 런타임 Cache-First(pwa.service.ts)로 온디맨드 캐시하고,
  // WebP가 없는 레거시 SVG 전용 프로토콜만 PWA 사전 캐시에 등록하여 모바일 초기 대역폭(2.26 MB) 낭비를 방지한다.
  const precachedThumbUrls = new Set<string>();
  for (const doc of searchDocsByLocale.ko || []) {
    if (!doc.thumbnailUrl || precachedThumbUrls.has(doc.thumbnailUrl)) continue;
    if (doc.thumbnailUrl.startsWith('/svgs/') && /\.svg$/i.test(doc.thumbnailUrl)) {
      const svgFileName = doc.thumbnailUrl.replace(/^\/svgs\//, '');
      const svgContent = svgsMap[svgFileName];
      if (svgContent) {
        precacheEntries.push({ url: doc.thumbnailUrl, content: svgContent });
        precachedThumbUrls.add(doc.thumbnailUrl);
      }
    }
  }

  // 3-3. Fuse.js 브라우저 인메모리 검색 엔진 자산 배포 및 PWA 사전 캐시 등록
  const fuseBrowserScript = SearchService.getBrowserFuseScript();
  const fuseAssetDir = path.join(publicDir, 'assets');
  fs.mkdirSync(fuseAssetDir, { recursive: true });
  const fuseAssetPath = path.join(fuseAssetDir, 'fuse.basic.min.js');
  fs.writeFileSync(fuseAssetPath, fuseBrowserScript, 'utf-8');
  precacheEntries.push({ url: '/assets/fuse.basic.min.js', content: fuseBrowserScript });

  // 3-3-1. 7개국어 검색 슬림 인덱스 및 UI 다국어 사전 정적 JS 번들 배포 (HTML 페이로드 대폭 절감)
  const searchIndexJs = `/* Primitive Survival 100% Offline Search Index (7 Locales) */\nwindow.__SEARCH_DOCS__ = ${JSON.stringify(searchDocsByLocale)};\n`;
  const searchIndexPath = path.join(fuseAssetDir, 'search-index.js');
  fs.writeFileSync(searchIndexPath, searchIndexJs, 'utf-8');
  precacheEntries.push({ url: '/assets/search-index.js', content: searchIndexJs });

  const uiStringsJs = `/* Primitive Survival 7-Locale UI Strings */\nwindow.__UI_STRINGS__ = ${JSON.stringify(UI_STRINGS)};\n`;
  const uiStringsPath = path.join(fuseAssetDir, 'ui-strings.js');
  fs.writeFileSync(uiStringsPath, uiStringsJs, 'utf-8');
  precacheEntries.push({ url: '/assets/ui-strings.js', content: uiStringsJs });

  // 3-3-1a. 언어별 경량 피드 정렬 카탈로그 JSON 배포 (기본 latest에서는 요청하지 않고 정렬 변경 시에만 지연 로드)
  for (const lang of allLocales) {
    const slug = LOCALE_URL_SLUG[lang] || 'ko';
    const catalogItems = sortedForFeed.map((p) =>
      buildFeedCatalogItem(localesByProtocolId[p.protocolId]?.[lang] || p, lang)
    );
    const catalogJson = JSON.stringify(catalogItems);
    const catalogFileName = `feed-catalog-${slug}.json`;
    fs.writeFileSync(path.join(fuseAssetDir, catalogFileName), catalogJson, 'utf-8');
    if (lang === 'ko') {
      precacheEntries.push({ url: `/assets/${catalogFileName}`, content: catalogJson });
    }
  }

  // 3-3-1b. 외장 런타임 JS 번들 3종 배포 (상세/피드/정책 페이지 인라인 <script> ~185KB → <1KB 다이어트)
  const runtimeBundles = [
    { name: 'protocol-runtime.js', content: buildProtocolRuntimeJs() },
    { name: 'feed-runtime.js', content: buildFeedRuntimeJs() },
    { name: 'policy-runtime.js', content: buildPolicyRuntimeJs() },
  ];
  for (const bundle of runtimeBundles) {
    fs.writeFileSync(path.join(fuseAssetDir, bundle.name), bundle.content, 'utf-8');
    precacheEntries.push({ url: `/assets/${bundle.name}`, content: bundle.content });
  }
  log(`🔍 [Search & i18n] 정적 번들 배포 완료: fuse.basic.min.js, search-index.js, ui-strings.js, feed-catalog-*.json(7개국어) & 런타임 3종`);

  const activeProtoFiles = new Set(
    allMasterProtocols.map((p) => `protocol-${p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0')}.html`)
  );
  for (const lang of allLocales) {
    const slug = LOCALE_URL_SLUG[lang];
    const langDir = slug ? path.join(publicDir, slug) : publicDir;
    for (const existingFile of fs.readdirSync(langDir)) {
      if (/^protocol-\d+\.html$/.test(existingFile) && !activeProtoFiles.has(existingFile)) {
        fs.unlinkSync(path.join(langDir, existingFile));
      }
    }
  }

  const koreanAffiliateCatalog = AffiliateService.loadKoreanCatalog(
    path.join(root, 'content/affiliates/coupang-ko.json')
  );
  const protocolOutboundMap = buildProtocolOutboundMap(allMasterProtocols);

  for (let i = 0; i < allMasterProtocols.length; i++) {
    const proto = allMasterProtocols[i];
    const num = proto.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
    const fileName = `protocol-${num}.html`;
    const pMap = localesByProtocolId[proto.protocolId] || { ko: proto };

    const nextProto = allMasterProtocols[(i + 1) % allMasterProtocols.length];
    const nextNum = nextProto.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
    const nextBasePath = `/protocol-${nextNum}`;

    if (allMasterProtocols.length > 1) {
      const nextMap = localesByProtocolId[nextProto.protocolId] || { ko: nextProto };
      for (const [langCode, langProto] of Object.entries(pMap)) {
        if (!langProto) continue;
        const lang = langCode as SupportedLocale;
        const localizedNext = nextMap[lang] || nextProto;
        const nextPrefix = UI_STRINGS[lang]?.nextProtocol || 'Next:';
        langProto.nextProtocolTitle = `${nextPrefix} ${localizedNext.title}`;
      }
    }

    const relatedIds = selectRelatedProtocolIds(proto, allMasterProtocols, 4, protocolOutboundMap);

    for (const lang of allLocales) {
      const slug = LOCALE_URL_SLUG[lang];
      const langDir = slug ? path.join(publicDir, slug) : publicDir;
      const localizedNextHref = getLocalizedPath(nextBasePath, lang);
      const nextTitle = pMap[lang]?.nextProtocolTitle || pMap.ko?.nextProtocolTitle;
      const localizedRelated = relatedIds
        .map((rid) => localesByProtocolId[rid]?.[lang])
        .filter((p): p is Protocol => Boolean(p));
      const affiliateResolution =
        lang === 'ko' ? AffiliateService.resolveProtocolAffiliateGear(proto, koreanAffiliateCatalog, 'ko') : undefined;
      const html = renderCanonicalProtocolPage(
        pMap,
        svgsMap,
        lang,
        nextTitle,
        localizedNextHref,
        searchDocsByLocale,
        localizedRelated,
        affiliateResolution
      );
      fs.writeFileSync(path.join(langDir, fileName), html, 'utf-8');
      const relFile = slug ? `${slug}/${fileName}` : fileName;
      compiledPages.push(relFile);
      if (lang === 'ko') {
        precacheEntries.push({ url: `/protocol-${num}`, content: html });
      }
    }
  }
  log(`🌐 [3/4 Presentational] 상세 교범 웹 페이지 (${allMasterProtocols.length}편 × 7개국어 = ${allMasterProtocols.length * allLocales.length}개) 컴파일 완료`);

  // 3-4. 7개국어 운영 안내 및 규정 4대 페이지 컴파일 (About, Privacy, Terms, Contact × 7개국어 = 28개)
  for (const lang of allLocales) {
    const slug = LOCALE_URL_SLUG[lang];
    const langDir = slug ? path.join(publicDir, slug) : publicDir;
    fs.mkdirSync(langDir, { recursive: true });

    const policyFiles = [
      { name: 'about.html', path: getLocalizedPath('/about', lang), html: renderAboutPage(lang) },
      { name: 'privacy.html', path: getLocalizedPath('/privacy', lang), html: renderPrivacyPage(lang) },
      { name: 'terms.html', path: getLocalizedPath('/terms', lang), html: renderTermsPage(lang) },
      { name: 'contact.html', path: getLocalizedPath('/contact', lang), html: renderContactPage(lang) },
    ];

    for (const pol of policyFiles) {
      fs.writeFileSync(path.join(langDir, pol.name), pol.html, 'utf-8');
      const relFile = slug ? `${slug}/${pol.name}` : pol.name;
      compiledPages.push(relFile);
      if (lang === 'ko') {
        precacheEntries.push({ url: pol.path, content: pol.html });
      }
    }
  }
  // 3-4-b. 커스텀 404.html 컴파일 (Stitch Screen 5, 광고 스크립트 0건, noindex)
  const notFoundHtml = renderNotFoundPage();
  fs.writeFileSync(path.join(publicDir, '404.html'), notFoundHtml, 'utf-8');
  compiledPages.push('404.html');
  log(`⚖️ [3/4 Presentational] 운영 안내·규정 4대 페이지 및 404.html 컴파일 완료`);

  // 4. PWA 오프라인 캐시 시스템 빌드 (Service Worker, Manifest, Icon)
  const manifestCode = PwaService.buildManifest('/');
  const iconSvgCode = PwaService.buildIconSvg();
  fs.writeFileSync(path.join(publicDir, 'manifest.webmanifest'), manifestCode, 'utf-8');
  const iconsDir = path.join(publicDir, 'icons');
  fs.mkdirSync(iconsDir, { recursive: true });
  fs.writeFileSync(path.join(iconsDir, 'icon.svg'), iconSvgCode, 'utf-8');
  precacheEntries.push({ url: '/manifest.webmanifest', content: manifestCode });
  precacheEntries.push({ url: '/icons/icon.svg', content: iconSvgCode });

  // 래스터 PWA 아이콘(192x192, 512x512 PNG) 복사 및 사전 캐시 등록
  for (const iconName of ['icon-192.png', 'icon-512.png']) {
    const srcIconPath = path.join(root, 'content/assets', iconName);
    if (fs.existsSync(srcIconPath)) {
      const iconBuf = fs.readFileSync(srcIconPath);
      fs.writeFileSync(path.join(fuseAssetDir, iconName), iconBuf);
      precacheEntries.push({ url: `/assets/${iconName}`, content: iconBuf.toString('base64') });
    }
  }

  // 3-3-2. Tailwind CSS 정적 컴파일 및 자체 호스팅 (/assets/tailwind.min.css)
  const tailwindCliPath = fs.existsSync(path.join(root, 'node_modules/tailwindcss/lib/cli.js'))
    ? path.join(root, 'node_modules/tailwindcss/lib/cli.js')
    : path.join(defaultRootDir, 'node_modules/tailwindcss/lib/cli.js');
  const tailwindConfigPath = fs.existsSync(path.join(root, 'tailwind.config.cjs'))
    ? path.join(root, 'tailwind.config.cjs')
    : path.join(defaultRootDir, 'tailwind.config.cjs');
  const tailwindInputPath = fs.existsSync(path.join(root, 'src/styles/tailwind.input.css'))
    ? path.join(root, 'src/styles/tailwind.input.css')
    : path.join(defaultRootDir, 'src/styles/tailwind.input.css');
  const tailwindCwd = fs.existsSync(path.join(root, 'tailwind.config.cjs')) ? root : defaultRootDir;
  const tailwindOutputPath = path.join(fuseAssetDir, 'tailwind.min.css');
  execFileSync(
    process.execPath,
    [
      tailwindCliPath,
      '-c', tailwindConfigPath,
      '-i', tailwindInputPath,
      '-o', tailwindOutputPath,
      '--minify',
    ],
    { cwd: tailwindCwd, stdio: 'pipe' }
  );
  const tailwindCssContent = fs.readFileSync(tailwindOutputPath, 'utf-8');
  precacheEntries.push({ url: '/assets/tailwind.min.css', content: tailwindCssContent });
  log(`🎨 [Tailwind CSS] 자체 호스팅 빌드 완료: public/assets/tailwind.min.css (${(Buffer.byteLength(tailwindCssContent, 'utf-8') / 1024).toFixed(1)} KB)`);

  const externalUrls = [
    EXTERNAL_RUNTIME_ASSETS.googleFontsCss,
    EXTERNAL_RUNTIME_ASSETS.materialSymbolsCss,
  ];
  const cacheVersion = PwaService.computeCacheVersion(precacheEntries, externalUrls);
  const precacheUrls = precacheEntries.map((e) => e.url);

  const swCode = PwaService.buildServiceWorker({
    cacheVersion,
    precacheUrls,
    externalUrls,
    navigationFallback: '/',
  });

  fs.writeFileSync(path.join(publicDir, 'sw.js'), swCode, 'utf-8');
  log(`📶 [4/4 PWA Service] 1회 방문 오프라인 영구 보존 캐시 구축 완료 (${cacheVersion}, ${precacheUrls.length}개 경로 사전 캐시)`);

  // 5. SEO & Google AdSense 정적 파일 생성 (sitemap.xml, robots.txt, ads.txt, rss.xml, IndexNow 키)
  const sitemapXml = SeoService.generateSitemap(allMasterProtocols, SITE_META.siteUrl);
  const robotsTxt = SeoService.generateRobotsTxt(SITE_META.siteUrl);
  const adsTxt = SeoService.generateAdsTxt();

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');
  fs.writeFileSync(path.join(publicDir, 'ads.txt'), adsTxt, 'utf-8');

  for (const lang of allLocales) {
    const slug = LOCALE_URL_SLUG[lang];
    const langDir = slug ? path.join(publicDir, slug) : publicDir;
    const localizedList = allMasterProtocols.map((p) => localesByProtocolId[p.protocolId]?.[lang] || p);
    const rssXml = SeoService.generateRssFeed(localizedList, lang, SITE_META.siteUrl);
    fs.writeFileSync(path.join(langDir, 'rss.xml'), rssXml, 'utf-8');
  }

  if (SEO_CONFIG.indexNowKey && /^[a-zA-Z0-9-]{8,128}$/.test(SEO_CONFIG.indexNowKey)) {
    fs.writeFileSync(path.join(publicDir, `${SEO_CONFIG.indexNowKey}.txt`), `${SEO_CONFIG.indexNowKey}\n`, 'utf-8');
  }

  // 5-1. Cloudflare Workers Static Assets _headers / _redirects 생성
  const cfHeaders = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  X-Frame-Options: SAMEORIGIN',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
    '',
    '/sw.js',
    '  Cache-Control: public, max-age=0, must-revalidate',
    '  Service-Worker-Allowed: /',
    '',
    '/assets/tailwind.min.css',
    '  Content-Type: text/css; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
    '/assets/*.js',
    '  Content-Type: application/javascript; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
    '/assets/*.json',
    '  Content-Type: application/json; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
    '/manifest.webmanifest',
    '  Content-Type: application/manifest+json; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
    '/rss.xml',
    '  Content-Type: application/rss+xml; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
    '/*/rss.xml',
    '  Content-Type: application/rss+xml; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
  ].join('\n');
  const cfRedirects = [
    '/protocol-07 / 301',
    '/protocol-07.html / 301',
    '/protocol-7 / 301',
    '/protocol-7.html / 301',
    '/protocol-08 / 301',
    '/protocol-08.html / 301',
    '/protocol-8 / 301',
    '/protocol-8.html / 301',
    ...NON_KO_LOCALE_SLUGS.flatMap((slug) => [
      `/${slug}/protocol-07 /${slug} 301`,
      `/${slug}/protocol-07.html /${slug} 301`,
      `/${slug}/protocol-7 /${slug} 301`,
      `/${slug}/protocol-7.html /${slug} 301`,
      `/${slug}/protocol-08 /${slug} 301`,
      `/${slug}/protocol-08.html /${slug} 301`,
      `/${slug}/protocol-8 /${slug} 301`,
      `/${slug}/protocol-8.html /${slug} 301`,
    ]),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(publicDir, '_headers'), cfHeaders, 'utf-8');
  fs.writeFileSync(path.join(publicDir, '_redirects'), cfRedirects, 'utf-8');
  log(`🔍 [5/5 SEO & Edge] sitemap.xml, rss.xml(7개국어), IndexNow, robots.txt, ads.txt, _headers, _redirects 생성 완료`);

  return {
    totalProtocols: allMasterProtocols.length,
    compiledPages,
    cacheVersion,
    precacheCount: precacheUrls.length,
  };
}

export async function runPipeline() {
  const buildResult = await buildSite();

  // 5. Shorts Service 실행 (OSMU - Google Flow & 1-Source 7-Multilingual)
  // [Pilot Mode] 안전성을 위해 첫 번째 프로토콜(PR-01)만 우선 파일럿 생성
  const protocolsDir = path.join(defaultRootDir, 'content/protocols');
  const localesDir = path.join(protocolsDir, 'locales');
  const rawFirst = fs.readFileSync(path.join(protocolsDir, '01-water-purification.json'), 'utf-8');
  const firstProto: Protocol = JSON.parse(rawFirst);

  const supportedLocales: SupportedLocale[] = ['ko', 'en', 'ja', 'es', 'de', 'pt', 'zh-TW'];
  const localesMap: Record<SupportedLocale, Protocol> = {
    ko: firstProto,
  } as Record<SupportedLocale, Protocol>;

  for (const loc of supportedLocales) {
    if (loc === 'ko') continue;
    const locFilePath = path.join(localesDir, `01-water-purification.${loc}.json`);
    if (fs.existsSync(locFilePath)) {
      try {
        localesMap[loc] = JSON.parse(fs.readFileSync(locFilePath, 'utf-8'));
      } catch {
        localesMap[loc] = firstProto;
      }
    } else {
      localesMap[loc] = firstProto;
    }
  }

  const shortsBaseDir = path.join(defaultRootDir, 'shorts');
  const shortsPkgResult = await ShortsService.generateShortsPackage(
    firstProto,
    shortsBaseDir,
    localesMap,
    'PR-01-water-purification'
  );
  // 레거시 호환도 유지 (기존 빌드 및 참조 깨짐 방지)
  ShortsService.convertProtocolToShorts(firstProto, path.join(shortsBaseDir, '01-water-purification'));

  console.log(`🎬 [Shorts Pilot] 구글 플로우 7대 프롬프트 & 7개국어 패키지 생성 완료:`);
  console.log(`   └ 대상: ${firstProto.protocolId} (${firstProto.title.slice(0, 25)}...)`);
  console.log(`   └ 경로: shorts/${firstProto.protocolId}-water-purification/`);
  console.log(`   └ 생성된 언어: ${shortsPkgResult.localesGenerated.join(', ')}`);

  // 6. 다음 주제 기획 (TopicCurator Service - 명시적 요청 시에만 LLM 호출 수행하여 Vercel 정적 빌드 지연 차단)
  const shouldPlanNextTopic =
    process.env.RUN_TOPIC_CURATOR === '1' || process.argv.includes('--plan-next');
  if (CONFIG.geminiApiKey && shouldPlanNextTopic) {
    console.log('\n🌳 [Topic Curator] 문명 복원 지식 트리 기반 차기 프론티어 주제 기획...');
    const treePath = path.join(defaultRootDir, 'content/knowledge-tree.json');
    try {
      const nextPlan = await TopicCuratorService.planNextTopic(CONFIG.geminiApiKey, treePath);
      console.log(`🎯 [기획 완료] ${nextPlan.protocolId}: ${nextPlan.koreanTitle}`);
      console.log(`   └ 분과: [${nextPlan.domain} > ${nextPlan.branch}] (위급도: ${nextPlan.threatOrUrgency}, Tier ${nextPlan.tier})`);

      const nextTopicFile = path.join(defaultRootDir, 'NEXT_TOPIC_PROMPT.md');
      const nextTopicContent = `# 📌 다음 생존 프로토콜 기획서: ${nextPlan.protocolId} - ${nextPlan.koreanTitle}

- **도메인**: ${nextPlan.domain} > ${nextPlan.branch} (Tier ${nextPlan.tier})
- **위급도**: ${nextPlan.threatOrUrgency}
- **결핍 상황**: ${nextPlan.coreKnowledge.problemContext}
- **과학 원리**: ${nextPlan.coreKnowledge.scientificPrinciple}
- **투입 자연물**:
${nextPlan.coreKnowledge.naturalResources.map((r) => `  - ${r}`).join('\n')}

## 📋 3단계 도면 및 실행 지침
${nextPlan.steps
  .map(
    (s) => `### [Step ${s.stepNumber}] ${s.title}
- **실행**: ${s.actionDescription}
- **도면 초점**: ${s.drawingSubject}
`
  )
  .join('\n')}

## ⚠️ 꼭 피해야 할 실수 (Fatal Mistake)
- **흔한 실수**: ${nextPlan.fatalMistake.trap}
- **위험한 결과**: ${nextPlan.fatalMistake.consequence}
- **핵심 주의사항**: ${nextPlan.fatalMistake.rule}

## 🎨 스티치(Stitch) 생성용 마스터 프롬프트
\`\`\`text
${nextPlan.stitchMasterPrompt}
\`\`\`
`;
      fs.writeFileSync(nextTopicFile, nextTopicContent, 'utf-8');
      console.log(`💾 차기 프로토콜 스티치 명세서 갱신: NEXT_TOPIC_PROMPT.md\n`);
    } catch (e) {
      console.warn(`[TopicCurator] 다음 주제 기획 건너뜀: ${e}`);
    }
  }

  console.log('🎉 [Success] 7개국어 Subdirectory SSG 표준 파이프라인 정상 빌드 완료!');
}

// 직접 CLI로 실행되었을 때만 파이프라인 구동
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runPipeline().catch((err) => {
    console.error('❌ 빌드 파이프라인 실패:', err);
    process.exit(1);
  });
}
