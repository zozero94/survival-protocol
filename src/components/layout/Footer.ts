import { PROTOCOL_CATEGORIES, CATEGORY_SLUG_MAP } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { renderLanguageRailHtml } from './LanguageSwitcher.ts';
import { renderBrandMarkHtml } from '../icons.ts';

/**
 * [Presentational Component]
 * 글로벌 에디토리얼 4단 푸터 (Stitch Screen 1~5 공통)
 * - 5대 분과 정적 /category/* 링크 (해시 #cat= 제거)
 * - /sitemap.xml 및 /manifest.webmanifest 노출 링크 제거
 * - 운영 안내 4대 링크 (소개, 개인정보처리방침, 이용약관, 문의)
 */
export type FooterActivePage = 'index' | 'about' | 'privacy' | 'terms' | 'contact' | 'protocol' | 'category' | '404';

export function renderFooter(
  activePage: FooterActivePage = 'index',
  locale: SupportedLocale = 'ko',
  basePath: string = '/'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const isAbout = activePage === 'about';
  const isPrivacy = activePage === 'privacy';
  const isTerms = activePage === 'terms';
  const isContact = activePage === 'contact';
  const homePath = escapeHtml(getLocalizedPath('/', locale));
  const aboutHref = escapeHtml(getLocalizedPath('/about', locale));
  const privacyHref = escapeHtml(getLocalizedPath('/privacy', locale));
  const termsHref = escapeHtml(getLocalizedPath('/terms', locale));
  const contactHref = escapeHtml(getLocalizedPath('/contact', locale));

  const categoryItemsHtml = PROTOCOL_CATEGORIES.map((cat, idx) => {
    const slug = CATEGORY_SLUG_MAP[cat];
    const href = escapeHtml(getLocalizedPath(`/category/${slug}`, locale));
    const key = `footerCat${idx + 1}` as `footerCat${1 | 2 | 3 | 4 | 5}`;
    return `<li><a href="${href}" class="text-[#9ca3af] hover:text-[#f3f4f6] transition-colors inline-flex items-center py-0.5"><span data-i18n="${key}">${escapeHtml(ui[key])}</span></a></li>`;
  }).join('\n        ');

  return `
<footer class="no-print border-t border-[#262b33] bg-[#0e1013] text-[#9ca3af] text-sm w-full mt-auto">
  <div class="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
    <!-- Col 1: 브랜드 소개 -->
    <div class="space-y-3">
      <div class="flex items-center gap-2">
        ${renderBrandMarkHtml('w-5 h-5')}
        <a href="${homePath}" data-i18n="brandLong" class="text-[#f3f4f6] font-bold text-sm hover:text-amber-300 transition-colors">
          ${escapeHtml(ui.brandLong)}
        </a>
      </div>
      <p data-i18n="footerDesc" class="text-xs text-[#9ca3af] leading-relaxed">
        ${escapeHtml(ui.footerDesc)}
      </p>
      <p data-i18n="footerTrait2" class="text-xs text-emerald-400/90 pt-1">
        ${escapeHtml(ui.footerTrait2)}
      </p>
    </div>

    <!-- Col 2: 분과별 가이드 (정적 카테고리 아카이브) -->
    <div class="space-y-3">
      <div data-i18n="footerCol3Title" class="text-[#f3f4f6] font-semibold text-xs tracking-wide">
        ${escapeHtml(ui.footerCol3Title)}
      </div>
      <ul class="space-y-1.5 text-xs">
        ${categoryItemsHtml}
      </ul>
    </div>

    <!-- Col 3: 운영 안내 -->
    <div class="space-y-3">
      <div data-i18n="footerCol2Title" class="text-[#f3f4f6] font-semibold text-xs tracking-wide">
        ${escapeHtml(ui.footerCol2Title)}
      </div>
      <ul class="space-y-1.5 text-xs">
        <li>
          <a href="${aboutHref}" ${isAbout ? 'aria-current="page"' : ''} class="transition-colors inline-flex items-center py-0.5 ${isAbout ? 'text-amber-300 font-semibold' : 'text-[#9ca3af] hover:text-[#f3f4f6]'}">
            <span data-i18n="footerLinkAbout">${escapeHtml(ui.footerLinkAbout)}</span>
          </a>
        </li>
        <li>
          <a href="${privacyHref}" ${isPrivacy ? 'aria-current="page"' : ''} class="transition-colors inline-flex items-center py-0.5 ${isPrivacy ? 'text-amber-300 font-semibold' : 'text-[#9ca3af] hover:text-[#f3f4f6]'}">
            <span data-i18n="footerLinkPrivacy">${escapeHtml(ui.footerLinkPrivacy)}</span>
          </a>
        </li>
        <li>
          <a href="${termsHref}" ${isTerms ? 'aria-current="page"' : ''} class="transition-colors inline-flex items-center py-0.5 ${isTerms ? 'text-amber-300 font-semibold' : 'text-[#9ca3af] hover:text-[#f3f4f6]'}">
            <span data-i18n="footerLinkTerms">${escapeHtml(ui.footerLinkTerms)}</span>
          </a>
        </li>
        <li>
          <a href="${contactHref}" ${isContact ? 'aria-current="page"' : ''} class="transition-colors inline-flex items-center py-0.5 ${isContact ? 'text-amber-300 font-semibold' : 'text-[#9ca3af] hover:text-[#f3f4f6]'}">
            <span data-i18n="footerLinkContact">${escapeHtml(ui.footerLinkContact)}</span>
          </a>
        </li>
      </ul>
    </div>

    <!-- Col 4: 오프라인 열람 및 안전 안내 -->
    <div class="space-y-3">
      <div data-i18n="footerCol4Title" class="text-[#f3f4f6] font-semibold text-xs tracking-wide">
        ${escapeHtml(ui.footerCol4Title)}
      </div>
      <div class="rounded-lg bg-[#13161a] border border-[#262b33] p-3.5 space-y-2 text-xs text-[#9ca3af] leading-relaxed">
        <p data-i18n="footerPersistence">${escapeHtml(ui.footerPersistence)}</p>
        <p class="text-amber-300/90 font-medium">${locale === 'ko' ? '화재·구조·구급 119 · 긴급신고 112' : 'Emergency: Call local responders first'}</p>
      </div>
    </div>
  </div>

  <div class="border-t border-[#1e2229] bg-[#0b0d10] px-4 sm:px-6 py-5">
    <div class="max-w-5xl mx-auto space-y-3">
      <p data-i18n="footerLegalNotice" class="text-xs text-[#8b929e] leading-relaxed">
        ${escapeHtml(ui.footerLegalNotice)}
      </p>
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#1a1e24] text-xs text-[#8b929e]">
        <div data-i18n="footerCopyright">${escapeHtml(ui.footerCopyright)}</div>
        <div class="flex flex-wrap items-center justify-center gap-3">
          ${renderLanguageRailHtml(basePath, locale)}
        </div>
      </div>
    </div>
  </div>
</footer>
  `.trim();
}
