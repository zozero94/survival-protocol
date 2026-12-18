import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

/**
 * [Presentational Component]
 * 5개 단위 페이징(Pagination) 네비게이션 컴포넌트 (Stitch 디자인 1:1 완벽 이식 + 7개국어 data-i18n 바인딩)
 * [←] [01] [02] [→] 버튼 매트릭스 + "기록 1 - 5 / 총 N건" 메타데이터 레이블
 */
export function renderPagination(
  currentPage: number,
  totalPages: number,
  totalItems: number = 7,
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const homePath = escapeHtml(getLocalizedPath('/', locale));
  const prevDisabled = currentPage <= 1;
  const nextDisabled = currentPage >= totalPages;

  const pageButtons: string[] = [];
  const safeTotalPages = Math.max(1, totalPages);
  for (let i = 1; i <= safeTotalPages; i++) {
    const isCurrent = i === currentPage;
    const padNum = String(i).padStart(2, '0');
    pageButtons.push(`
      <a href="${i === 1 ? homePath : `${homePath}?page=${i}`}"
        data-action="goto-page"
        data-page-target="${i}"
        ${isCurrent ? 'aria-current="page"' : ''}
        class="inline-flex items-center justify-center min-h-[44px] sm:min-h-0 px-3 py-1.5 font-mono text-xs transition-none ${
          isCurrent
            ? 'bg-white text-black font-bold border border-white'
            : 'bg-[#1c1b1b] text-neutral-400 hover:text-white border border-neutral-800'
        }">
        ${padNum}
      </a>
    `);
  }

  const startIdx = totalItems > 0 ? (currentPage - 1) * 5 + 1 : 0;
  const endIdx = Math.min(currentPage * 5, totalItems);

  return `
<nav id="pagination-nav" aria-label="${locale === 'ko' ? '페이지 탐색' : 'Pagination'}" class="no-print pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-800 font-mono text-xs">
  <div class="flex flex-wrap items-center justify-center sm:justify-start gap-1 max-w-full" id="pagination-buttons-bar">
    <!-- 이전 버튼 -->
    <button type="button"
      id="pagination-prev-btn"
      data-action="goto-page"
      data-pagination="prev"
      data-page-target="${currentPage - 1}"
      aria-label="${locale === 'ko' ? '이전 페이지' : 'Previous page'}"
      ${prevDisabled ? 'disabled' : ''}
      class="min-h-[44px] sm:min-h-0 px-3 py-1.5 font-mono text-xs transition-none ${
        prevDisabled
          ? 'bg-black text-neutral-600 border border-neutral-900 cursor-not-allowed'
          : 'bg-[#1c1b1b] text-neutral-400 hover:text-white border border-neutral-800'
      }">
      <span aria-hidden="true">[←]</span>
    </button>

    <!-- 페이지 번호 링크 목록 -->
    <div id="pagination-pages-container" class="flex flex-wrap items-center justify-center sm:justify-start gap-1 max-w-full">
      ${pageButtons.join('')}
    </div>

    <!-- 다음 버튼 -->
    <button type="button"
      id="pagination-next-btn"
      data-action="goto-page"
      data-pagination="next"
      data-page-target="${currentPage + 1}"
      aria-label="${locale === 'ko' ? '다음 페이지' : 'Next page'}"
      ${nextDisabled ? 'disabled' : ''}
      class="min-h-[44px] sm:min-h-0 px-3 py-1.5 font-mono text-xs transition-none ${
        nextDisabled
          ? 'bg-black text-neutral-600 border border-neutral-900 cursor-not-allowed'
          : 'bg-[#1c1b1b] text-neutral-400 hover:text-white border border-neutral-800'
      }">
      <span aria-hidden="true">[→]</span>
    </button>
  </div>

  <div id="pagination-summary-label" class="text-neutral-400 font-mono text-xs">
    <span data-i18n="paginationRecordPrefix">${escapeHtml(ui.paginationRecordPrefix)}</span> <span id="pagination-range-label" class="text-neutral-300 font-bold">${startIdx} - ${endIdx}</span> <span data-i18n="paginationTotalPrefix">${escapeHtml(ui.paginationTotalPrefix)}</span> <span id="pagination-total-items-label" class="text-neutral-300 font-bold">${totalItems}</span><span data-i18n="paginationTotalSuffix">${escapeHtml(ui.paginationTotalSuffix)}</span>
  </div>
</nav>
  `.trim();
}
