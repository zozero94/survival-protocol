import type { Protocol } from './types/index.ts';
import type { SupportedLocale } from './i18n/locales.ts';
import {
  LOCALE_OG_CODE,
  getLocalizedPath,
} from './i18n/locales.ts';
import { UI_STRINGS } from './i18n/ui-strings.ts';
import {
  renderHeader,
  renderStickyActionBar,
  renderHeroSection,
  renderOutcomePreview,
  renderChecklist,
  renderStepCards,
  renderFatalWarning,
  renderFaqSection,
  renderReferenceSafetySection,
  renderRelatedProtocolsSection,
  renderKoreanAffiliateDisclosure,
  renderKoreanAffiliateGearSection,
  renderCommentSection,
  renderSearchModal,
  renderCrosslinkPopover,
  renderFooter,
} from './components/index.ts';
import { SITE_META, PWA_PATHS, SEO_CONFIG, EXTERNAL_RUNTIME_ASSETS } from './site.config.ts';
import { SeoService } from './services/seo.service.ts';
import type { ProtocolAffiliateResolution } from './services/affiliate.service.ts';
import { escapeHtml, escapeJsonForScript, isSafeAssetFileName } from './utils/sanitize.util.ts';
import { PROTOCOL_FAQS } from './content/protocol-faqs.ts';
import type { SearchDocument } from './services/search.service.ts';

/**
 * [Editorial Protocol Page Renderer]
 * Stitch Screen 2 1:1 이식 상세 페이지 컴파일러
 * - 대용량 인라인 런타임 스크립트는 /assets/protocol-runtime.js 로 분리
 * - 비한국어 페이지는 noindex, follow 및 AdSense 미삽입
 */
export function renderCanonicalProtocolPage(
  protocolsMap: Partial<Record<SupportedLocale, Protocol>>,
  svgsMap: Record<string, string> = {},
  defaultLocale: SupportedLocale = 'ko',
  nextProtocolTitle?: string,
  nextProtocolHref: string = '/',
  _searchDocsByLocale: Partial<Record<SupportedLocale, SearchDocument[]>> = {},
  relatedProtocols: Protocol[] = [],
  affiliateResolution?: ProtocolAffiliateResolution
): string {
  const rawMaster = protocolsMap[defaultLocale] || Object.values(protocolsMap)[0];
  if (!rawMaster) {
    throw new Error('프로토콜 데이터셋이 비어 있습니다.');
  }
  const master: Protocol = {
    ...rawMaster,
    steps: Array.isArray(rawMaster.steps) ? rawMaster.steps.map((s) => ({ ...s })) : rawMaster.steps,
  };

  const defaultFaqs = master.faqs || PROTOCOL_FAQS[master.protocolId] || [];
  if (!master.faqs && defaultFaqs.length > 0) {
    master.faqs = defaultFaqs;
  }

  const locale: SupportedLocale = defaultLocale;
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const protoNum = master.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
  const basePath = `/protocol-${protoNum}`;
  const localizedPath = getLocalizedPath(basePath, locale);

  const headerHtml = renderHeader(master.category, master.title, locale, basePath);
  const searchModalHtml = renderSearchModal(locale);
  const crosslinkPopoverHtml = renderCrosslinkPopover(locale);
  const heroHtml = renderHeroSection(master, locale);
  const affiliateDisclosureHtml = renderKoreanAffiliateDisclosure(affiliateResolution, locale);
  const outcomeHtml = master.outcome ? renderOutcomePreview(master.outcome, svgsMap, locale) : '';
  const checklistHtml = renderChecklist(master.materials, locale);
  const stepCardsHtml = renderStepCards(master.steps, svgsMap, locale);
  const fatalHtml = renderFatalWarning(master.fatalMistake, locale);
  const faqs = master.faqs || PROTOCOL_FAQS[master.protocolId] || [];
  const faqHtml = renderFaqSection(faqs, locale);
  const affiliateGearHtml = renderKoreanAffiliateGearSection(affiliateResolution, locale);
  const relatedHtml = renderRelatedProtocolsSection(relatedProtocols, locale);
  const referenceSafetyHtml = renderReferenceSafetySection(master.category, locale);
  const commentSectionHtml = renderCommentSection(locale);
  const faqJsonLd = SeoService.generateFaqJsonLd(faqs, locale);

  const firstFieldSpecImg = master.steps
    .flatMap((s) => s.deepDive?.fieldSpecs || [])
    .map((sp) => sp.imageFileName)
    .find((name) => isSafeAssetFileName(name));
  const resolvedImageFile = isSafeAssetFileName(master.outcome?.imageFileName)
    ? master.outcome!.imageFileName!
    : firstFieldSpecImg;
  const ogImagePath = resolvedImageFile ? `/images/${resolvedImageFile}` : SEO_CONFIG.defaultOgImage;
  const isDefaultOg = ogImagePath === SEO_CONFIG.defaultOgImage;
  const fullOgImageUrl = `${SITE_META.siteUrl}${ogImagePath}`;
  const articleJsonLd = SeoService.generateArticleJsonLd(master, SITE_META.siteUrl, fullOgImageUrl, locale);
  const resolvedNextHref = nextProtocolHref === '/' ? getLocalizedPath('/', locale) : nextProtocolHref;
  const actionHtml = renderStickyActionBar(nextProtocolTitle || master.nextProtocolTitle, resolvedNextHref, locale);

  const cleanProtoUrl = `${SITE_META.siteUrl}${localizedPath}`;
  const plainDesc = SeoService.stripMarkdown(master.summary);
  const metaDesc = SeoService.truncateMetaDescription(plainDesc, 155);
  const brandTitleSuffix =
    locale === 'ko'
      ? SITE_META.name
      : (ui.brandShort || SITE_META.shortName).replace(/^\[|\]$/g, '').trim();
  const safeTitleTag = `${master.title} | ${brandTitleSuffix}`;
  const ogLocale = LOCALE_OG_CODE[locale] || 'ko_KR';
  const robotsMeta = SeoService.renderRobotsMetaTag(locale);
  const adsenseHead = locale === 'ko' ? SeoService.renderAdsenseHeadScript() : '';

  return `<!DOCTYPE html>
<html class="dark" lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport">
  <title data-proto="title">${escapeHtml(safeTitleTag)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="theme-color" content="${escapeHtml(SITE_META.themeColor)}">
  ${robotsMeta}
  <link rel="canonical" href="${escapeHtml(cleanProtoUrl)}">
  ${SeoService.renderHreflangTags(basePath)}
  ${SeoService.renderRssAlternateLink(locale, SITE_META.siteUrl)}
  ${SeoService.renderQueryNoindexScript()}
  <link rel="manifest" href="${PWA_PATHS.manifest}">
  <link rel="icon" type="image/svg+xml" href="${PWA_PATHS.icon}">
  <link rel="apple-touch-icon" sizes="192x192" href="/assets/icon-192.png">

  <meta property="og:locale" content="${escapeHtml(ogLocale)}">
  <meta property="og:site_name" content="${escapeHtml(brandTitleSuffix)}">
  <meta property="og:title" content="${escapeHtml(safeTitleTag)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${escapeHtml(cleanProtoUrl)}">
  <meta property="og:image" content="${escapeHtml(fullOgImageUrl)}">
  <meta property="og:image:alt" content="${escapeHtml(safeTitleTag)}">
${isDefaultOg ? `  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(safeTitleTag)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="${escapeHtml(fullOgImageUrl)}">

  ${SeoService.renderVerificationMetaTags()}
  ${adsenseHead}

  <script type="application/ld+json">
${SeoService.generateJsonLd(master, SITE_META.siteUrl, fullOgImageUrl, locale)}
  </script>
  <script type="application/ld+json" id="article-json-ld">
${articleJsonLd}
  </script>
${faqJsonLd ? `  <script type="application/ld+json" id="faq-json-ld">
${faqJsonLd}
  </script>` : ''}

  <link rel="stylesheet" href="${PWA_PATHS.tailwindCss}">
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect">
  <link href="${EXTERNAL_RUNTIME_ASSETS.googleFontsCss}" rel="stylesheet">
  <style>
    @media print {
      .no-print { display: none !important; }
      body, main, section, article { background: white !important; color: #111 !important; border-color: #d4d4d4 !important; }
      h1, h2, h3, p, li, span, div { color: #111 !important; }
      details > div { display: block !important; background: transparent !important; }
    }
  </style>
</head>
<body class="bg-[#111315] text-[#d1d5db] min-h-screen overflow-x-clip flex flex-col justify-between">
  <a href="#main-content" data-i18n="skipToContent" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-amber-400 focus:text-[#111315] focus:px-3 focus:py-2 focus:rounded-md focus:text-xs focus:font-semibold">${escapeHtml(ui.skipToContent)}</a>
  <div id="offline-banner" data-i18n="offlineBanner" class="no-print bg-amber-950/90 border-b border-amber-500/40 text-amber-200 text-center text-xs py-2 px-4 font-medium">
    ${escapeHtml(ui.offlineBanner)}
  </div>
  ${headerHtml}
  ${searchModalHtml}
  ${crosslinkPopoverHtml}

  <main id="main-content" class="max-w-[820px] mx-auto w-full px-4 sm:px-6 pt-4 pb-12 flex-1">
    ${heroHtml}
    ${affiliateDisclosureHtml}
    ${outcomeHtml}
    ${checklistHtml}
    ${stepCardsHtml}
    ${fatalHtml}
    ${faqHtml}
    ${affiliateGearHtml}
    ${referenceSafetyHtml}
    ${actionHtml}
    ${relatedHtml}
    ${commentSectionHtml}
  </main>

  ${renderFooter('protocol', locale, basePath)}

  <div class="no-print fixed top-16 right-4 z-50 bg-amber-400 text-[#111315] text-xs font-semibold px-4 py-2.5 rounded-lg hidden shadow-lg" id="toast" role="status" aria-live="polite"></div>

  <script>window.__PROTOCOL_ID__=${escapeJsonForScript(master.protocolId)};window.__PROTOCOL_LOCALE__=${escapeJsonForScript(locale)};window.__PROTOCOL_BASE_PATH__=${escapeJsonForScript(basePath)};</script>
  <script defer src="/assets/fuse.basic.min.js"></script>
  <script defer src="/assets/search-index.js"></script>
  <script defer src="/assets/ui-strings.js"></script>
  <script defer src="/assets/protocol-runtime.js"></script>
</body>
</html>`;
}
