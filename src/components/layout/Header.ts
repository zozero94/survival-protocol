import {
  isProtocolCategory,
  CATEGORY_SLUG_MAP,
  type ProtocolCategory,
} from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { renderGlobalNav } from './GlobalNav.ts';

/**
 * [Presentational Component]
 * 상세 페이지 상단 글로벌 네비게이션 + 브레드크럼 (Stitch Screen 2)
 */
export function renderHeader(
  categoryName: string,
  protocolTitle: string,
  currentLocale: SupportedLocale = 'ko',
  basePath: string = '/'
): string {
  const ui = UI_STRINGS[currentLocale] || UI_STRINGS.ko;
  const safeCat: ProtocolCategory = isProtocolCategory(categoryName) ? categoryName : 'FOOD';
  const catSlug = CATEGORY_SLUG_MAP[safeCat];
  const catI18nKey = `cat_${safeCat}` as keyof (typeof UI_STRINGS)['ko'];
  const localizedCat = ui[catI18nKey] || safeCat;
  const homeHref = escapeHtml(getLocalizedPath('/', currentLocale));
  const catHref = escapeHtml(getLocalizedPath(`/category/${catSlug}`, currentLocale));
  const homeLabel = currentLocale === 'ko' ? '홈' : 'Home';
  const breadcrumbAria = currentLocale === 'ko' ? '현재 위치' : 'Breadcrumb';

  return `
${renderGlobalNav(safeCat, currentLocale, basePath)}
<nav aria-label="${escapeHtml(breadcrumbAria)}" class="no-print max-w-[820px] mx-auto w-full px-4 sm:px-6 pt-5 pb-1">
  <ol class="flex items-center flex-wrap gap-1.5 text-xs text-[#9ca3af]">
    <li><a href="${homeHref}" class="hover:text-[#f3f4f6] transition-colors">${escapeHtml(homeLabel)}</a></li>
    <li aria-hidden="true" class="text-[#4b5563]">›</li>
    <li><a id="proto-header-category" data-i18n="cat_${safeCat}" data-proto="category" href="${catHref}" class="hover:text-amber-300 transition-colors">${escapeHtml(localizedCat)}</a></li>
    <li aria-hidden="true" class="text-[#4b5563]">›</li>
    <li id="proto-header-title" data-proto="title" aria-current="page" class="text-[#d1d5db] font-medium truncate max-w-[260px] sm:max-w-md">${escapeHtml(protocolTitle)}</li>
  </ol>
</nav>
  `.trim();
}
