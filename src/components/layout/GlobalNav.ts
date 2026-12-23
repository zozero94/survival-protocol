import { PROTOCOL_CATEGORIES, CATEGORY_SLUG_MAP, type ProtocolCategory } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { renderBrandMarkHtml } from '../icons.ts';
import { renderSearchTriggerButton } from './SearchModal.ts';
import { renderLanguageDropdownHtml } from './LanguageSwitcher.ts';

export type GlobalNavActive = ProtocolCategory | 'HOME' | 'ABOUT' | 'CONTACT' | 'PRIVACY' | 'TERMS' | 'NONE';

/**
 * [Presentational Component]
 * 전 페이지 공통 에디토리얼 글로벌 네비게이션 바 (Stitch Screen 1~5 공통)
 * - 5대 분과 정적 크롤링 가능 <a> 링크 (/category/food..medicine)
 * - 소개(/about), 문의(/contact), 언어 드롭다운, 검색 트리거
 * - 모바일에서는 하단 가로 스크롤 링크 레일로 1탭 이동 보장
 */
export function renderGlobalNav(
  active: GlobalNavActive = 'HOME',
  locale: SupportedLocale = 'ko',
  basePath: string = '/'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const homeHref = escapeHtml(getLocalizedPath('/', locale));
  const aboutHref = escapeHtml(getLocalizedPath('/about', locale));
  const contactHref = escapeHtml(getLocalizedPath('/contact', locale));
  const brandLabel = locale === 'ko' ? '재난에서 살아남기' : ui.brandShort;

  const navLinkClass = (isActive: boolean) =>
    isActive
      ? 'px-2.5 py-1.5 rounded-md text-sm font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 whitespace-nowrap transition-colors'
      : 'px-2.5 py-1.5 rounded-md text-sm font-medium text-neutral-300 hover:text-white hover:bg-white/5 border border-transparent whitespace-nowrap transition-colors';

  const mobileLinkClass = (isActive: boolean) =>
    isActive
      ? 'shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold text-[#111315] bg-amber-400 whitespace-nowrap'
      : 'shrink-0 px-3 py-1.5 rounded-full text-xs font-medium text-neutral-300 bg-[#181b20] border border-[#262b33] hover:text-white whitespace-nowrap';

  const categoryLinksDesktop = PROTOCOL_CATEGORIES.map((cat) => {
    const slug = CATEGORY_SLUG_MAP[cat];
    const href = escapeHtml(getLocalizedPath(`/category/${slug}`, locale));
    const label = escapeHtml(ui[`cat_${cat}` as keyof typeof ui] as string);
    const isActive = active === cat;
    return `<a href="${href}" ${isActive ? 'aria-current="page"' : ''} class="${navLinkClass(isActive)}">${label}</a>`;
  }).join('\n        ');

  const categoryLinksMobile = PROTOCOL_CATEGORIES.map((cat) => {
    const slug = CATEGORY_SLUG_MAP[cat];
    const href = escapeHtml(getLocalizedPath(`/category/${slug}`, locale));
    const label = escapeHtml(ui[`cat_${cat}` as keyof typeof ui] as string);
    const isActive = active === cat;
    return `<a href="${href}" ${isActive ? 'aria-current="page"' : ''} class="${mobileLinkClass(isActive)}">${label}</a>`;
  }).join('\n        ');

  const aboutLabel = locale === 'ko' ? '소개' : 'About';
  const contactLabel = locale === 'ko' ? '문의' : 'Contact';
  const navAria = locale === 'ko' ? '주요 메뉴' : 'Primary Navigation';

  return `
<header class="no-print sticky top-0 z-40 bg-[#111315]/95 backdrop-blur-md border-b border-[#262b33]">
  <div class="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
    <a href="${homeHref}" class="flex items-center gap-2 text-[#f3f4f6] hover:text-amber-300 transition-colors shrink-0">
      ${renderBrandMarkHtml('w-6 h-6')}
      <span class="font-bold text-[15px] tracking-tight whitespace-nowrap">${escapeHtml(brandLabel)}</span>
    </a>

    <nav aria-label="${escapeHtml(navAria)}" class="hidden lg:flex items-center gap-1 min-w-0">
      ${categoryLinksDesktop}
      <span aria-hidden="true" class="mx-1 h-4 w-px bg-[#262b33]"></span>
      <a href="${aboutHref}" ${active === 'ABOUT' ? 'aria-current="page"' : ''} class="${navLinkClass(active === 'ABOUT')}">${escapeHtml(aboutLabel)}</a>
      <a href="${contactHref}" ${active === 'CONTACT' ? 'aria-current="page"' : ''} class="${navLinkClass(active === 'CONTACT')}">${escapeHtml(contactLabel)}</a>
    </nav>

    <div class="flex items-center gap-2 shrink-0">
      ${renderLanguageDropdownHtml(basePath, locale)}
      ${renderSearchTriggerButton(locale)}
    </div>
  </div>

  <!-- 모바일·태블릿용 정적 카테고리 링크 레일 -->
  <nav aria-label="${escapeHtml(navAria)}" class="lg:hidden border-t border-[#1e2229] bg-[#111315] px-4 py-2 overflow-x-auto no-scrollbar">
    <div class="flex items-center gap-1.5 min-w-max">
      <a href="${homeHref}" ${active === 'HOME' ? 'aria-current="page"' : ''} class="${mobileLinkClass(active === 'HOME')}">${escapeHtml(ui.cat_ALL)}</a>
      ${categoryLinksMobile}
      <a href="${aboutHref}" ${active === 'ABOUT' ? 'aria-current="page"' : ''} class="${mobileLinkClass(active === 'ABOUT')}">${escapeHtml(aboutLabel)}</a>
      <a href="${contactHref}" ${active === 'CONTACT' ? 'aria-current="page"' : ''} class="${mobileLinkClass(active === 'CONTACT')}">${escapeHtml(contactLabel)}</a>
    </div>
  </nav>
</header>
  `.trim();
}
