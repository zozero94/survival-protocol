import { PROTOCOL_CATEGORIES } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath, LOCALE_URL_SLUG } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { renderLanguageRailHtml } from './LanguageSwitcher.ts';
import { renderBrandMarkHtml } from '../icons.ts';

/**
 * [Presentational Component]
 * 글로벌 통합 푸터 컴포넌트
 * Google AdSense 필수 4대 신뢰성 링크(About, Privacy, Terms, Contact), 5대 생존 분과 색인, 7개국어 링크 레일 노출
 */
export type FooterActivePage = 'index' | 'about' | 'privacy' | 'terms' | 'contact' | 'protocol';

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
    const key = `footerCat${idx + 1}` as `footerCat${1 | 2 | 3 | 4 | 5}`;
    return `<li><a href="${homePath}#cat=${cat}" class="min-h-[44px] sm:min-h-0 py-1 sm:py-0 text-neutral-400 hover:text-white inline-flex items-center"><span data-i18n="${key}">${escapeHtml(ui[key])}</span></a></li>`;
  }).join('\n        ');

  return `
<footer class="border-t border-neutral-800 bg-[#0a0a0a] text-neutral-400 font-mono text-xs w-full mt-auto">
  <!-- 상단 오프라인 안내, 공익 교육 헤더 및 7개국어 네비게이션 레일 -->
  <div class="border-b border-neutral-900 px-4 sm:px-8 py-2.5 bg-[#0e0e0e]/80">
    <div class="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 text-[11px]">
      <div class="flex items-center gap-2 text-neutral-300">
        <span aria-hidden="true" class="inline-block w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
        <span data-i18n="footerStatusText" class="font-bold tracking-wide">${escapeHtml(ui.footerStatusText)}</span>
      </div>
      <div class="flex flex-wrap items-center gap-3 text-neutral-400 text-[10px]">
        <span data-i18n="footerEditorialNotice">${escapeHtml(ui.footerEditorialNotice)}</span>
        ${renderLanguageRailHtml(basePath, locale)}
      </div>
    </div>
  </div>

  <!-- 메인 4-컬럼 그리드 -->
  <div class="max-w-5xl mx-auto px-4 sm:px-8 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
    <!-- Col 1: 브랜드 선언문 & 사명 -->
    <div class="space-y-3">
      <div class="flex items-center gap-2">
        ${renderBrandMarkHtml('w-4 h-4')}
        <a href="${homePath}" data-i18n="brandLong" class="text-white font-bold text-xs uppercase tracking-widest hover:text-white/80 transition-colors">
          ${escapeHtml(ui.brandLong)}
        </a>
      </div>
      <p data-i18n="footerDesc" class="text-neutral-400 text-[11px] leading-relaxed">
        ${escapeHtml(ui.footerDesc)}
      </p>
      <div class="pt-2 text-[10px] text-neutral-400 flex flex-col gap-1">
        <span data-i18n="footerTrait2">${escapeHtml(ui.footerTrait2)}</span>
        <span data-i18n="footerTrait3">${escapeHtml(ui.footerTrait3)}</span>
      </div>
    </div>

    <!-- Col 2: 운영 안내 및 규정 링크 -->
    <div class="space-y-3">
      <div class="text-white font-bold text-xs tracking-wider pb-1.5 border-b border-neutral-800">
        <span data-i18n="footerCol2Title">${escapeHtml(ui.footerCol2Title)}</span>
      </div>
      <ul class="space-y-2 text-[11px]">
        <li>
          <a href="${aboutHref}" ${isAbout ? 'aria-current="page"' : ''} class="min-h-[44px] sm:min-h-0 py-1 sm:py-0 inline-flex items-center gap-1.5 transition-colors ${
            isAbout ? 'text-white font-bold' : 'text-neutral-400 hover:text-white'
          }">
            <span aria-hidden="true" class="${isAbout ? 'text-emerald-400' : 'text-neutral-500'}">■</span>
            <span data-i18n="footerLinkAbout">${escapeHtml(ui.footerLinkAbout)}</span>
          </a>
        </li>
        <li>
          <a href="${privacyHref}" ${isPrivacy ? 'aria-current="page"' : ''} class="min-h-[44px] sm:min-h-0 py-1 sm:py-0 inline-flex items-center gap-1.5 transition-colors ${
            isPrivacy ? 'text-white font-bold' : 'text-neutral-400 hover:text-white'
          }">
            <span aria-hidden="true" class="${isPrivacy ? 'text-emerald-400' : 'text-neutral-500'}">■</span>
            <span data-i18n="footerLinkPrivacy">${escapeHtml(ui.footerLinkPrivacy)}</span>
          </a>
        </li>
        <li>
          <a href="${termsHref}" ${isTerms ? 'aria-current="page"' : ''} class="min-h-[44px] sm:min-h-0 py-1 sm:py-0 inline-flex items-center gap-1.5 transition-colors ${
            isTerms ? 'text-white font-bold' : 'text-neutral-400 hover:text-white'
          }">
            <span aria-hidden="true" class="${isTerms ? 'text-emerald-400' : 'text-neutral-500'}">■</span>
            <span data-i18n="footerLinkTerms">${escapeHtml(ui.footerLinkTerms)}</span>
          </a>
        </li>
        <li>
          <a href="${contactHref}" ${isContact ? 'aria-current="page"' : ''} class="min-h-[44px] sm:min-h-0 py-1 sm:py-0 inline-flex items-center gap-1.5 transition-colors ${
            isContact ? 'text-white font-bold' : 'text-neutral-400 hover:text-white'
          }">
            <span aria-hidden="true" class="${isContact ? 'text-emerald-400' : 'text-neutral-500'}">■</span>
            <span data-i18n="footerLinkContact">${escapeHtml(ui.footerLinkContact)}</span>
          </a>
        </li>
      </ul>
    </div>

    <!-- Col 3: 분과별 교범 색인 -->
    <div class="space-y-3">
      <div class="text-white font-bold text-xs tracking-wider pb-1.5 border-b border-neutral-800">
        <span data-i18n="footerCol3Title">${escapeHtml(ui.footerCol3Title)}</span>
      </div>
      <ul class="space-y-1.5 text-[11px]">
        ${categoryItemsHtml}
      </ul>
    </div>

    <!-- Col 4: 오프라인 저장 및 이용 안내 -->
    <div class="space-y-3">
      <div class="text-white font-bold text-xs tracking-wider pb-1.5 border-b border-neutral-800">
        <span data-i18n="footerCol4Title">${escapeHtml(ui.footerCol4Title)}</span>
      </div>
      <div class="space-y-2 text-[11px] text-neutral-400">
        <p data-i18n="footerPersistence" class="leading-relaxed">
          ${escapeHtml(ui.footerPersistence)}
        </p>
        <div class="pt-1 flex flex-col gap-1.5 text-[10px]">
          <a href="/sitemap.xml" data-i18n="footerSitemapLink" class="min-h-[44px] sm:min-h-0 py-1 sm:py-0 inline-flex items-center text-neutral-400 hover:text-white underline underline-offset-2">
            ${escapeHtml(ui.footerSitemapLink)}
          </a>
          <a href="${escapeHtml(LOCALE_URL_SLUG[locale] ? `/${LOCALE_URL_SLUG[locale]}/rss.xml` : '/rss.xml')}" data-i18n="footerRssLink" class="min-h-[44px] sm:min-h-0 py-1 sm:py-0 inline-flex items-center text-neutral-400 hover:text-white underline underline-offset-2">
            ${escapeHtml(ui.footerRssLink)}
          </a>
          <a href="/manifest.webmanifest" data-i18n="footerManifestLink" class="min-h-[44px] sm:min-h-0 py-1 sm:py-0 inline-flex items-center text-neutral-400 hover:text-white underline underline-offset-2">
            ${escapeHtml(ui.footerManifestLink)}
          </a>
          <span data-i18n="footerLicenseNotice" class="text-neutral-400">
            ${escapeHtml(ui.footerLicenseNotice)}
          </span>
        </div>
      </div>
    </div>
  </div>

  <!-- 하단 법적 면책 고지 및 안내 스트립 (모바일 하단 고정 바 회피용 패딩 pb-20 md:pb-4) -->
  <div class="border-t border-neutral-900 bg-[#050505] px-4 sm:px-8 pt-4 pb-20 md:pb-4 space-y-2">
    <p data-i18n="footerLegalNotice" class="max-w-5xl mx-auto text-neutral-400 text-[10px] leading-relaxed text-center sm:text-left">
      ${escapeHtml(ui.footerLegalNotice)}
    </p>
    <div class="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-neutral-400 text-center sm:text-left pt-1 border-t border-neutral-900/60">
      <div data-i18n="footerCopyright">
        ${escapeHtml(ui.footerCopyright)}
      </div>
      <div data-i18n="footerPublicAccess">
        ${escapeHtml(ui.footerPublicAccess)}
      </div>
    </div>
  </div>
</footer>
  `.trim();
}
