import { SITE_META, PWA_PATHS, SEO_CONFIG, EXTERNAL_RUNTIME_ASSETS } from './site.config.ts';
import { SeoService, EEA_TIMEZONE_REGEX_LITERAL } from './services/seo.service.ts';
import { UI_STRINGS } from './i18n/ui-strings.ts';
import { escapeHtml } from './utils/sanitize.util.ts';
import { renderSearchModal, renderSearchTriggerButton, renderFooter, type FooterActivePage } from './components/index.ts';
import { getThemeRuntimeScript, getPwaRuntimeScript, getSearchRuntimeScript } from './state/index.ts';
import {
  ABOUT_MAIN_CONTENT,
  PRIVACY_MAIN_CONTENT,
  TERMS_MAIN_CONTENT,
  CONTACT_MAIN_CONTENT,
} from './policy-content.ts';

export interface PolicyPageOptions {
  title: string;
  description: string;
  canonicalPath: string;
  categoryLabel: string;
  shortTitle: string;
  activePage: FooterActivePage;
  mainContent: string;
  pageScript?: string;
}

/**
 * [Policy Page Compiler]
 * Google AdSense 및 E-E-A-T 신뢰성 필수 4대 페이지(About, Privacy, Terms, Contact) 정적 HTML 생성기
 * 다크 브루탈리즘 정책 페이지 공통 쉘 및 PWA 오프라인 캐시 탑재 (한국어 전용 정적 HTML)
 */
export function renderPolicyShell(options: PolicyPageOptions): string {
  const ui = UI_STRINGS.ko;
  const searchModalHtml = renderSearchModal('ko');
  const footerHtml = renderFooter(options.activePage, 'ko');
  const themeScript = getThemeRuntimeScript();
  const pwaScript = getPwaRuntimeScript();
  const searchScript = getSearchRuntimeScript();
  const pageFullTitle = `${options.title} // ${SITE_META.name}`;
  const canonicalUrl = `${SITE_META.siteUrl}${options.canonicalPath}`;
  const ogImageUrl = `${SITE_META.siteUrl}${SEO_CONFIG.defaultOgImage}`;

  return `<!DOCTYPE html>
<html class="dark" lang="ko">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport">
  <title>${escapeHtml(pageFullTitle)}</title>
  <meta name="description" content="${escapeHtml(options.description)}">
  <meta name="theme-color" content="${escapeHtml(SITE_META.themeColor)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  ${SeoService.renderQueryNoindexScript()}
  <link rel="manifest" href="${PWA_PATHS.manifest}">
  <link rel="icon" type="image/svg+xml" href="${PWA_PATHS.icon}">
  <link rel="apple-touch-icon" sizes="192x192" href="/assets/icon-192.png">

  <!-- Open Graph & Social Cards -->
  <meta property="og:site_name" content="${escapeHtml(SITE_META.name)}">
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
            "headline": ['"Space Grotesk"', '"Noto Sans KR"', "sans-serif"],
            "body": ["Chivo", '"Noto Sans KR"', "sans-serif"],
            "label-sm": ["JetBrains Mono", "monospace"],
            "label-md": ["JetBrains Mono", "monospace"],
            "label-lg": ["JetBrains Mono", "monospace"],
            "body-sm": ["Chivo", '"Noto Sans KR"', "sans-serif"],
            "body-md": ["Chivo", '"Noto Sans KR"', "sans-serif"],
            "body-lg": ["Chivo", '"Noto Sans KR"', "sans-serif"],
            "headline-md": ["Space Grotesk", '"Noto Sans KR"', "sans-serif"],
            "headline-lg": ["Space Grotesk", '"Noto Sans KR"', "sans-serif"],
            "headline-xl": ["Space Grotesk", '"Noto Sans KR"', "sans-serif"],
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
      body, main, section, aside, div, td, th { background: #ffffff !important; color: #111111 !important; border-color: #d4d4d4 !important; }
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
  <!-- 상단 공익 교육 및 오프라인 열람 안내 스트립 -->
  <aside aria-label="페이지 안내" class="w-full bg-[#0e0e0e] border-b border-neutral-800 px-4 sm:px-8 py-1.5 flex flex-wrap justify-between items-center gap-x-3 gap-y-1 text-neutral-400 font-mono text-[11px]">
    <div class="flex items-center space-x-3">
      <span class="text-emerald-400 font-bold flex items-center gap-1.5">
        <span aria-hidden="true" class="inline-block w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
        오프라인 열람 지원 · 재난 대비 공익 생존 가이드
      </span>
    </div>
    <div class="flex items-center space-x-3 text-[10px] text-neutral-400">
      <span>무료 공공 교육 자료</span>
      <span aria-hidden="true" class="text-neutral-600">|</span>
      <a href="/" class="text-white hover:underline font-bold">← 전체 가이드 목록</a>
    </div>
  </aside>

  <!-- 글로벌 네비게이션 헤더 -->
  <header class="sticky top-0 z-40 bg-[#131313]/95 backdrop-blur border-b border-neutral-800 transition-colors">
    <div class="max-w-5xl mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-2 font-mono text-xs">
      <div class="flex items-center space-x-2 min-w-0">
        <a href="/" class="font-bold text-white tracking-widest hover:text-white/80 transition-colors flex items-center gap-1.5 shrink-0">
          <span aria-hidden="true" class="inline-block w-2 h-2 bg-white"></span>
          <span class="sm:hidden">생존 교범</span>
          <span class="hidden sm:inline">생존 교범 · 재난 대비 가이드</span>
        </a>
        <span aria-hidden="true" class="text-neutral-600 font-normal">/</span>
        <div class="flex items-center gap-1 text-neutral-400 text-[11px] truncate min-w-0">
          <span class="text-neutral-400 shrink-0">${escapeHtml(options.categoryLabel)}</span>
          <span aria-hidden="true">&gt;</span>
          <span class="text-white font-semibold truncate">${escapeHtml(options.shortTitle)}</span>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <a href="/" class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 border border-neutral-800 bg-[#1a1a1a] hover:bg-neutral-800 text-neutral-300 hover:text-white font-mono text-xs">
          ← 목록으로
        </a>
        ${renderSearchTriggerButton()}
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
    ${themeScript}
    ${pwaScript}
    ${searchScript}
    ${options.pageScript || ''}
  </script>
</body>
</html>`;
}

/**
 * 1. About Us (운영 목적 및 E-E-A-T 검증 체계) 페이지 렌더러
 */
export function renderAboutPage(): string {
  return renderPolicyShell({
    title: '운영 목적 및 검증 체계 (About Us)',
    description: '재난·정전·단수·통신 두절 상황에 대비하는 과학 기반 공익 생존 가이드. 공인 재난·응급 문헌 기반 작성 원칙, 분기별 정기 검수 및 72시간 정정 반영, CC0 1.0 공공 도메인 배포 안내.',
    canonicalPath: '/about',
    categoryLabel: '운영 안내',
    shortTitle: '프로젝트 소개 및 검증 체계',
    activePage: 'about',
    mainContent: ABOUT_MAIN_CONTENT,
  });
}

/**
 * 2. Privacy Policy (개인정보처리방침 및 광고 쿠키·로컬 저장소 안내) 페이지 렌더러
 */
export function renderPrivacyPage(): string {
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
        stateTag.textContent = curState === 'denied' ? '(현재: 거부)' : '(현재: 허용)';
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
        var statusBox = document.getElementById('purgeStatus');
        var purgeBtn = document.getElementById('purgeBtn');
        if (statusBox) {
          statusBox.classList.remove('hidden');
          statusBox.textContent = preservedConsent === 'denied'
            ? '로컬 스토리지·세션·오프라인 캐시가 삭제되었습니다. (광고·통계 거부 설정은 유지됩니다)'
            : '이 브라우저의 localStorage, sessionStorage 및 오프라인 Cache Storage가 모두 삭제되었습니다.';
        }
        if (purgeBtn) {
          purgeBtn.classList.remove('border-rose-600', 'text-rose-400');
          purgeBtn.classList.add('border-emerald-500', 'text-emerald-400');
          purgeBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">done_all</span><span>로컬 데이터 초기화 완료</span>';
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
            ? '방문 통계(GA4) 및 개인화 광고 수집이 거부(Denied)되었습니다.'
            : '방문 통계(GA4) 및 광고 설정이 허용(Granted)되었습니다.';
        }
      } catch (e) {}
    }
    syncConsentStatusLabel();
  `;

  return renderPolicyShell({
    title: '개인정보처리방침 (Privacy Policy)',
    description: '개인 식별 정보 최소 수집 원칙, Google AdSense DART 쿠키 및 맞춤형 광고 해제 안내, GA4 익명 통계, Firebase 실시간 지표, 국외 이전 및 PWA 로컬 저장소 규정.',
    canonicalPath: '/privacy',
    categoryLabel: '운영 정책',
    shortTitle: '개인정보처리방침',
    activePage: 'privacy',
    mainContent: PRIVACY_MAIN_CONTENT,
    pageScript: purgeScript,
  });
}

/**
 * 3. Terms of Service (이용약관 및 안전 면책고지) 페이지 렌더러
 */
export function renderTermsPage(): string {
  return renderPolicyShell({
    title: '이용약관 및 안전 면책고지 (Terms of Service)',
    description: '재난 대비 공익 교육 및 광고 기반 무료 공개 원칙, 전문의 진료·119 응급의료 대체 불가 면책, 화재·산림 현행 법령 준수 의무, CC0 1.0 라이선스 및 분기별 검수 원칙.',
    canonicalPath: '/terms',
    categoryLabel: '운영 정책',
    shortTitle: '이용약관 및 안전 면책',
    activePage: 'terms',
    mainContent: TERMS_MAIN_CONTENT,
  });
}

/**
 * 4. Contact (문의 및 오류·안전 제보) 페이지 렌더러
 */
export function renderContactPage(): string {
  return renderPolicyShell({
    title: '문의 및 오류 제보 (Contact & Errata)',
    description: '생존 가이드 오류 정정(Errata), 안전 주의사항 보강 제안, 공식 이메일 및 GitHub Issues 문의 채널, 72시간 이내 검토 기준 및 119/112 응급 신고 안내.',
    canonicalPath: '/contact',
    categoryLabel: '문의 및 제보',
    shortTitle: '오류 정정 및 문의',
    activePage: 'contact',
    mainContent: CONTACT_MAIN_CONTENT,
  });
}
