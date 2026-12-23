import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { FEED_CATEGORY_KEYS } from '../../types/protocol.types.ts';

/**
 * [Presentational Component]
 * 에디토리얼 오프라인 인메모리 검색 모달 (Search Modal Dialog)
 */
export function renderSearchModal(locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;

  const categoryFilterButtons = FEED_CATEGORY_KEYS.map((key, idx) => {
    const defaultLabel = (ui as unknown as Record<string, string>)[`cat_${key}`] || key;
    const isActive = idx === 0;
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${isActive ? 'true' : 'false'}"
        aria-controls="search-modal-results"
        data-action="search-category"
        data-search-category="${key}"
        class="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full text-xs shrink-0 border transition-colors cursor-pointer ${
          isActive
            ? 'bg-amber-400 text-[#111315] font-semibold border-amber-400'
            : 'bg-[#13161a] text-neutral-300 hover:text-white border-[#262b33] hover:border-[#3f4754]'
        }">
        <span data-i18n="cat_${key}">${defaultLabel}</span>
        <span data-search-cat-count="${key}" class="text-[11px] ${isActive ? 'text-[#111315]/80 font-semibold' : 'text-[#9ca3af]'}"></span>
      </button>
    `.trim();
  }).join('\n      ');

  return `
<div id="search-modal" class="fixed inset-0 z-[60] flex items-start justify-center pt-10 sm:pt-20 px-3 sm:px-4 bg-black/75 backdrop-blur-sm hidden transition-all" role="dialog" aria-modal="true" aria-label="${locale === 'ko' ? '가이드 검색' : 'Search Guides'}">
  <style>
    #search-modal-input::-webkit-search-cancel-button,
    #search-modal-input::-webkit-search-decoration {
      -webkit-appearance: none;
      appearance: none;
      display: none;
    }
    #search-modal-results { overscroll-behavior: contain; }
    #search-category-filter::-webkit-scrollbar { display: none; }
  </style>
  <div class="bg-[#181b20] border border-[#262b33] rounded-xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[82vh] overflow-hidden text-[#d1d5db]">
    <div class="flex items-center gap-2.5 px-4 py-3.5 border-b border-[#262b33] bg-[#13161a]">
      <svg aria-hidden="true" class="w-4 h-4 text-[#9ca3af] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input
        id="search-modal-input"
        type="search"
        role="combobox"
        aria-expanded="false"
        aria-autocomplete="list"
        aria-controls="search-results-list"
        aria-label="${locale === 'ko' ? '재난 안전 가이드 검색' : 'Search Guides'}"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        data-i18n-placeholder="searchPlaceholder"
        placeholder="${ui.searchPlaceholder}"
        class="flex-1 bg-transparent border-none text-[#f3f4f6] text-base sm:text-sm placeholder-[#6b7280] focus:outline-none"
      />
      <div class="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          id="search-clear-btn"
          aria-label="${locale === 'ko' ? '검색어 지우기' : 'Clear search'}"
          class="hidden px-2 py-1 rounded text-xs text-[#9ca3af] hover:text-white transition-colors cursor-pointer"
          title="Clear">✕</button>
        <button
          type="button"
          data-action="close-search"
          class="px-2.5 py-1 rounded-md text-xs text-[#9ca3af] hover:text-white border border-[#262b33] bg-[#181b20] transition-colors sm:hidden cursor-pointer"
          aria-label="Close">${locale === 'ko' ? '닫기' : 'Close'}</button>
        <kbd class="hidden sm:inline-block px-1.5 py-0.5 rounded text-[11px] text-[#9ca3af] bg-[#181b20] border border-[#262b33]">ESC</kbd>
      </div>
    </div>

    <div id="search-category-filter" class="flex items-center gap-1.5 px-4 py-2.5 bg-[#111315] border-b border-[#262b33] overflow-x-auto no-scrollbar" role="tablist" aria-label="Category Filter">
      ${categoryFilterButtons}
    </div>

    <div class="flex items-center justify-between gap-2 px-4 py-2 bg-[#13161a] border-b border-[#1f242c] text-xs text-[#9ca3af]">
      <div class="flex items-center gap-2 min-w-0">
        <span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
        <span data-i18n="searchBadge" class="font-medium text-neutral-300 truncate">${ui.searchBadge}</span>
        <span id="search-active-cat-badge" class="hidden px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-medium shrink-0"></span>
      </div>
      <div id="search-counter-badge" class="hidden text-[#9ca3af] shrink-0">
        <span id="search-count-num" class="text-amber-300 font-semibold">0</span><span data-i18n="searchResultsCount">${ui.searchResultsCount}</span>
      </div>
    </div>

    <div id="search-modal-results" role="tabpanel" class="flex-1 overflow-y-auto p-3 space-y-1.5">
      <div id="search-modal-prompt" class="p-8 text-center text-[#9ca3af] text-sm">
        <p data-i18n="searchModalSubtitle" class="font-semibold text-[#f3f4f6] mb-1.5">${ui.searchModalSubtitle}</p>
        <p data-i18n="searchPrompt" class="text-xs text-[#9ca3af] leading-relaxed">${ui.searchPrompt}</p>
      </div>
      <div id="search-modal-empty" class="hidden p-8 text-center text-[#9ca3af] text-sm">
        <p data-i18n="searchEmptyBadge" class="text-red-300 font-semibold mb-1.5">${ui.searchEmptyBadge}</p>
        <p data-i18n="searchNoResults" class="text-xs text-[#9ca3af]">${ui.searchNoResults}</p>
      </div>
      <div id="search-results-list" role="listbox" aria-label="${locale === 'ko' ? '검색 결과' : 'Search Results'}" class="flex flex-col gap-1.5"></div>
    </div>

    <div class="px-4 py-2.5 bg-[#13161a] border-t border-[#262b33] flex items-center justify-between text-xs text-[#9ca3af]">
      <span data-i18n="searchShortcutHint">${ui.searchShortcutHint}</span>
      <span data-i18n="brandShort" class="hidden sm:inline font-medium text-neutral-400">${ui.brandShort}</span>
    </div>
  </div>
</div>
  `.trim();
}

/**
 * 상단 헤더에 배치할 에디토리얼 검색 트리거 버튼
 */
export function renderSearchTriggerButton(locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  return `
<button
  type="button"
  data-action="open-search"
  aria-label="${locale === 'ko' ? '가이드 검색' : 'Search Guides'}"
  class="h-9 flex items-center gap-1.5 px-3 rounded-md text-xs font-medium text-neutral-200 hover:text-white bg-[#181b20] hover:bg-[#1f232a] border border-[#262b33] hover:border-[#3f4754] transition-colors shrink-0 cursor-pointer"
  title="Search (Cmd+K / /)">
  <svg aria-hidden="true" class="w-3.5 h-3.5 text-[#9ca3af] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  <span data-i18n="searchBtn" class="hidden sm:inline">${ui.searchBtn}</span>
  <kbd class="hidden md:inline-block px-1.5 py-0.5 rounded text-[10px] text-[#9ca3af] bg-[#111315] border border-[#262b33]">⌘K</kbd>
</button>
  `.trim();
}
