import {
  CATEGORY_SLUG_MAP,
  STATIC_FEED_PAGE_SIZE,
  type Protocol,
  type ProtocolCategory,
} from './types/index.ts';
import type { SupportedLocale } from './i18n/locales.ts';
import { LOCALE_OG_CODE, LOCALE_URL_SLUG, getLocalizedPath } from './i18n/locales.ts';
import { SITE_META, PWA_PATHS, SEO_CONFIG, EXTERNAL_RUNTIME_ASSETS } from './site.config.ts';
import { SeoService } from './services/seo.service.ts';
import { UI_STRINGS } from './i18n/ui-strings.ts';
import { getCategoryEditorialMeta } from './content/category-meta.ts';
import { escapeHtml } from './utils/sanitize.util.ts';
import {
  renderFeedHeader,
  renderQuickScenarioHub,
  renderProtocolCard,
  renderPagination,
  renderSortControl,
  buildStaticArchivePagePath,
  renderSearchModal,
  renderCrosslinkPopover,
  renderFooter,
} from './components/index.ts';
import type { SearchDocument } from './services/search.service.ts';

export interface FeedArchiveRenderOptions {
  category?: ProtocolCategory;
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  allProtocolsById?: Record<string, Protocol>;
  pageSize?: number;
}

/**
 * [Editorial Feed & Category Archive Renderer]
 * Stitch Screen 1 (홈) & Screen 3 (분과별 정적 아카이브) 1:1 이식
 * - 페이지당 pageSize(기본 10)개 카드만 정적 렌더링
 * - 자기참조 canonical + rel="prev" / rel="next"
 * - 비한국어 페이지는 noindex, follow 및 AdSense 미삽입
 */
export function renderIndexPage(
  protocols: Protocol[],
  localesByProtocolId: Record<string, Partial<Record<SupportedLocale, Protocol>>> = {},
  _searchDocsByLocale: Partial<Record<SupportedLocale, SearchDocument[]>> = {},
  locale: SupportedLocale = 'ko',
  options: FeedArchiveRenderOptions = {}
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const activeCat = options.category;
  const pageSize = options.pageSize || STATIC_FEED_PAGE_SIZE;
  const totalItems = options.totalItems ?? protocols.length;
  const totalPages = options.totalPages ?? (Math.ceil(totalItems / pageSize) || 1);
  const currentPage = options.currentPage ?? 1;

  const baseArchivePath = activeCat ? `/category/${CATEGORY_SLUG_MAP[activeCat]}` : '/';
  const currentBasePath = buildStaticArchivePagePath(baseArchivePath, currentPage);

  const pageSlice =
    options.totalItems !== undefined
      ? protocols
      : protocols.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const localizedPageProtocols = pageSlice.map(
    (p) => localesByProtocolId[p.protocolId]?.[locale] || p
  );

  const hubSourceMap: Record<string, Protocol> = {};
  if (options.allProtocolsById) {
    for (const [id, p] of Object.entries(options.allProtocolsById)) {
      hubSourceMap[id] = localesByProtocolId[id]?.[locale] || p;
    }
  } else {
    for (const p of protocols) {
      hubSourceMap[p.protocolId] = localesByProtocolId[p.protocolId]?.[locale] || p;
    }
  }

  const feedHeaderHtml = renderFeedHeader({
    totalCount: totalItems,
    locale,
    activeCategory: activeCat,
    currentPage,
    basePath: currentBasePath,
  });
  const quickHubHtml = !activeCat && currentPage === 1 ? renderQuickScenarioHub(hubSourceMap, locale) : '';
  const searchModalHtml = renderSearchModal(locale);
  const crosslinkPopoverHtml = renderCrosslinkPopover(locale);
  const cardsHtml = localizedPageProtocols.map((p) => renderProtocolCard(p, locale)).join('\n');
  const paginationHtml = renderPagination(currentPage, totalPages, totalItems, locale, baseArchivePath, pageSize);

  const localizedCanonicalPath = getLocalizedPath(currentBasePath, locale);
  const canonicalUrl = `${SITE_META.siteUrl}${localizedCanonicalPath}`;
  const ogImageUrl = `${SITE_META.siteUrl}${SEO_CONFIG.defaultOgImage}`;
  const brandName = locale === 'ko' ? SITE_META.name : (ui.brandShort || SITE_META.name);

  let pageTitle = ui.indexPageTitle || brandName;
  let metaDesc = SeoService.truncateMetaDescription(
    locale === 'ko' ? SITE_META.description : ui.feedHeroSubtext,
    155
  );
  if (activeCat) {
    const catMeta = getCategoryEditorialMeta(activeCat, locale);
    const pageSuffix = currentPage > 1 ? ` (${currentPage}${locale === 'ko' ? '페이지' : ''})` : '';
    pageTitle = `${catMeta.label}${pageSuffix} | ${brandName}`;
    metaDesc = SeoService.truncateMetaDescription(catMeta.overview, 155);
  } else if (currentPage > 1) {
    pageTitle = `${brandName} — ${currentPage}${locale === 'ko' ? '페이지' : ''}`;
  }

  const ogLocale = LOCALE_OG_CODE[locale] || 'ko_KR';
  const robotsMeta = SeoService.renderRobotsMetaTag(locale);
  const adsenseHead = locale === 'ko' ? SeoService.renderAdsenseHeadScript() : '';

  const prevLinkTag =
    currentPage > 1
      ? `<link rel="prev" href="${escapeHtml(`${SITE_META.siteUrl}${getLocalizedPath(buildStaticArchivePagePath(baseArchivePath, currentPage - 1), locale)}`)}">`
      : '';
  const nextLinkTag =
    currentPage < totalPages
      ? `<link rel="next" href="${escapeHtml(`${SITE_META.siteUrl}${getLocalizedPath(buildStaticArchivePagePath(baseArchivePath, currentPage + 1), locale)}`)}">`
      : '';

  const listHeadingText = activeCat
    ? `${getCategoryEditorialMeta(activeCat, locale).label} ${locale === 'ko' ? '가이드 목록' : 'Guides'}`
    : locale === 'ko'
    ? '전체 가이드 목록'
    : 'All Guides';

  return `<!DOCTYPE html>
<html class="dark" lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="theme-color" content="${escapeHtml(SITE_META.themeColor)}">
  ${robotsMeta}
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  ${prevLinkTag}
  ${nextLinkTag}
  ${SeoService.renderHreflangTags(currentBasePath)}
  ${SeoService.renderRssAlternateLink(locale, SITE_META.siteUrl)}
  ${SeoService.renderQueryNoindexScript()}
  <link rel="manifest" href="${PWA_PATHS.manifest}">
  <link rel="icon" type="image/svg+xml" href="${PWA_PATHS.icon}">
  <link rel="apple-touch-icon" sizes="192x192" href="/assets/icon-192.png">

  <meta property="og:locale" content="${escapeHtml(ogLocale)}">
  <meta property="og:site_name" content="${escapeHtml(brandName)}">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">

  ${SeoService.renderVerificationMetaTags()}
  ${adsenseHead}

  <link rel="stylesheet" href="${PWA_PATHS.tailwindCss}">
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect">
  <link href="${EXTERNAL_RUNTIME_ASSETS.googleFontsCss}" rel="stylesheet">
</head>
<body class="bg-[#111315] text-[#d1d5db] min-h-screen overflow-x-clip flex flex-col justify-between">
  <a href="#main-content" data-i18n="skipToContent" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-amber-400 focus:text-[#111315] focus:px-3 focus:py-2 focus:rounded-md focus:text-xs focus:font-semibold">${escapeHtml(ui.skipToContent)}</a>
  <div id="offline-banner" data-i18n="offlineBanner" class="no-print bg-amber-950/90 border-b border-amber-500/40 text-amber-200 text-center text-xs py-2 px-4 font-medium">
    ${escapeHtml(ui.offlineBanner)}
  </div>

  ${feedHeaderHtml}
  ${searchModalHtml}
  ${crosslinkPopoverHtml}

  <main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-3 pb-16 flex-1">
    ${quickHubHtml}

    <section aria-labelledby="feed-list-heading" class="space-y-4">
      <div class="flex items-center justify-between gap-3 pb-1 flex-wrap">
        <h2 id="feed-list-heading" class="text-lg font-bold text-[#f3f4f6] tracking-tight">${escapeHtml(listHeadingText)}</h2>
        ${renderSortControl(locale)}
      </div>
      <div id="protocol-feed-container" class="flex flex-col gap-3.5" data-feed-locale="${escapeHtml(locale)}" data-feed-locale-slug="${escapeHtml(LOCALE_URL_SLUG[locale] || 'ko')}" data-feed-category="${escapeHtml(activeCat || 'ALL')}" data-feed-base-path="${escapeHtml(baseArchivePath)}" data-feed-page="${currentPage}" data-feed-page-size="${pageSize}" data-feed-total="${totalItems}">
        ${cardsHtml}
      </div>
    </section>

    ${paginationHtml}
  </main>

  ${renderFooter(activeCat ? 'category' : 'index', locale, currentBasePath)}

  <script defer src="/assets/fuse.basic.min.js"></script>
  <script defer src="/assets/search-index.js"></script>
  <script defer src="/assets/ui-strings.js"></script>
  <script defer src="/assets/feed-runtime.js"></script>
</body>
</html>`;
}
