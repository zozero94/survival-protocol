import type { Protocol } from './types/index.ts';
import type { SupportedLocale } from './i18n/locales.ts';
import {
  CLIENT_LOCALE_DETECTOR_BODY,
  LOCALE_HREFLANG,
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
  renderCommentSection,
  renderSearchModal,
  renderCrosslinkPopover,
  renderFooter,
} from './components/index.ts';
import { SITE_META, PWA_PATHS, SEO_CONFIG, ADSENSE_CONFIG, EXTERNAL_RUNTIME_ASSETS } from './site.config.ts';
import { SeoService } from './services/seo.service.ts';
import { escapeHtml, escapeJsonForScript, isSafeAssetFileName } from './utils/sanitize.util.ts';
import { PROTOCOL_FAQS } from './content/protocol-faqs.ts';
import { SearchService, type SearchDocument } from './services/search.service.ts';
import {
  getThemeRuntimeScript,
  getChecklistRuntimeScript,
  getLocaleRuntimeScript,
  getPwaRuntimeScript,
  getSearchRuntimeScript,
  getCrosslinkRuntimeScript,
  getFirebaseRuntimeScript,
  getCommentRuntimeScript,
} from './state/index.ts';

/**
 * [Canonical Page Template Renderer with Header-based i18n Hot-Swapping]
 * 모든 다국어 데이터셋을 결합하여, 브라우저 헤더 자동 감지 및 0.01초 무새로고침 핫스왑을 지원하는
 * 단일 정규 웹 페이지(Single Canonical Page) 컴파일러
 */
export function renderCanonicalProtocolPage(
  protocolsMap: Partial<Record<SupportedLocale, Protocol>>,
  svgsMap: Record<string, string> = {},
  defaultLocale: SupportedLocale = 'ko',
  nextProtocolTitle?: string,
  nextProtocolHref: string = '/',
  searchDocsByLocale: Partial<Record<SupportedLocale, SearchDocument[]>> = {}
): string {
  const rawMaster = protocolsMap[defaultLocale] || Object.values(protocolsMap)[0];
  if (!rawMaster) {
    throw new Error('프로토콜 데이터셋이 비어 있습니다.');
  }
  const clonedMap: typeof protocolsMap = {};
  for (const [k, p] of Object.entries(protocolsMap)) {
    if (p) {
      clonedMap[k as SupportedLocale] = {
        ...p,
        steps: Array.isArray(p.steps) ? p.steps.map((s) => ({ ...s })) : p.steps,
      };
    }
  }
  const master = clonedMap[defaultLocale] || Object.values(clonedMap)[0]!;

  // 마스터 프로토콜의 FAQ 기본값(PROTOCOL_FAQS)을 master.faqs에 확정 연결
  const defaultFaqs = master.faqs || PROTOCOL_FAQS[master.protocolId] || [];
  if (!master.faqs && defaultFaqs.length > 0) {
    master.faqs = defaultFaqs;
  }

  // 마스터(또는 svgLabels가 비어있는 로케일)의 step.svgLabels를 원본 SVG <text>에서 자동 추출·보강
  for (const proto of Object.values(clonedMap)) {
    if (!proto || !Array.isArray(proto.steps)) continue;
    for (const step of proto.steps) {
      if (!Array.isArray(step.svgLabels) || step.svgLabels.length === 0) {
        const rawSvg = (step.svgFileName ? svgsMap[step.svgFileName] : '') || step.svgCode || '';
        if (rawSvg) {
          const extracted: string[] = [];
          const regex = /<text\b[^>]*>([\s\S]*?)<\/text>/gi;
          let m: RegExpExecArray | null;
          while ((m = regex.exec(rawSvg)) !== null) {
            extracted.push(
              m[1]
                .replace(/<[^>]+>/g, '')
                .replace(/&amp;/g, '&')
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&quot;/g, '"')
                .trim()
            );
          }
          step.svgLabels = extracted;
        }
      }
    }
  }

  // 검색 전용 인메모리 슬림 인덱스 준비 (100% 오프라인 지원)
  const resolvedSearchDocs = { ...searchDocsByLocale };
  if (!resolvedSearchDocs[defaultLocale] || resolvedSearchDocs[defaultLocale]!.length === 0) {
    const list = Object.values(clonedMap).filter(Boolean) as Protocol[];
    resolvedSearchDocs[defaultLocale] = SearchService.buildSlimIndex(list, defaultLocale);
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
  const outcomeHtml = master.outcome ? renderOutcomePreview(master.outcome, svgsMap, locale) : '';
  const checklistHtml = renderChecklist(master.materials, locale);
  const stepCardsHtml = renderStepCards(master.steps, svgsMap, locale);
  const fatalHtml = renderFatalWarning(master.fatalMistake, locale);
  const faqs = master.faqs || PROTOCOL_FAQS[master.protocolId] || [];
  const faqHtml = renderFaqSection(faqs, locale);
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
  const brandShortClean =
    locale === 'ko'
      ? SITE_META.shortName
      : (ui.brandShort || SITE_META.shortName).replace(/^\[|\]$/g, '').trim();
  const brandLongClean =
    locale === 'ko'
      ? SITE_META.name
      : (ui.brandLong || SITE_META.name).replace(/^\[|\]$/g, '').trim();
  const safeTitleTag = `${brandShortClean} // ${master.title}`;
  const metaKeywords =
    locale === 'ko'
      ? `${master.title}, 재난에서 살아남기, 비상대처, 비상사태, ${master.category}, survival protocol`
      : `${master.title}, ${ui.brandArchive}, ${master.category}, survival protocol`;
  const OG_LOCALE_MAP: Record<SupportedLocale, string> = {
    ko: 'ko_KR',
    en: 'en_US',
    ja: 'ja_JP',
    es: 'es_ES',
    de: 'de_DE',
    pt: 'pt_BR',
    'zh-TW': 'zh_TW',
  };
  const ogLocale = OG_LOCALE_MAP[locale] || 'ko_KR';

  const themeScript = getThemeRuntimeScript();
  const checklistScript = getChecklistRuntimeScript();
  const localeScript = getLocaleRuntimeScript();
  const pwaScript = getPwaRuntimeScript();
  const searchScript = getSearchRuntimeScript();
  const crosslinkScript = getCrosslinkRuntimeScript();
  const firebaseScript = getFirebaseRuntimeScript('protocol');
  const commentScript = getCommentRuntimeScript();

  return `<!DOCTYPE html>
<html class="dark" lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport">
  <title data-proto="title">${escapeHtml(safeTitleTag)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="keywords" content="${escapeHtml(metaKeywords)}">
  <meta name="theme-color" content="${escapeHtml(SITE_META.themeColor)}">
  <link rel="canonical" href="${escapeHtml(cleanProtoUrl)}">
  ${SeoService.renderHreflangTags(basePath)}
  ${SeoService.renderQueryNoindexScript()}
  <link rel="manifest" href="${PWA_PATHS.manifest}">
  <link rel="icon" type="image/svg+xml" href="${PWA_PATHS.icon}">
  <link rel="apple-touch-icon" sizes="192x192" href="/assets/icon-192.png">

  <!-- Open Graph & Social Cards -->
  <meta property="og:locale" content="${escapeHtml(ogLocale)}">
  <meta property="og:site_name" content="${escapeHtml(brandLongClean)}">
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

  <!-- Search Engine Verifications -->
  ${SeoService.renderVerificationMetaTags()}

  <!-- Google AdSense Official Script -->
  ${SeoService.renderAdsenseHeadScript()}

  <!-- Schema.org JSON-LD HowTo Structured Data -->
  <script type="application/ld+json">
${SeoService.generateJsonLd(master, SITE_META.siteUrl, fullOgImageUrl, locale)}
  </script>
  <!-- Schema.org JSON-LD TechArticle Structured Data -->
  <script type="application/ld+json" id="article-json-ld">
${articleJsonLd}
  </script>
${faqJsonLd ? `  <!-- Schema.org JSON-LD FAQPage Structured Data -->
  <script type="application/ld+json" id="faq-json-ld">
${faqJsonLd}
  </script>` : ''}

  <!-- FOUC(Flash of Untranslated Content) 방지 쉴드 스타일 및 동기 판별 스크립트 -->
  <style id="fouc-shield">
    html[data-fouc="true"] body { opacity: 0 !important; }
    body { transition: opacity 0.08s ease-in; }
    #offline-banner { display: none; }
    html[data-network="offline"] #offline-banner { display: block !important; }
  </style>
  <script>
    (function() {
      ${CLIENT_LOCALE_DETECTOR_BODY}
      if (lang && lang !== '${defaultLocale}') {
        document.documentElement.setAttribute('data-fouc', 'true');
      }
      document.documentElement.lang = lang || '${defaultLocale}';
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
            'surface-dim': '#0d0d0d',
            'surface-card': '#1c1b1b',
            'surface-container-high': '#262626',
            'border-tactical': '#333333',
            'border-light': '#444444',
            'brand-red': '#E02424',
            'bone-white': '#F5F5F5',
            'ash-gray': '#9E9E9E',
            'dim-gray': '#666666'
          },
          fontFamily: {
            title: ['"Space Grotesk"', 'sans-serif'],
            body: ['"Chivo"', '"Noto Sans KR"', '"Noto Sans JP"', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
          }
        }
      }
    }
  </script>
  <style>
    * { box-sizing: border-box; border-radius: 0px !important; -webkit-font-smoothing: antialiased; -webkit-tap-highlight-color: transparent; }
    summary::-webkit-details-marker { display: none; }
    body { background-color: #131313; color: #F5F5F5; font-family: 'Chivo', 'Noto Sans KR', sans-serif; line-height: 1.7; }
    @media print {
      .no-print { display: none !important; }
      body, main, section, article { background: white !important; color: black !important; border-color: #444 !important; }
      article, details, section { break-inside: avoid; page-break-inside: avoid; }
      h1, h2, h3, p, li, span, div { color: #111 !important; }
      details { display: block !important; }
      details > div { display: block !important; background: transparent !important; color: black !important; }
      details summary [data-i18n="faqExpandText"],
      details summary [data-i18n="faqCollapseText"] { display: none !important; }
      #reference-safety-section,
      #reference-safety-section > div { background: transparent !important; border-color: #333 !important; color: #000 !important; }
      #reference-safety-section h2,
      #reference-safety-section h3,
      #reference-safety-section p,
      #reference-safety-section li,
      #reference-safety-section span { background: transparent !important; color: #000 !important; border-color: #333 !important; }
    }
  </style>
</head>
<body class="bg-[#131313] text-[#F5F5F5] min-h-screen selection:bg-white selection:text-black antialiased flex flex-col justify-between pb-24">
  <a href="#main-content" data-i18n="skipToContent" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-black focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-bold">${escapeHtml((UI_STRINGS[defaultLocale] || UI_STRINGS.ko).skipToContent)}</a>
  <div id="offline-banner" data-i18n="offlineBanner" class="no-print bg-red-950/90 border-b-2 border-red-600 text-red-200 text-center font-mono text-xs py-1.5 px-4 tracking-wider uppercase font-bold relative z-50">
    ${escapeHtml((UI_STRINGS[defaultLocale] || UI_STRINGS.ko).offlineBanner)}
  </div>
  ${headerHtml}
  ${searchModalHtml}
  ${crosslinkPopoverHtml}

  <main id="main-content" class="max-w-4xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-6 flex-1 pb-16">
    ${heroHtml}
    ${outcomeHtml}
    ${checklistHtml}
    ${stepCardsHtml}
    ${fatalHtml}
    ${faqHtml}
    ${referenceSafetyHtml}
    ${commentSectionHtml}
  </main>

  ${renderFooter('protocol', locale, basePath)}

  ${actionHtml}

  <div class="fixed top-16 right-4 z-50 bg-white text-black font-mono text-xs font-bold px-4 py-2 border-2 border-black hidden shadow-lg" id="toast" role="status" aria-live="polite"></div>

  <script src="/assets/ui-strings.js"></script>
  <script>
    // 1. 해당 언어 데이터셋 인메모리 임베딩 (Subdirectory SSG 경량 SSOT)
    window.__PROTOCOLS__ = ${escapeJsonForScript({ [locale]: clonedMap[locale] || master })};
    window.__PROTOCOL_ID__ = ${escapeJsonForScript(master.protocolId)};
    window.__PROTOCOL_LOCALE__ = ${escapeJsonForScript(locale)};
    window.__PROTOCOL_BASE_PATH__ = ${escapeJsonForScript(basePath)};

    // 2. State Layer 직렬화 런타임 스크립트 실행
    ${themeScript}
    ${checklistScript}
    ${localeScript}
    ${pwaScript}
    ${searchScript}
    ${crosslinkScript}
    ${firebaseScript}
    ${commentScript}

    // 3. 선언적 이벤트 위임 (Event Delegation)
    document.addEventListener('click', function(e) {
      var target = e.target.closest('[data-action]');
      if (!target) return;
      var action = target.getAttribute('data-action');

      if (action === 'switch-locale') {
        var lang = target.getAttribute('data-locale-btn');
        switchLocale(lang);
      } else if (action === 'toggle-theme') {
        toggleTheme();
      } else if (action === 'save-offline') {
        saveOfflineManual();
      } else if (action === 'share-protocol') {
        shareProtocol();
      }
    });

    document.addEventListener('change', function(e) {
      if (e.target && e.target.hasAttribute('data-material')) {
        updateChecklist();
      }
    });

    // 4. 초기 언어 자동 감지 및 핫스왑 실행 (FOUC 쉴드 영구 차단 방지 방어 코드 완비)
    function initLocale() {
      try {
        var initialLang = (typeof detectInitialLocale === 'function') ? detectInitialLocale() : '${defaultLocale}';
        if (initialLang && initialLang !== '${defaultLocale}' && typeof switchLocale === 'function') {
          switchLocale(initialLang);
        }
      } catch (err) {
        console.error('[i18n] Init error:', err);
      } finally {
        // 어떤 예외나 지연이 발생해도 화면이 100% 렌더링되도록 FOUC 쉴드 해제
        document.documentElement.removeAttribute('data-fouc');
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initLocale);
    } else {
      initLocale();
    }

    // 비상 안전 타이머: 150ms 초과 시 강제 해제
    setTimeout(function() {
      document.documentElement.removeAttribute('data-fouc');
    }, 150);

    function showToast(msg) {
      var toast = document.getElementById('toast');
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.remove('hidden');
      if (window.__toastTimer__) clearTimeout(window.__toastTimer__);
      window.__toastTimer__ = setTimeout(function() { toast.classList.add('hidden'); }, 2500);
    }

    function getActiveUiStrings() {
      var activeLang = document.documentElement.lang || '${defaultLocale}';
      return (window.__UI_STRINGS__ && window.__UI_STRINGS__[activeLang]) || (window.__UI_STRINGS__ && window.__UI_STRINGS__['ko']) || {};
    }

    function saveOfflineManual() {
      var ui = getActiveUiStrings();
      showToast(ui.toastOfflineSaved || 'Downloading offline manual (A4/PDF).');
      window.print();
    }

    function shareProtocol() {
      var ui = getActiveUiStrings();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href);
        showToast(ui.toastCopied || 'Protocol link copied to clipboard.');
      } else {
        showToast(ui.toastCopied || 'Protocol link copied to clipboard.');
      }
    }
  </script>
</body>
</html>`;
}
