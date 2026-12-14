import { isProtocolCategory } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { renderSearchTriggerButton } from './SearchModal.ts';
import { renderLanguageDropdownHtml } from './LanguageSwitcher.ts';
import { renderBrandMarkHtml } from '../icons.ts';

/**
 * [Presentational Component]
 * 상단 글로벌 헤더 컴포넌트 (Stitch Minimalist Technical Nav)
 * 7개국어 하위 경로 네비게이션 및 검색 트리거 탑재
 */
export function renderHeader(
  categoryName: string,
  protocolTitle: string,
  currentLocale: SupportedLocale = 'ko',
  basePath: string = '/'
): string {
  const ui = UI_STRINGS[currentLocale] || UI_STRINGS.ko;
  const safeCat = isProtocolCategory(categoryName) ? categoryName : 'FOOD';
  const catI18nKey = `cat_${safeCat}` as keyof (typeof UI_STRINGS)['ko'];
  const localizedCat = ui[catI18nKey] || safeCat;
  const homeHref = escapeHtml(getLocalizedPath('/', currentLocale));
  return `
<header class="sticky top-0 z-40 bg-[#131313]/95 backdrop-blur border-b border-[#2d2d2d] transition-colors">
  <div class="max-w-4xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 font-mono text-xs">
    <div class="flex items-center space-x-2 min-w-0">
      <a href="${homeHref}" class="font-bold text-white tracking-widest hover:text-white/80 transition-colors flex items-center gap-1.5 shrink-0">
        ${renderBrandMarkHtml('w-4 h-4')}
        <span data-i18n="brandShort">${escapeHtml(ui.brandShort)}</span>
      </a>
      <span aria-hidden="true" class="text-[#555] font-normal">/</span>
      <div class="flex items-center gap-1 text-[#888] text-[11px] truncate">
        <span id="proto-header-category" data-i18n="cat_${safeCat}" data-proto="category">${escapeHtml(localizedCat)}</span>
        <span aria-hidden="true">&gt;</span>
        <span id="proto-header-title" data-proto="title" class="text-neutral-300 font-semibold truncate max-w-[180px] sm:max-w-md">${escapeHtml(protocolTitle)}</span>
      </div>
    </div>
    <div class="flex items-center gap-1.5 shrink-0">
      ${renderLanguageDropdownHtml(basePath, currentLocale)}
      ${renderSearchTriggerButton(currentLocale)}
    </div>
  </div>
</header>
  `.trim();
}
