import {
  FEED_CATEGORY_KEYS,
  FEED_SORT_OPTIONS,
} from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { renderSearchTriggerButton } from '../layout/SearchModal.ts';
import { renderLanguageDropdownHtml } from '../layout/LanguageSwitcher.ts';
import { CATEGORY_NAV_ICONS, renderBrandMarkHtml } from '../icons.ts';

function renderSortOptionButtons(locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  return FEED_SORT_OPTIONS.map((opt, idx) => {
    const isDefault = idx === 0;
    const defaultLabel = escapeHtml(ui[opt.i18nKey] || '');
    const stateClass = isDefault
      ? 'bg-[#2a2a2a] text-white font-bold border-[#303030]'
      : 'text-neutral-400 hover:bg-[#1f1f1f] hover:text-white border-[#252525]';
    const checkClass = isDefault ? '' : 'invisible';
    const badgeColor = isDefault ? 'text-neutral-300' : 'text-neutral-400';

    return `
        <button type="button" role="option" data-action="select-sort" data-sort-value="${opt.id}" aria-selected="${isDefault ? 'true' : 'false'}" class="flex items-center justify-between gap-3 whitespace-nowrap px-3 py-3 sm:py-2 min-h-[44px] sm:min-h-0 ${stateClass} border-b last:border-b-0 cursor-pointer text-left transition-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a]">
          <span class="flex items-center gap-1.5">
            <span data-sort-check="${opt.id}" aria-hidden="true" class="inline-block w-3 text-[#fde68a] font-bold ${checkClass}">✓</span>
            <span data-i18n="${opt.i18nKey}">${defaultLabel}</span>
          </span>
          <span data-sort-badge="${opt.id}" aria-hidden="true" class="text-[10px] ${badgeColor}">${opt.badge}</span>
        </button>`;
  }).join('');
}

/**
 * [Presentational Component]
 * 메인 피드 인덱스 대문 헤더 (Stitch 디자인 1:1 완벽 이식 + 7개국어 선언적 data-i18n 바인딩)
 * SSOT 기반 5대 핵심 카테고리 필터 칩 + 오프라인 펄스 인디케이터 + 킬러 대문 선언문
 */
export function renderFeedHeader(totalCount: number, locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const homePath = escapeHtml(getLocalizedPath('/', locale));
  const categoryTabs = FEED_CATEGORY_KEYS.map((key, idx) => {
    const defaultLabel = escapeHtml((ui as unknown as Record<string, string>)[`cat_${key}`] || `[${key}]`);
    return `
    <a href="${key === 'ALL' ? homePath : `${homePath}?cat=${key}`}"
      data-action="filter-category"
      data-category="${key}"
      ${idx === 0 ? 'aria-current="true"' : ''}
      class="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-1.5 font-mono text-xs uppercase tracking-wider shrink-0 transition-none ${
        idx === 0
          ? 'bg-white text-black font-bold'
          : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
      }">
      ${CATEGORY_NAV_ICONS[key]}<span data-i18n="cat_${key}">${defaultLabel}</span>
    </a>
  `;
  }).join('');

  return `
<!-- 상단 긴급 고정 헤더 레일 -->
<header class="border-b border-neutral-800 bg-black/90 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-8 py-3">
  <div class="max-w-5xl mx-auto flex items-center justify-between gap-3">
    <div class="flex flex-col gap-0.5 min-w-0">
      <div class="flex items-center gap-2">
        ${renderBrandMarkHtml('w-5 h-5 border border-neutral-700')}
        <span data-i18n="feedHeaderTitle" class="font-mono text-xs sm:text-sm font-black tracking-widest text-white uppercase truncate">${escapeHtml(ui.feedHeaderTitle)}</span>
      </div>
      <div class="flex items-center gap-1.5 font-mono text-[10px] text-neutral-400 truncate">
        <span aria-hidden="true" class="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
        <span data-i18n="feedCacheActive" class="truncate">${escapeHtml(ui.feedCacheActive)}</span>
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      ${renderLanguageDropdownHtml('/', locale)}
      ${renderSearchTriggerButton(locale)}
      <div class="font-mono text-[11px] text-neutral-400 border border-neutral-800 px-2.5 py-1 hidden md:flex items-center gap-1.5 whitespace-nowrap">
        <span data-i18n="catalogCountPrefix">${escapeHtml(ui.catalogCountPrefix)}</span>
        <span><span class="text-white font-bold">${totalCount}</span><span data-i18n="catalogCountSuffix">${escapeHtml(ui.catalogCountSuffix)}</span></span>
      </div>
    </div>
  </div>
</header>

<!-- 메인 선언문 배너 -->
<section class="max-w-5xl mx-auto w-full px-4 sm:px-8 pt-8 pb-4">
  <div class="border-b-2 border-white/20 pb-6">
    <div data-i18n="feedHeroEyebrow" class="font-mono text-[11px] text-neutral-400 tracking-wider mb-2">
      ${escapeHtml(ui.feedHeroEyebrow)}
    </div>
    <h1 data-i18n="feedHeroHeadline" class="text-2xl sm:text-3xl md:text-4xl font-black font-mono tracking-tight text-white uppercase leading-snug">
      ${escapeHtml(ui.feedHeroHeadline)}
    </h1>
    <p data-i18n="feedHeroSubtext" class="text-neutral-400 text-xs sm:text-sm mt-3 max-w-2xl leading-relaxed">
      ${escapeHtml(ui.feedHeroSubtext)}
    </p>
  </div>
</section>

<!-- 카테고리 필터 칩 레일 + 5종 정렬 드롭다운 -->
<section class="no-print max-w-5xl mx-auto w-full px-4 sm:px-8 py-3">
  <div class="flex items-center justify-between gap-3 flex-wrap">
    <div class="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none basis-full sm:basis-0 sm:flex-1 min-w-0" id="category-filter">
      ${categoryTabs}
    </div>
    <div id="sort-control-wrapper" class="relative flex items-center shrink-0 pb-1 ml-auto">
      <button type="button"
        id="sort-toggle-btn"
        data-action="toggle-sort"
        data-sort="latest"
        aria-haspopup="listbox"
        aria-expanded="false"
        aria-controls="sort-dropdown-menu"
        class="flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-0 font-mono text-xs uppercase tracking-wider bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-700 hover:border-neutral-500 cursor-pointer transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a]">
        <span data-i18n="sortPrefix" class="text-neutral-400 text-[10px]">${escapeHtml(ui.sortPrefix)}</span>
        <span id="sort-toggle-label" data-i18n="sort_latest">${escapeHtml(ui.sort_latest)}</span>
        <span id="sort-toggle-arrow" aria-hidden="true" class="text-[10px] text-neutral-400">▼</span>
      </button>
      <div id="sort-dropdown-menu" role="listbox" aria-labelledby="sort-toggle-btn" class="hidden absolute right-0 top-full mt-1 min-w-[13.5rem] w-max max-w-[calc(100vw-2rem)] bg-[#121212] border border-[#404040] shadow-2xl z-30 flex flex-col font-mono text-xs">${renderSortOptionButtons(locale)}
      </div>
    </div>
  </div>
</section>
  `.trim();
}
