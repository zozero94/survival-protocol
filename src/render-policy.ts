import { SITE_META, PWA_PATHS, SEO_CONFIG, EXTERNAL_RUNTIME_ASSETS } from './site.config.ts';
import { SeoService, EEA_TIMEZONE_REGEX_LITERAL } from './services/seo.service.ts';
import { LOCALE_OG_CODE, getLocalizedPath, type SupportedLocale } from './i18n/locales.ts';
import { UI_STRINGS } from './i18n/ui-strings.ts';
import { escapeHtml, escapeJsonForScript } from './utils/sanitize.util.ts';
import {
  renderBrandMarkHtml,
  renderSearchModal,
  renderSearchTriggerButton,
  renderLanguageDropdownHtml,
  renderFooter,
  type FooterActivePage,
} from './components/index.ts';
import { getLangSwitcherUxScript, getPwaRuntimeScript, getSearchRuntimeScript } from './state/index.ts';
import {
  buildAboutMainContent,
  buildPrivacyMainContent,
  buildTermsMainContent,
  buildContactMainContent,
  getPolicyPageMeta,
  getPolicyShellText,
} from './policy-content.ts';

export interface PolicyPageOptions {
  locale?: SupportedLocale;
  basePath: '/about' | '/privacy' | '/terms' | '/contact';
  title: string;
  description: string;
  categoryLabel: string;
  shortTitle: string;
  activePage: FooterActivePage;
  mainContent: string;
  pageScript?: string;
}

/**
 * [Policy Page Compiler]
 * 4대 운영 안내 및 정책 페이지(About, Privacy, Terms, Contact) 정적 HTML 생성기
 * 다크 브루탈리즘 정책 페이지 공통 쉘 및 7개국어 Subdirectory SSG + PWA 오프라인 캐시 탑재
 */
export function renderPolicyShell(options: PolicyPageOptions): string {
  const locale: SupportedLocale = options.locale || 'ko';
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const shellText = getPolicyShellText(locale);
  const localizedPath = getLocalizedPath(options.basePath, locale);
  const homeHref = escapeHtml(getLocalizedPath('/', locale));
  const searchModalHtml = renderSearchModal(locale);
  const footerHtml = renderFooter(options.activePage, locale, options.basePath);
  const pwaScript = getPwaRuntimeScript();
  const searchScript = getSearchRuntimeScript();
  const langSwitcherUxScript = getLangSwitcherUxScript();
  const pageFullTitle = `${options.title} // ${shellText.siteName}`;
  const canonicalUrl = `${SITE_META.siteUrl}${localizedPath}`;
  const ogImageUrl = `${SITE_META.siteUrl}${SEO_CONFIG.defaultOgImage}`;
  const ogLocale = LOCALE_OG_CODE[locale] || 'ko_KR';

  return `<!DOCTYPE html>
<html class="dark" lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport">
  <title>${escapeHtml(pageFullTitle)}</title>
  <meta name="description" content="${escapeHtml(options.description)}">
  <meta name="theme-color" content="${escapeHtml(SITE_META.themeColor)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  ${SeoService.renderHreflangTags(options.basePath, SITE_META.siteUrl)}
  ${SeoService.renderRssAlternateLink(locale, SITE_META.siteUrl)}
  ${SeoService.renderQueryNoindexScript()}
  <link rel="manifest" href="${PWA_PATHS.manifest}">
  <link rel="icon" type="image/svg+xml" href="${PWA_PATHS.icon}">
  <link rel="apple-touch-icon" sizes="192x192" href="/assets/icon-192.png">

  <!-- Open Graph & Social Cards -->
  <meta property="og:locale" content="${escapeHtml(ogLocale)}">
  <meta property="og:site_name" content="${escapeHtml(shellText.siteName)}">
  <meta property="og:title" content="${escapeHtml(pageFullTitle)}">
  <meta property="og:description" content="${escapeHtml(options.description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageFullTitle)}">
  <meta name="twitter:description" content="${escapeHtml(options.description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">

  <!-- Search Engine Verifications -->
  ${SeoService.renderVerificationMetaTags()}

  <!-- Google AdSense Official Script -->
  ${SeoService.renderAdsenseHeadScript()}

  <!-- Scripts & Fonts (Dark Brutalist) -->
  <link rel="preconnect" href="https://cdn.tailwindcss.com">
  <script src="${EXTERNAL_RUNTIME_ASSETS.tailwindCdn}"></script>
  <script defer src="/assets/fuse.basic.min.js"></script>
  <script defer src="/assets/search-index.js"></script>
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect">
  <link href="${EXTERNAL_RUNTIME_ASSETS.googleFontsCss}" rel="stylesheet">
  <link rel="stylesheet" href="${EXTERNAL_RUNTIME_ASSETS.materialSymbolsCss}" />

  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            "surface-container-lowest": "#0e0e0e",
            "surface-container-low": "#1c1b1b",
            "surface-container": "#201f1f",
            "surface-container-high": "#2a2a2a",
            "surface-container-highest": "#353534",
            "surface": "#131313",
            "surface-dim": "#131313",
            "primary": "#ffffff",
            "primary-container": "#e2e2e2",
            "on-primary": "#2f3131",
            "secondary": "#c7c6c6",
            "on-surface": "#e5e2e1",
            "on-surface-variant": "#c4c7c8",
            "outline": "#8e9192",
            "outline-variant": "#444748",
            "background": "#131313",
          },
          borderRadius: {
            DEFAULT: "0px",
            lg: "0px",
            xl: "0px",
            full: "0px"
          },
          spacing: {
            "margin-desktop": "2.5rem",
            "gutter": "1rem",
            "margin": "1rem",
            "space-xs": "0.25rem",
            "space-sm": "0.5rem",
            "space-md": "1rem",
            "space-lg": "1.5rem",
            "space-xl": "2.5rem",
            "gutter-desktop": "1.5rem"
          },
          fontFamily: {
            "mono": ['"JetBrains Mono"', "monospace"],
            "headline": ['"Space Grotesk"', '"Noto Sans KR"', '"Noto Sans JP"', "sans-serif"],
            "body": ["Chivo", '"Noto Sans KR"', '"Noto Sans JP"', "sans-serif"],
            "label-sm": ["JetBrains Mono", "monospace"],
            "label-md": ["JetBrains Mono", "monospace"],
            "label-lg": ["JetBrains Mono", "monospace"],
            "body-sm": ["Chivo", '"Noto Sans KR"', '"Noto Sans JP"', "sans-serif"],
            "body-md": ["Chivo", '"Noto Sans KR"', '"Noto Sans JP"', "sans-serif"],
            "body-lg": ["Chivo", '"Noto Sans KR"', '"Noto Sans JP"', "sans-serif"],
            "headline-md": ["Space Grotesk", '"Noto Sans KR"', '"Noto Sans JP"', "sans-serif"],
            "headline-lg": ["Space Grotesk", '"Noto Sans KR"', '"Noto Sans JP"', "sans-serif"],
            "headline-xl": ["Space Grotesk", '"Noto Sans KR"', '"Noto Sans JP"', "sans-serif"],
          },
          fontSize: {
            "headline-xl": ["clamp(1.5rem, 3.2vw, 2.25rem)", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
            "headline-lg": ["clamp(1.25rem, 2.4vw, 1.75rem)", { lineHeight: "1.25", letterSpacing: "-0.015em" }],
            "headline-md": ["clamp(1.05rem, 1.8vw, 1.35rem)", { lineHeight: "1.3" }],
            "body-lg": ["1.0625rem", { lineHeight: "1.75" }],
            "body-md": ["0.9375rem", { lineHeight: "1.7" }],
            "body-sm": ["0.875rem", { lineHeight: "1.7" }],
            "label-md": ["0.75rem", { lineHeight: "1.4" }],
            "label-sm": ["0.6875rem", { lineHeight: "1.4" }],
          }
        }
      }
    };
  </script>
  <style>
    * {
      border-radius: 0px !important;
      -webkit-tap-highlight-color: transparent;
    }
    summary::-webkit-details-marker { display: none; }
    #offline-banner { display: none; }
    html[data-network="offline"] #offline-banner { display: block !important; }
    .material-symbols-outlined {
      font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20;
      font-size: 16px;
      line-height: 1;
      display: inline-block;
      vertical-align: middle;
    }
    .bg-grid-tactical, .technical-grid {
      background-size: 24px 24px;
      background-image: 
        linear-gradient(to right, rgba(68, 71, 72, 0.15) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(68, 71, 72, 0.15) 1px, transparent 1px);
    }
    @media print {
      .no-print { display: none !important; }
      body, main, section, aside, header, footer, div, ul, ol, li, table, thead, tbody, tr, td, th, code, a, button { background: #ffffff !important; color: #111111 !important; border-color: #d4d4d4 !important; }
      h1, h2, h3, h4, p, span, li, strong, code { color: #111111 !important; }
      a { color: #000000 !important; text-decoration: underline !important; }
    }
  </style>
</head>
<body class="bg-[#050505] text-[#e5e2e1] font-body antialiased min-h-screen flex flex-col selection:bg-white selection:text-black">
  <a href="#main-content" data-i18n="skipToContent" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-black focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-bold">${escapeHtml(ui.skipToContent)}</a>
  <div id="offline-banner" class="no-print bg-red-950/90 border-b-2 border-red-600 text-red-200 text-center font-mono text-xs py-1.5 px-4 tracking-wider font-bold relative z-50">
    ${escapeHtml(ui.offlineBanner)}
  </div>
  <!-- 상단 오프라인 열람 안내 스트립 -->
  <aside aria-label="${escapeHtml(shellText.topAriaLabel)}" class="no-print w-full bg-[#0e0e0e] border-b border-neutral-800 px-4 sm:px-8 py-1.5 flex flex-wrap justify-between items-center gap-x-3 gap-y-1 text-neutral-400 font-mono text-[11px]">
    <div class="flex items-center space-x-3">
      <span class="text-emerald-400 font-bold flex items-center gap-1.5">
        <span aria-hidden="true" class="inline-block w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
        ${escapeHtml(shellText.topBadge)}
      </span>
    </div>
    <div class="flex items-center space-x-3 text-[10px] text-neutral-400">
      <span>${escapeHtml(shellText.topFreeTag)}</span>
      <span aria-hidden="true" class="text-neutral-600">|</span>
      <a href="${homeHref}" class="text-white hover:underline font-bold">${escapeHtml(shellText.topBackAll)}</a>
    </div>
  </aside>

  <!-- 글로벌 네비게이션 헤더 -->
  <header class="no-print sticky top-0 z-40 bg-[#131313]/95 backdrop-blur border-b border-neutral-800 transition-colors">
    <div class="max-w-5xl mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-2 font-mono text-xs">
      <div class="flex items-center space-x-2 min-w-0">
        <a href="${homeHref}" class="font-bold text-white tracking-widest hover:text-white/80 transition-colors flex items-center gap-1.5 shrink-0">
          ${renderBrandMarkHtml('w-4 h-4')}
          <span class="lg:hidden">${escapeHtml(shellText.headerMobileBrand)}</span>
          <span class="hidden lg:inline">${escapeHtml(shellText.headerDesktopBrand)}</span>
        </a>
        <span aria-hidden="true" class="text-neutral-600 font-normal">/</span>
        <div class="flex items-center gap-1 text-neutral-400 text-[11px] truncate min-w-0">
          <span class="hidden sm:inline text-neutral-400 shrink-0">${escapeHtml(options.categoryLabel)}</span>
          <span aria-hidden="true" class="hidden sm:inline">&gt;</span>
          <span class="text-white font-semibold truncate">${escapeHtml(options.shortTitle)}</span>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <a href="${homeHref}" class="hidden md:inline-flex items-center gap-1 px-2.5 py-1 border border-neutral-800 bg-[#1a1a1a] hover:bg-neutral-800 text-neutral-300 hover:text-white font-mono text-xs">
          ${escapeHtml(shellText.headerBackList)}
        </a>
        ${renderLanguageDropdownHtml(options.basePath, locale)}
        ${renderSearchTriggerButton(locale)}
      </div>
    </div>
  </header>

  ${searchModalHtml}

  <!-- 메인 본문 캔버스 -->
  ${options.mainContent}

  <!-- 통합 글로벌 푸터 -->
  ${footerHtml}

  <script src="/assets/ui-strings.js"></script>
  <script>
    ${pwaScript}
    ${searchScript}
    ${langSwitcherUxScript}
    ${options.pageScript || ''}
  </script>
</body>
</html>`;
}

/**
 * 1. About Us (사이트 소개 및 이용 안내) 페이지 렌더러
 */
export function renderAboutPage(locale: SupportedLocale = 'ko'): string {
  const meta = getPolicyPageMeta('about', locale);
  return renderPolicyShell({
    locale,
    basePath: '/about',
    title: meta.title,
    description: meta.description,
    categoryLabel: meta.categoryLabel,
    shortTitle: meta.shortTitle,
    activePage: 'about',
    mainContent: buildAboutMainContent(locale),
  });
}

/**
 * 2. Privacy Policy (개인정보처리방침 및 광고 쿠키·로컬 저장소 안내) 페이지 렌더러
 */
export function renderPrivacyPage(locale: SupportedLocale = 'ko'): string {
  const meta = getPolicyPageMeta('privacy', locale);
  const shellText = getPolicyShellText(locale);
  const purgeScript = `
    function getEffectiveAnalyticsConsent() {
      var cur = (typeof localStorage.getItem === 'function') ? localStorage.getItem('ps_analytics_consent') : null;
      var tz = (typeof Intl !== 'undefined' && Intl.DateTimeFormat) ? (Intl.DateTimeFormat().resolvedOptions().timeZone || '') : '';
      var isEea = ${EEA_TIMEZONE_REGEX_LITERAL}.test(tz);
      if (cur === 'denied' || (isEea && cur !== 'granted')) return 'denied';
      return 'granted';
    }
    function syncConsentStatusLabel() {
      var btn = document.getElementById('analyticsConsentBtn');
      if (!btn) return;
      var curState = getEffectiveAnalyticsConsent();
      var stateTag = btn.querySelector('[data-consent-state]');
      if (stateTag) {
        stateTag.textContent = curState === 'denied' ? ${escapeJsonForScript(shellText.consentDenied)} : ${escapeJsonForScript(shellText.consentGranted)};
      }
    }
    function executeHardPurge() {
      try {
        var preservedConsent = (typeof localStorage.getItem === 'function') ? localStorage.getItem('ps_analytics_consent') : null;
        localStorage.clear();
        if (preservedConsent === 'denied' && typeof localStorage.setItem === 'function') {
          localStorage.setItem('ps_analytics_consent', 'denied');
        }
        sessionStorage.clear();
        if ('caches' in window) {
          caches.keys().then(function(names) {
            for (var i = 0; i < names.length; i++) caches.delete(names[i]);
          });
        }
        if (typeof getEffectiveAnalyticsConsent === 'function') {
          var effectiveAfterPurge = getEffectiveAnalyticsConsent();
          if (typeof gtag === 'function' && effectiveAfterPurge === 'denied') {
            gtag('consent', 'update', {
              analytics_storage: 'denied',
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied'
            });
          }
        }
        if (typeof syncConsentStatusLabel === 'function') {
          syncConsentStatusLabel();
        }
        var statusBox = document.getElementById('purgeStatus');
        var purgeBtn = document.getElementById('purgeBtn');
        if (statusBox) {
          statusBox.classList.remove('hidden');
          statusBox.textContent = preservedConsent === 'denied'
            ? ${escapeJsonForScript(shellText.purgeStatusDenied)}
            : ${escapeJsonForScript(shellText.purgeStatusAll)};
        }
        if (purgeBtn) {
          purgeBtn.classList.remove('border-rose-600', 'text-rose-400');
          purgeBtn.classList.add('border-emerald-500', 'text-emerald-400');
          var doneText = ${escapeJsonForScript(shellText.purgeBtnDone)};
          var labelEl = (typeof purgeBtn.querySelector === 'function') ? purgeBtn.querySelector('[data-purge-label]') : null;
          var iconEl = (typeof purgeBtn.querySelector === 'function') ? purgeBtn.querySelector('.material-symbols-outlined') : null;
          if (labelEl) {
            labelEl.textContent = doneText;
            if (iconEl) iconEl.textContent = 'done_all';
          } else {
            purgeBtn.textContent = doneText;
          }
        }
      } catch (e) {
        console.error('Purge error:', e);
      }
    }
    function toggleAnalyticsConsent() {
      try {
        var curEffective = getEffectiveAnalyticsConsent();
        var next = curEffective === 'denied' ? 'granted' : 'denied';
        localStorage.setItem('ps_analytics_consent', next);
        if (typeof gtag === 'function') {
          gtag('consent', 'update', {
            analytics_storage: next,
            ad_storage: next,
            ad_user_data: next,
            ad_personalization: next
          });
        }
        syncConsentStatusLabel();
        var statusBox = document.getElementById('purgeStatus');
        if (statusBox) {
          statusBox.classList.remove('hidden');
          statusBox.textContent = next === 'denied'
            ? ${escapeJsonForScript(shellText.consentToastDenied)}
            : ${escapeJsonForScript(shellText.consentToastGranted)};
        }
      } catch (e) {}
    }
    syncConsentStatusLabel();
  `;

  return renderPolicyShell({
    locale,
    basePath: '/privacy',
    title: meta.title,
    description: meta.description,
    categoryLabel: meta.categoryLabel,
    shortTitle: meta.shortTitle,
    activePage: 'privacy',
    mainContent: buildPrivacyMainContent(locale),
    pageScript: purgeScript,
  });
}

/**
 * 3. Terms of Service (이용약관 및 안전 면책고지) 페이지 렌더러
 */
export function renderTermsPage(locale: SupportedLocale = 'ko'): string {
  const meta = getPolicyPageMeta('terms', locale);
  return renderPolicyShell({
    locale,
    basePath: '/terms',
    title: meta.title,
    description: meta.description,
    categoryLabel: meta.categoryLabel,
    shortTitle: meta.shortTitle,
    activePage: 'terms',
    mainContent: buildTermsMainContent(locale),
  });
}

/**
 * 4. Contact (문의 및 오류·안전 제보) 페이지 렌더러
 */
export function renderContactPage(locale: SupportedLocale = 'ko'): string {
  const meta = getPolicyPageMeta('contact', locale);
  return renderPolicyShell({
    locale,
    basePath: '/contact',
    title: meta.title,
    description: meta.description,
    categoryLabel: meta.categoryLabel,
    shortTitle: meta.shortTitle,
    activePage: 'contact',
    mainContent: buildContactMainContent(locale),
  });
}
