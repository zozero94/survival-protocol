import {
  SUPPORTED_LOCALES,
  LOCALE_HREFLANG,
  getLocalizedPath,
  type SupportedLocale,
} from '../../i18n/locales.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

const LOCALE_SHORT_LABEL: Record<SupportedLocale, string> = {
  ko: 'KO',
  en: 'EN',
  ja: 'JA',
  es: 'ES',
  de: 'DE',
  pt: 'PT',
  'zh-TW': '繁體',
};

const LOCALE_DROPDOWN_NAME: Record<SupportedLocale, string> = {
  ko: 'KO // Korean',
  en: 'EN // English',
  ja: 'JA // 日本語',
  es: 'ES // Español',
  de: 'DE // Deutsch',
  pt: 'PT // Português',
  'zh-TW': 'ZH-TW // 繁體中文',
};

/**
 * 상단 헤더 / 피드 헤더용 컴팩트 HTML-only 언어 선택 드롭다운 (<details> + <a href>)
 */
export function renderLanguageDropdownHtml(
  basePath: string = '/',
  currentLocale: SupportedLocale = 'ko'
): string {
  const activeCode = LOCALE_SHORT_LABEL[currentLocale] || 'KO';
  const linksHtml = (Object.keys(SUPPORTED_LOCALES) as SupportedLocale[])
    .map((loc) => {
      const href = escapeHtml(getLocalizedPath(basePath, loc));
      const hreflang = LOCALE_HREFLANG[loc];
      const isCurrent = loc === currentLocale;
      return `<a href="${href}" hreflang="${hreflang}" data-locale-link="${loc}" ${
        isCurrent ? 'aria-current="page"' : ''
      } class="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] sm:min-h-0 whitespace-nowrap border-b border-[#252525] last:border-b-0 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a] ${
        isCurrent
          ? 'bg-[#2a2a2a] text-white font-bold'
          : 'text-neutral-300 hover:bg-[#1f1f1f] hover:text-white'
      }"><span>${escapeHtml(LOCALE_DROPDOWN_NAME[loc])}</span>${
        isCurrent ? '<span aria-hidden="true" class="text-[#fde68a]">✓</span>' : ''
      }</a>`;
    })
    .join('\n      ');

  return `
<details data-lang-switcher="true" class="no-print relative group">
  <summary aria-label="${escapeHtml(`Language: ${activeCode}`)}" class="list-none cursor-pointer min-h-[44px] sm:min-h-0 px-2.5 py-1 border border-neutral-800 bg-neutral-900 hover:border-neutral-600 text-neutral-300 hover:text-white font-mono text-[11px] uppercase flex items-center gap-1 select-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a]">
    <span>${escapeHtml(activeCode)}</span>
    <span aria-hidden="true" class="text-[9px] text-neutral-400">▾</span>
  </summary>
  <nav aria-label="Languages" class="absolute right-0 top-full mt-1 min-w-[10.5rem] bg-[#121212] border border-[#404040] shadow-2xl z-50 flex flex-col">
    ${linksHtml}
  </nav>
</details>
  `.trim();
}

/**
 * 푸터 상단 레일용 크롤러 친화형 7개국어 직접 링크 바 (KO · EN · JA · ES · DE · PT · 繁體)
 */
export function renderLanguageRailHtml(
  basePath: string = '/',
  currentLocale: SupportedLocale = 'ko'
): string {
  const itemsHtml = (Object.keys(SUPPORTED_LOCALES) as SupportedLocale[])
    .map((loc) => {
      const href = escapeHtml(getLocalizedPath(basePath, loc));
      const hreflang = LOCALE_HREFLANG[loc];
      const isCurrent = loc === currentLocale;
      return `<a href="${href}" hreflang="${hreflang}" data-locale-link="${loc}" ${
        isCurrent ? 'aria-current="page"' : ''
      } class="inline-flex items-center justify-center min-h-[44px] sm:min-h-0 px-2 py-1 sm:px-1.5 sm:py-0.5 text-[10px] font-mono transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a] ${
        isCurrent
          ? 'bg-white text-black font-bold'
          : 'text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-600'
      }">${escapeHtml(LOCALE_SHORT_LABEL[loc])}</a>`;
    })
    .join('\n        ');

  return `
<nav aria-label="Language Switcher" class="no-print flex flex-wrap items-center gap-1">
  ${itemsHtml}
</nav>
  `.trim();
}
