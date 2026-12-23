import { PROTOCOL_CATEGORIES, CATEGORY_SLUG_MAP } from './types/protocol.types.ts';
import { getCategoryEditorialMeta } from './content/category-meta.ts';
import { renderGlobalNav, renderSearchModal, renderFooter, CATEGORY_CARD_FALLBACK_ICONS } from './components/index.ts';
import { SeoService } from './services/seo.service.ts';
import { SITE_META, PWA_PATHS, EXTERNAL_RUNTIME_ASSETS } from './site.config.ts';
import { escapeHtml } from './utils/sanitize.util.ts';

/**
 * [Custom 404 Page Renderer]
 * Stitch Screen 5 1:1 이식 — 광고 스크립트 0건, noindex, follow
 */
export function renderNotFoundPage(): string {
  const categoryCards = PROTOCOL_CATEGORIES.map((cat) => {
    const meta = getCategoryEditorialMeta(cat, 'ko');
    const href = `/category/${CATEGORY_SLUG_MAP[cat]}`;
    return `
      <a href="${href}" class="rounded-xl bg-[#181b20] border border-[#262b33] hover:border-[#3f4754] p-5 flex flex-col gap-2.5 transition-colors text-left group">
        <div class="w-10 h-10 rounded-lg bg-[#13161a] border border-[#262b33] flex items-center justify-center">
          ${CATEGORY_CARD_FALLBACK_ICONS[cat]}
        </div>
        <div class="text-sm font-bold text-[#f3f4f6] group-hover:text-amber-300 transition-colors">${escapeHtml(meta.label)}</div>
        <p class="text-xs text-[#9ca3af] leading-snug">${escapeHtml(meta.shortDesc)}</p>
      </a>
    `.trim();
  }).join('\n      ');

  return `<!DOCTYPE html>
<html class="dark" lang="ko">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport">
  <title>페이지를 찾을 수 없습니다 | ${escapeHtml(SITE_META.name)}</title>
  <meta name="theme-color" content="${escapeHtml(SITE_META.themeColor)}">
  ${SeoService.renderRobotsMetaTag('ko', true)}
  <link rel="icon" type="image/svg+xml" href="${PWA_PATHS.icon}">
  <link rel="stylesheet" href="${PWA_PATHS.tailwindCss}">
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect">
  <link href="${EXTERNAL_RUNTIME_ASSETS.googleFontsCss}" rel="stylesheet">
</head>
<body class="bg-[#111315] text-[#d1d5db] min-h-screen overflow-x-clip flex flex-col justify-between">
  ${renderGlobalNav('NONE', 'ko', '/')}
  ${renderSearchModal('ko')}

  <main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-6 py-14 sm:py-20 flex-1 space-y-12">
    <section class="max-w-2xl mx-auto rounded-2xl bg-[#181b20] border border-[#262b33] px-6 sm:px-10 py-10 sm:py-12 text-center space-y-5">
      <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-300 border border-amber-500/25">
        페이지를 찾을 수 없습니다 · 404
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-[#f3f4f6] tracking-tight leading-snug">
        찾으시는 페이지가 없거나 주소가 변경되었습니다
      </h1>
      <p class="text-sm sm:text-[15px] text-[#9ca3af] leading-[1.8]">
        입력하신 주소가 잘못되었거나 문서가 다른 경로로 이동했을 수 있습니다. 아래 검색 버튼으로 필요한 가이드를 찾거나 주요 분과 목록으로 이동해 주세요.
      </p>
      <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <a href="/" class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#111315] font-semibold text-sm transition-colors">
          홈으로 돌아가기
        </a>
        <button type="button" data-action="open-search" class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#13161a] hover:bg-[#1f232a] text-[#f3f4f6] border border-[#262b33] hover:border-[#3f4754] font-medium text-sm transition-colors cursor-pointer">
          가이드 검색하기
        </button>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base sm:text-lg font-bold text-[#f3f4f6]">분과별 가이드 바로가기</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        ${categoryCards}
      </div>
    </section>
  </main>

  ${renderFooter('404', 'ko', '/')}

  <script defer src="/assets/fuse.basic.min.js"></script>
  <script defer src="/assets/search-index.js"></script>
  <script defer src="/assets/ui-strings.js"></script>
  <script defer src="/assets/policy-runtime.js"></script>
</body>
</html>`;
}
