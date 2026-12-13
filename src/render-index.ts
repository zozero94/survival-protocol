import type { Protocol } from './types/index.ts';
import type { SupportedLocale } from './i18n/locales.ts';
import {
  CLIENT_LOCALE_DETECTOR_BODY,
  SUPPORTED_LOCALES,
  getLocalizedPath,
} from './i18n/locales.ts';
import { SITE_META, PWA_PATHS, SEO_CONFIG, EXTERNAL_RUNTIME_ASSETS } from './site.config.ts';
import { SeoService } from './services/seo.service.ts';
import { UI_STRINGS } from './i18n/ui-strings.ts';
import { escapeHtml, escapeJsonForScript } from './utils/sanitize.util.ts';
import {
  renderFeedHeader,
  renderProtocolCard,
  renderPagination,
  renderSearchModal,
  renderCrosslinkPopover,
  renderFooter,
} from './components/index.ts';
import { SearchService, type SearchDocument } from './services/search.service.ts';
import {
  getThemeRuntimeScript,
  getPwaRuntimeScript,
  getFeedRuntimeScript,
  getSearchRuntimeScript,
  getCrosslinkRuntimeScript,
  getFirebaseRuntimeScript,
} from './state/index.ts';

const INDEX_OG_LOCALE: Record<SupportedLocale, string> = {
  ko: 'ko_KR',
  en: 'en_US',
  ja: 'ja_JP',
  es: 'es_ES',
  de: 'de_DE',
  pt: 'pt_BR',
  'zh-TW': 'zh_TW',
};

/**
 * [Index Page Renderer]
 * 원시 생존 교범 메인 피드 인덱스 페이지 컴파일러 (7개국어 하위 경로 SSG + 5개 단위 페이징)
 * 각 언어별 정적 HTML을 컴파일하며 검색/정렬/필터 런타임을 탑재한다.
 */
export function renderIndexPage(
  protocols: Protocol[],
  localesByProtocolId: Record<string, Partial<Record<SupportedLocale, Protocol>>> = {},
  searchDocsByLocale: Partial<Record<SupportedLocale, SearchDocument[]>> = {},
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const localizedProtocols = protocols.map((p) => localesByProtocolId[p.protocolId]?.[locale] || p);
  const feedHeaderHtml = renderFeedHeader(localizedProtocols.length, locale);
  const searchModalHtml = renderSearchModal(locale);
  const cardsHtml = localizedProtocols.map((p) => renderProtocolCard(p, locale)).join('\n');
  const totalPages = Math.ceil(localizedProtocols.length / 5) || 1;
  const paginationHtml = renderPagination(1, totalPages, localizedProtocols.length, locale);

  // 검색 전용 인메모리 슬림 인덱스 준비 (전체 프로토콜 기준)
  const resolvedSearchDocs = { ...searchDocsByLocale };
  if (!resolvedSearchDocs[locale] || resolvedSearchDocs[locale]!.length === 0) {
    resolvedSearchDocs[locale] = SearchService.buildSlimIndex(localizedProtocols, locale);
  }

  // 해당 언어 피드 카드 경량 데이터 맵 구성 (Subdirectory SSG 경량 임베딩)
  const feedProtocolsMap: Record<
    string,
    Record<string, { title: string; summary: string; materials: string[] }>
  > = { [locale]: {} };

  for (const masterProto of protocols) {
    const pid = masterProto.protocolId;
    const localized = localesByProtocolId[pid]?.[locale] || masterProto;
    feedProtocolsMap[locale][pid] = {
      title: localized.title,
      summary: localized.summary,
      materials: (localized.materials || [])
        .slice(0, 3)
        .map((m) => m.name.replace(/\s*\(.*?\)\s*/g, '').trim()),
    };
  }

  const crosslinkPopoverHtml = renderCrosslinkPopover(locale);
  const themeScript = getThemeRuntimeScript();
  const pwaScript = getPwaRuntimeScript();
  const feedScript = getFeedRuntimeScript();
  const searchScript = getSearchRuntimeScript();
  const crosslinkScript = getCrosslinkRuntimeScript();
  const firebaseScript = getFirebaseRuntimeScript('feed');

  const localizedIndexPath = getLocalizedPath('/', locale);
  const canonicalIndex = `${SITE_META.siteUrl}${localizedIndexPath}`;
  const ogImageUrl = `${SITE_META.siteUrl}${SEO_CONFIG.defaultOgImage}`;
  const brandLongClean =
    locale === 'ko'
      ? SITE_META.name
      : (ui.brandLong || SITE_META.name).replace(/^\[|\]$/g, '').trim();
  const pageTitle = `${brandLongClean} // ${ui.feedHeaderTitle}`;
  const metaDesc = locale === 'ko' ? SITE_META.description : (ui.feedHeroSubtext || ui.footerDesc);
  const ogTitle = `${brandLongClean} // SURVIVAL PROTOCOL`;
  const metaKeywords =
    locale === 'ko'
      ? '재난에서 살아남기, 포스트 아포칼립스, 전쟁 생존, 비상사태 생존법, 도시 재난, 단수 대처, 정전 난방, 생존 교범, 서바이벌 프로토콜, survival protocol, post-apocalypse, emergency preparedness'
      : `${ui.feedHeroHeadline}, ${ui.brandArchive}, survival protocol, emergency preparedness`;
  const ogLocale = INDEX_OG_LOCALE[locale] || 'ko_KR';

  return `<!DOCTYPE html>
<html class="dark" lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport">
  <title data-i18n="feedHeaderTitle">${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="keywords" content="${escapeHtml(metaKeywords)}">
  <meta name="theme-color" content="${escapeHtml(SITE_META.themeColor)}">
  <link rel="canonical" href="${escapeHtml(canonicalIndex)}">
  ${SeoService.renderHreflangTags('/')}
  ${SeoService.renderQueryNoindexScript()}
  <link rel="manifest" href="${PWA_PATHS.manifest}">
  <link rel="icon" type="image/svg+xml" href="${PWA_PATHS.icon}">
  <link rel="apple-touch-icon" sizes="192x192" href="/assets/icon-192.png">

  <!-- Open Graph & Social Cards -->
  <meta property="og:locale" content="${escapeHtml(ogLocale)}">
  <meta property="og:site_name" content="${escapeHtml(brandLongClean)}">
  <meta property="og:title" content="${escapeHtml(ogTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${escapeHtml(canonicalIndex)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(ogTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">

  <!-- Search Engine Verifications -->
  ${SeoService.renderVerificationMetaTags()}

  <!-- Google AdSense Official Script -->
  ${SeoService.renderAdsenseHeadScript()}

  <!-- FOUC(Flash of Untranslated Content) 방지 쉴드 및 동기 언어 감지 -->
  <style id="fouc-shield">
    html[data-fouc="true"] body { opacity: 0 !important; }
    body { transition: opacity 0.08s ease-in; }
    #offline-banner { display: none; }
    html[data-network="offline"] #offline-banner { display: block !important; }
    ::-webkit-scrollbar { display: none; }
    * { border-radius: 0px !important; -webkit-tap-highlight-color: transparent; }
    @media print {
      .no-print { display: none !important; }
      body, main, section, article, aside, div { background: white !important; color: black !important; border-color: #d4d4d4 !important; }
      h1, h2, h3, p, span, li, strong { color: #111111 !important; }
      a { color: #000000 !important; }
    }
  </style>
  <script>
    (function() {
      ${CLIENT_LOCALE_DETECTOR_BODY}
      document.documentElement.lang = lang || '${locale}';
    })();
  </script>

  <link rel="preconnect" href="https://cdn.tailwindcss.com">
  <script src="${EXTERNAL_RUNTIME_ASSETS.tailwindCdn}"></script>
  <script defer src="/assets/fuse.basic.min.js"></script>
  <script defer src="/assets/search-index.js"></script>
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect">
  <link href="${EXTERNAL_RUNTIME_ASSETS.googleFontsCss}" rel="stylesheet">
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            surface: '#131313',
            'surface-low': '#1c1b1b',
            'surface-high': '#2a2a2a',
          },
          fontFamily: {
            mono: ['"JetBrains Mono"', 'monospace'],
            headline: ['"Space Grotesk"', 'sans-serif'],
            body: ['Chivo', '"Noto Sans KR"', '"Noto Sans JP"', 'sans-serif'],
          }
        }
      }
    }
  </script>
</head>
<body class="bg-[#131313] text-[#e5e2e1] font-body min-h-screen selection:bg-white selection:text-black flex flex-col justify-between">
  <a href="#main-content" data-i18n="skipToContent" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-black focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-bold">${escapeHtml(ui.skipToContent)}</a>
  <!-- 비상 오프라인 모드 감지 배너 -->
  <div id="offline-banner" data-i18n="offlineBanner" class="no-print bg-red-950/90 border-b border-red-600 text-red-200 text-center font-mono text-xs py-1.5 px-4 tracking-wider uppercase font-bold relative z-50">
    ${escapeHtml(ui.offlineBanner)}
  </div>

  ${feedHeaderHtml}
  ${searchModalHtml}
  ${crosslinkPopoverHtml}

  <main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-8 py-2 flex-1 pb-16">
    <!-- 피드 카드 컨테이너 (한 페이지당 5개 노출) -->
    <div id="protocol-feed-container" class="flex flex-col gap-3">
      ${cardsHtml}
    </div>

    <!-- 5개 단위 페이징 바 -->
    ${paginationHtml}
  </main>

  <!-- Stitch Tactical HUD Global Footer -->
  ${renderFooter('index', locale, '/')}

  <script src="/assets/ui-strings.js"></script>
  <script>
    window.__FEED_LOCALE__ = ${escapeJsonForScript(locale)};
    window.__FEED_PROTOCOLS__ = ${escapeJsonForScript(feedProtocolsMap)};
    ${themeScript}
    ${pwaScript}
    ${feedScript}
    ${searchScript}
    ${crosslinkScript}
    ${firebaseScript}
  </script>
</body>
</html>`;
}
