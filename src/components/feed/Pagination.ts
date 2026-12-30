import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { STATIC_FEED_PAGE_SIZE } from '../../types/protocol.types.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

export function buildStaticArchivePagePath(baseArchivePath: string, pageNum: number): string {
  const cleanBase = baseArchivePath === '/' ? '' : baseArchivePath.replace(/\/+$/, '');
  if (pageNum <= 1) return cleanBase || '/';
  return `${cleanBase}/page/${pageNum}`;
}

/**
 * [Presentational Component]
 * 정적 분할 페이지네이션 바 (Stitch Screen 1 & Screen 3)
 * ?page= 쿼리 대신 실제 정적 URL(/, /page/2, /category/food, /category/food/page/2)만 링크한다.
 */
export function renderPagination(
  currentPage: number,
  totalPages: number,
  totalItems: number = 0,
  locale: SupportedLocale = 'ko',
  baseArchivePath: string = '/',
  pageSize: number = STATIC_FEED_PAGE_SIZE
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const safeTotalPages = Math.max(1, totalPages);
  if (safeTotalPages <= 1 && totalItems <= pageSize) {
    return totalItems > 0
      ? `<div class="pt-6 text-right text-xs text-[#9ca3af]">${escapeHtml(ui.catalogCountPrefix)} ${totalItems}${escapeHtml(ui.catalogCountSuffix)}</div>`
      : '';
  }

  const prevDisabled = currentPage <= 1;
  const nextDisabled = currentPage >= safeTotalPages;
  const prevLabel = locale === 'ko' ? '이전' : 'Prev';
  const nextLabel = locale === 'ko' ? '다음' : 'Next';

  const prevControl = prevDisabled
    ? `<span aria-disabled="true" class="inline-flex items-center px-3 py-1.5 rounded-lg text-xs text-[#6b7280] bg-[#13161a] border border-[#1f242c] cursor-not-allowed">${escapeHtml(prevLabel)}</span>`
    : `<a rel="prev" data-page-target="${currentPage - 1}" href="${escapeHtml(getLocalizedPath(buildStaticArchivePagePath(baseArchivePath, currentPage - 1), locale))}" class="inline-flex items-center px-3 py-1.5 rounded-lg text-xs text-[#d1d5db] bg-[#181b20] border border-[#262b33] hover:border-[#3f4754] hover:text-white transition-colors">${escapeHtml(prevLabel)}</a>`;

  const nextControl = nextDisabled
    ? `<span aria-disabled="true" class="inline-flex items-center px-3 py-1.5 rounded-lg text-xs text-[#6b7280] bg-[#13161a] border border-[#1f242c] cursor-not-allowed">${escapeHtml(nextLabel)}</span>`
    : `<a rel="next" data-page-target="${currentPage + 1}" href="${escapeHtml(getLocalizedPath(buildStaticArchivePagePath(baseArchivePath, currentPage + 1), locale))}" class="inline-flex items-center px-3 py-1.5 rounded-lg text-xs text-[#d1d5db] bg-[#181b20] border border-[#262b33] hover:border-[#3f4754] hover:text-white transition-colors">${escapeHtml(nextLabel)}</a>`;

  const pageLinks: string[] = [];
  for (let i = 1; i <= safeTotalPages; i++) {
    const isCurrent = i === currentPage;
    const href = escapeHtml(getLocalizedPath(buildStaticArchivePagePath(baseArchivePath, i), locale));
    pageLinks.push(
      `<a data-page-target="${i}" href="${href}" ${isCurrent ? 'aria-current="page"' : ''} class="inline-flex items-center justify-center min-w-[34px] px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
        isCurrent
          ? 'bg-amber-400 text-[#111315] font-bold border border-amber-400'
          : 'bg-[#181b20] text-[#d1d5db] hover:text-white border border-[#262b33] hover:border-[#3f4754]'
      }">${i}</a>`
    );
  }

  const startIdx = totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endIdx = Math.min(currentPage * pageSize, totalItems);

  return `
<nav id="pagination-nav" aria-label="${locale === 'ko' ? '페이지 이동' : 'Pagination'}" class="no-print pt-8 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#262b33] text-xs mt-8">
  <div data-pagination-links="true" class="flex flex-wrap items-center justify-center gap-1.5">
    ${prevControl}
    ${pageLinks.join('\n    ')}
    ${nextControl}
  </div>
  <div data-pagination-range="true" class="text-[#9ca3af] tabular-nums">
    <span data-pagination-range-span class="text-[#f3f4f6] font-medium">${startIdx} - ${endIdx}</span> ${escapeHtml(ui.paginationTotalPrefix)} <span data-pagination-total-span class="text-[#f3f4f6] font-medium">${totalItems}</span>${escapeHtml(ui.paginationTotalSuffix)}
  </div>
</nav>
  `.trim();
}
