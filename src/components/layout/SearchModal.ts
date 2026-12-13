import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { FEED_CATEGORY_KEYS } from '../../types/protocol.types.ts';

/**
 * [Presentational Component]
 * Stitch 다크 택티컬 인메모리 검색 모달 대화창 (Search Modal Dialog)
 * Cmd+K / Ctrl+K / '/' 단축키, 카테고리 지정 검색 필터 레일, 방향키/Tab 탐색, 초성 검색, 100% 오프라인 지원
 */
export function renderSearchModal(locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;

  const categoryFilterButtons = FEED_CATEGORY_KEYS.map((key, idx) => {
    const defaultLabel = (ui as unknown as Record<string, string>)[`cat_${key}`] || `[${key}]`;
    const isActive = idx === 0;
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${isActive ? 'true' : 'false'}"
        aria-controls="search-modal-results"
        data-action="search-category"
        data-search-category="${key}"
        class="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider shrink-0 border transition-colors cursor-pointer ${
          isActive
            ? 'bg-white text-black font-bold border-white'
            : 'bg-[#171717] text-neutral-400 hover:text-white border-neutral-800 hover:border-neutral-600'
        }">
        <span data-i18n="cat_${key}">${defaultLabel}</span>
        <span data-search-cat-count="${key}" class="text-[10px] ${isActive ? 'text-neutral-700 font-bold' : 'text-neutral-400'}"></span>
      </button>
    `.trim();
  }).join('\n      ');

  return `
<!-- SEARCH MODAL (Stitch Dark Tactical Instant Search) -->
<div id="search-modal" class="fixed inset-0 z-[60] flex items-start justify-center pt-10 sm:pt-20 px-3 sm:px-4 bg-black/85 backdrop-blur-md hidden transition-all" role="dialog" aria-modal="true" aria-label="Search Protocols">
  <style>
    #search-modal-input::-webkit-search-cancel-button,
    #search-modal-input::-webkit-search-decoration {
      -webkit-appearance: none;
      appearance: none;
      display: none;
    }
    #search-modal-results {
      overscroll-behavior: contain;
    }
    #search-category-filter::-webkit-scrollbar {
      display: none;
    }
  </style>
  <div class="bg-[#0e0e0e] border border-neutral-700/80 w-full max-w-2xl shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col max-h-[82vh] overflow-hidden text-neutral-200 font-mono">
    
    <!-- 모달 상단 검색창 바 -->
    <div class="flex items-center gap-2 px-3.5 py-3 border-b border-neutral-800 bg-[#141414]">
      <span aria-hidden="true" class="text-neutral-400 text-sm">🔍</span>
      <input
        id="search-modal-input"
        type="search"
        role="combobox"
        aria-expanded="false"
        aria-autocomplete="list"
        aria-controls="search-results-list"
        aria-label="${locale === 'ko' ? '생존 교범 검색' : 'Search Protocols'}"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        data-i18n-placeholder="searchPlaceholder"
        placeholder="${ui.searchPlaceholder}"
        class="flex-1 bg-transparent border-none text-white text-base sm:text-sm placeholder-neutral-500 focus:outline-none tracking-wide"
      />
      <div class="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          id="search-clear-btn"
          aria-label="${locale === 'ko' ? '검색어 지우기' : 'Clear search'}"
          class="hidden min-h-[44px] sm:min-h-0 px-2 py-0.5 text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
          title="Clear">
          ✕
        </button>
        <button
          type="button"
          data-action="close-search"
          class="min-h-[44px] sm:min-h-0 px-2.5 py-0.5 text-xs text-neutral-400 hover:text-white border border-neutral-800 bg-neutral-900 transition-colors sm:hidden cursor-pointer"
          aria-label="Close"
          title="Close">
          [ESC]
        </button>
        <kbd class="hidden sm:inline-block px-1.5 py-0.5 text-[10px] text-neutral-400 bg-neutral-900 border border-neutral-800 uppercase font-mono">
          ESC
        </kbd>
      </div>
    </div>

    <!-- 카테고리 지정 검색 필터 칩 레일 -->
    <div id="search-category-filter" class="flex items-center gap-1.5 px-3.5 py-2 bg-[#101010] border-b border-neutral-800 overflow-x-auto" style="scrollbar-width:none;" role="tablist" aria-label="Category Filter">
      ${categoryFilterButtons}
    </div>

    <!-- 상태 및 인디케이터 바 -->
    <div class="flex items-center justify-between gap-2 px-3.5 py-1.5 bg-[#0a0a0a] border-b border-neutral-800/80 text-[10px] text-neutral-400">
      <div class="flex items-center gap-2 min-w-0">
        <span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none shrink-0"></span>
        <span data-i18n="searchBadge" class="uppercase tracking-wider font-bold text-neutral-300 truncate">
          ${ui.searchBadge}
        </span>
        <span id="search-active-cat-badge" class="hidden px-1.5 py-0.5 bg-[#1c1a12] border border-[#4a3b1a] text-[#fde68a] font-bold uppercase shrink-0"></span>
      </div>
      <div id="search-counter-badge" class="hidden text-neutral-400 shrink-0">
        <span id="search-count-num" class="text-amber-400 font-bold">0</span> <span data-i18n="searchResultsCount">${ui.searchResultsCount}</span>
      </div>
    </div>

    <!-- 검색 결과 목록 스크롤 영역 -->
    <div id="search-modal-results" role="tabpanel" class="flex-1 overflow-y-auto divide-y divide-neutral-900/80 p-2 space-y-1 scrollbar-thin">
      <!-- 초기 안내 상태 -->
      <div id="search-modal-prompt" class="p-8 text-center text-neutral-400 text-xs">
        <p data-i18n="searchModalSubtitle" class="font-bold text-neutral-300 mb-1">${ui.searchModalSubtitle}</p>
        <p data-i18n="searchPrompt" class="text-[11px] text-neutral-400 leading-relaxed">
          ${ui.searchPrompt}
        </p>
      </div>

      <!-- 일치 결과 없음 상태 -->
      <div id="search-modal-empty" class="hidden p-8 text-center text-neutral-400 text-xs">
        <p data-i18n="searchEmptyBadge" class="text-red-400 font-bold mb-1">${ui.searchEmptyBadge}</p>
        <p data-i18n="searchNoResults" class="text-neutral-300 text-[11px]">
          ${ui.searchNoResults}
        </p>
      </div>

      <!-- 동적 검색 결과 카드 컨테이너 -->
      <div id="search-results-list" role="listbox" aria-label="${locale === 'ko' ? '검색 결과' : 'Search Results'}" class="flex flex-col gap-1.5"></div>
    </div>

    <!-- 하단 퀵 내비게이션 안내 바 -->
    <div class="px-3.5 py-2 bg-[#121212] border-t border-neutral-800 flex items-center justify-between text-[10px] text-neutral-400">
      <span data-i18n="searchShortcutHint">
        ${ui.searchShortcutHint}
      </span>
      <span data-i18n="brandShort" class="text-neutral-400 hidden sm:inline">
        ${ui.brandShort}
      </span>
    </div>

  </div>
</div>
  `.trim();
}

/**
 * 상단 헤더에 배치할 검색 트리거 버튼 마크업 생성
 */
export function renderSearchTriggerButton(locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  return `
<button
  type="button"
  data-action="open-search"
  aria-label="${locale === 'ko' ? '생존 교범 검색' : 'Search Protocols'}"
  class="flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-2.5 py-1 text-xs font-mono text-neutral-300 hover:text-white bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-600 transition-colors shrink-0 cursor-pointer"
  title="Search (Cmd+K / /)">
  <span aria-hidden="true" class="text-neutral-400 text-[11px]">🔍</span>
  <span data-i18n="searchBtn" class="hidden sm:inline">${ui.searchBtn}</span>
  <kbd class="hidden md:inline-block px-1 py-0.2 text-[9px] text-neutral-400 bg-neutral-950 border border-neutral-800">
    ⌘K
  </kbd>
</button>
  `.trim();
}
