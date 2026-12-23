import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

/**
 * [Presentational Component]
 * 상세 페이지 본문 하단 인플로우(In-flow) 네비게이션 및 추천 바 (Stitch Screen 2 수정본 1:1 이식)
 * - position: fixed 제거: 도면·본문 가림 및 애드센스 하단 앵커 광고 충돌 원천 차단
 * - 모바일 최소 44px 터치 타겟 및 aria-pressed/tabular-nums 계약 유지
 */
export function renderStickyActionBar(
  nextProtocolTitle?: string,
  nextProtocolHref: string = '/',
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const homeHref = escapeHtml(getLocalizedPath('/', locale));
  const nextBtn = nextProtocolTitle
    ? `<a id="ui-next-link" data-action="navigate-next" data-proto-action="next-protocol" class="min-h-[44px] py-2.5 px-4 rounded-lg bg-[#13161a] text-[#f3f4f6] font-semibold border border-[#262b33] hover:border-amber-500/40 hover:text-amber-300 transition-colors flex items-center justify-center sm:justify-end gap-1.5 text-xs sm:text-sm min-w-0 sm:max-w-xs md:max-w-sm" href="${escapeHtml(nextProtocolHref)}">
        <span id="ui-next-text" data-proto="nextProtocolTitle" class="truncate">${escapeHtml(nextProtocolTitle)}</span>
        <span class="shrink-0" aria-hidden="true">→</span>
       </a>`
    : '';

  return `
<aside id="article-action-bar" class="no-print rounded-xl border border-[#262b33] bg-[#181b20] p-4 sm:p-5 mb-6" aria-label="${locale === 'ko' ? '문서 하단 이동 및 평가' : 'Article Navigation Bar'}">
  <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs sm:text-sm">
    <a data-action="navigate-index" class="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#13161a] text-[#d1d5db] border border-[#262b33] hover:text-white hover:border-[#3f4754] transition-colors flex items-center justify-center sm:justify-start gap-1.5 shrink-0 font-medium" href="${homeHref}">
      <span aria-hidden="true">←</span> <span id="ui-all-protocols" data-i18n="allProtocols">${escapeHtml(ui.allProtocols)}</span>
    </a>
    <button id="btn-like-protocol" type="button" data-action="toggle-like" aria-pressed="false" class="min-h-[44px] px-5 py-2.5 rounded-full bg-amber-400 text-[#111315] hover:bg-amber-300 transition-colors flex items-center justify-center gap-2 shrink-0 text-xs sm:text-sm font-bold select-none cursor-pointer">
      <svg id="icon-like" aria-hidden="true" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2"/></svg>
      <span id="ui-like-text" data-i18n="confirmSurvival">${escapeHtml(ui.confirmSurvival)}</span>
      <span id="proto-likes-count" class="bg-[#111315]/15 px-2 py-0.5 rounded-full text-xs text-[#111315] font-bold tabular-nums min-w-[22px] text-center inline-block">0</span>
    </button>
    ${nextBtn}
  </div>
</aside>
  `.trim();
}
