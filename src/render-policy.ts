import { SITE_META, PWA_PATHS, SEO_CONFIG, EXTERNAL_RUNTIME_ASSETS } from './site.config.ts';
import { SeoService, EEA_TIMEZONE_REGEX_LITERAL } from './services/seo.service.ts';
import { LOCALE_OG_CODE, getLocalizedPath, type SupportedLocale } from './i18n/locales.ts';
import { UI_STRINGS } from './i18n/ui-strings.ts';
import { escapeHtml, escapeJsonForScript } from './utils/sanitize.util.ts';
import {
  renderGlobalNav,
  renderSearchModal,
  renderFooter,
  type FooterActivePage,
  type GlobalNavActive,
} from './components/index.ts';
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
 * Stitch Screen 4 (사이트 소개 / 개인정보처리방침 / 이용약관 / 문의)
 * - Google AdSense 비콘텐츠 페이지 정책 준수: adsbygoogle.js 완전 제거!
 */
export function renderPolicyShell(options: PolicyPageOptions): string {
  const locale: SupportedLocale = options.locale || 'ko';
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const shellText = getPolicyShellText(locale);
  const localizedPath = getLocalizedPath(options.basePath, locale);
  const homeHref = escapeHtml(getLocalizedPath('/', locale));
  const searchModalHtml = renderSearchModal(locale);
  const footerHtml = renderFooter(options.activePage, locale, options.basePath);
  const pageFullTitle = `${options.title} | ${locale === 'ko' ? SITE_META.name : shellText.siteName}`;
  const canonicalUrl = `${SITE_META.siteUrl}${localizedPath}`;
  const ogImageUrl = `${SITE_META.siteUrl}${SEO_CONFIG.defaultOgImage}`;
  const ogLocale = LOCALE_OG_CODE[locale] || 'ko_KR';
  const navActive: GlobalNavActive =
    options.activePage === 'about'
      ? 'ABOUT'
      : options.activePage === 'contact'
      ? 'CONTACT'
      : options.activePage === 'privacy'
      ? 'PRIVACY'
      : options.activePage === 'terms'
      ? 'TERMS'
      : 'NONE';

  return `<!DOCTYPE html>
<html class="dark" lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport">
  <title>${escapeHtml(pageFullTitle)}</title>
  <meta name="description" content="${escapeHtml(options.description)}">
  <meta name="theme-color" content="${escapeHtml(SITE_META.themeColor)}">
  ${SeoService.renderRobotsMetaTag(locale)}
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  ${SeoService.renderHreflangTags(options.basePath, SITE_META.siteUrl)}
  ${SeoService.renderRssAlternateLink(locale, SITE_META.siteUrl)}
  ${SeoService.renderQueryNoindexScript()}
  <link rel="manifest" href="${PWA_PATHS.manifest}">
  <link rel="icon" type="image/svg+xml" href="${PWA_PATHS.icon}">
  <link rel="apple-touch-icon" sizes="192x192" href="/assets/icon-192.png">

  <meta property="og:locale" content="${escapeHtml(ogLocale)}">
  <meta property="og:site_name" content="${escapeHtml(locale === 'ko' ? SITE_META.name : shellText.siteName)}">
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

  ${SeoService.renderVerificationMetaTags()}

  <link rel="stylesheet" href="${PWA_PATHS.tailwindCss}">
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect">
  <link href="${EXTERNAL_RUNTIME_ASSETS.googleFontsCss}" rel="stylesheet">
  <link rel="stylesheet" href="${EXTERNAL_RUNTIME_ASSETS.materialSymbolsCss}" />
  <style>
    .material-symbols-outlined {
      font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20;
      font-size: 16px;
      line-height: 1;
      display: inline-block;
      vertical-align: middle;
    }
    @media print {
      .no-print { display: none !important; }
      body, main, section, aside, div { background: #fff !important; color: #111 !important; border-color: #d4d4d4 !important; }
    }
  </style>
</head>
<body class="bg-[#111315] text-[#d1d5db] antialiased min-h-screen overflow-x-clip flex flex-col">
  <a href="#main-content" data-i18n="skipToContent" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-amber-400 focus:text-[#111315] focus:px-3 focus:py-2 focus:rounded-md focus:text-xs focus:font-semibold">${escapeHtml(ui.skipToContent)}</a>
  <div id="offline-banner" class="no-print bg-amber-950/90 border-b border-amber-500/40 text-amber-200 text-center text-xs py-2 px-4 font-medium">
    ${escapeHtml(ui.offlineBanner)}
  </div>

  ${renderGlobalNav(navActive, locale, options.basePath)}

  <nav aria-label="${locale === 'ko' ? '현재 위치' : 'Breadcrumb'}" class="no-print max-w-4xl mx-auto w-full px-4 sm:px-6 pt-5 pb-1">
    <ol class="flex items-center gap-1.5 text-xs text-[#9ca3af]">
      <li><a href="${homeHref}" class="hover:text-[#f3f4f6] transition-colors">${locale === 'ko' ? '홈' : 'Home'}</a></li>
      <li aria-hidden="true" class="text-[#4b5563]">›</li>
      <li>${escapeHtml(options.categoryLabel)}</li>
      <li aria-hidden="true" class="text-[#4b5563]">›</li>
      <li aria-current="page" class="text-[#d1d5db] font-medium">${escapeHtml(options.shortTitle)}</li>
    </ol>
  </nav>

  ${searchModalHtml}

  <div class="flex-1 w-full">
    ${options.mainContent}
  </div>

  ${footerHtml}

  <script defer src="/assets/fuse.basic.min.js"></script>
  <script defer src="/assets/search-index.js"></script>
  <script defer src="/assets/ui-strings.js"></script>
  <script defer src="/assets/policy-runtime.js"></script>
  ${options.pageScript ? `<script>${options.pageScript}</script>` : ''}
</body>
</html>`;
}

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

export function renderPrivacyPage(locale: SupportedLocale = 'ko'): string {
  const meta = getPolicyPageMeta('privacy', locale);
  const shellText = getPolicyShellText(locale);
  const purgeScript = `
    function getEffectiveAnalyticsConsent() {
      var cur = null;
      try {
        cur = (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') ? localStorage.getItem('ps_analytics_consent') : null;
      } catch (_e) {}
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
        var preservedConsent = null;
        try {
          preservedConsent = (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') ? localStorage.getItem('ps_analytics_consent') : null;
          localStorage.clear();
          if (preservedConsent === 'denied' && typeof localStorage.setItem === 'function') {
            localStorage.setItem('ps_analytics_consent', 'denied');
          }
        } catch (_lsErr) {}
        try {
          if (typeof sessionStorage !== 'undefined' && typeof sessionStorage.clear === 'function') {
            sessionStorage.clear();
          }
        } catch (_ssErr) {}
        if ('caches' in window) {
          caches.keys().then(function(names) {
            for (var i = 0; i < names.length; i++) caches.delete(names[i]);
          });
        }
        var effectiveAfterPurge = typeof getEffectiveAnalyticsConsent === 'function'
          ? getEffectiveAnalyticsConsent()
          : (preservedConsent === 'denied' ? 'denied' : 'granted');
        if (typeof gtag === 'function' && effectiveAfterPurge === 'denied') {
          gtag('consent', 'update', {
            analytics_storage: 'denied',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
          });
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
          var doneText = ${escapeJsonForScript(shellText.purgeBtnDone)};
          var labelEl = purgeBtn.querySelector('[data-purge-label]');
          if (labelEl) labelEl.textContent = doneText;
          else purgeBtn.textContent = doneText;
          var iconEl = purgeBtn.querySelector('.material-symbols-outlined');
          if (iconEl) iconEl.textContent = 'done_all';
        }
      } catch (e) {}
    }
    function toggleAnalyticsConsent() {
      try {
        var next = getEffectiveAnalyticsConsent() === 'denied' ? 'granted' : 'denied';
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
