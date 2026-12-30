import { FEED_SORT_OPTIONS } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

/**
 * [Presentational Component]
 * 정적 아카이브 피드용 5종 정렬 컨트롤 (Stitch Korean Safety Editorial System)
 * - 검색엔진 ?sort= 크롤링 유발을 막기 위해 모든 옵션은 <button type="button">으로만 구성한다.
 * - Popover API + Invoker Commands + focusgroup + CSS Anchor Positioning을 사용하고
 *   구형 브라우저는 feed.state.ts 및 tailwind.input.css 폴백으로 점진적 향상한다.
 */
export function renderSortControl(locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const groupLabel = ui.sortPrefix.replace(/[:：\s]+$/, '') || '정렬';

  const optionsHtml = FEED_SORT_OPTIONS.map((opt) => {
    const label = ui[opt.i18nKey] || opt.id;
    const isSelected = opt.id === 'latest';
    return `<button type="button" role="menuitemradio" aria-checked="${isSelected ? 'true' : 'false'}" data-action="select-sort" data-sort-value="${opt.id}" class="flex items-center gap-2 w-full text-left px-2.5 py-2 min-h-[40px] sm:min-h-[34px] rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
      isSelected
        ? 'bg-amber-500/15 text-amber-300 font-semibold'
        : 'text-[#d1d5db] hover:bg-white/5 hover:text-white'
    }"><span data-i18n="${opt.i18nKey}">${escapeHtml(label)}</span></button>`;
  }).join('\n        ');

  return `
<div id="sort-control-wrapper" class="no-print relative inline-flex items-center shrink-0">
  <button type="button"
    id="sort-toggle-btn"
    data-action="toggle-sort"
    data-sort="latest"
    aria-haspopup="menu"
    aria-expanded="false"
    aria-controls="sort-dropdown-menu"
    commandfor="sort-dropdown-menu"
    command="toggle-popover"
    class="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg border border-[#262b33] bg-[#181b20] hover:border-[#3f4754] text-xs font-medium text-[#d1d5db] hover:text-white transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70">
    <svg class="w-3.5 h-3.5 text-[#9ca3af] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M6 12h12m-9 6h6"/></svg>
    <span data-i18n="sortPrefix" class="text-[#9ca3af]">${escapeHtml(ui.sortPrefix)}</span>
    <span id="sort-toggle-label" data-i18n="sort_latest" class="text-[#f3f4f6] font-semibold">${escapeHtml(ui.sort_latest)}</span>
    <span id="sort-toggle-arrow" aria-hidden="true" class="text-[10px] text-[#9ca3af] transition-transform">▾</span>
  </button>
  <div id="sort-dropdown-menu" popover="auto" class="sort-menu-popover">
    <div focusgroup="menu nomemory" aria-labelledby="sort-toggle-btn" class="flex flex-col gap-0.5">
      <div role="group" aria-label="${escapeHtml(groupLabel)}" class="flex flex-col gap-0.5">
        ${optionsHtml}
      </div>
    </div>
  </div>
  <span id="sort-live-status" class="sr-only" aria-live="polite"></span>
</div>
  `.trim();
}
