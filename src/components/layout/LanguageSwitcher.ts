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
  ko: 'Korean (KO)',
  en: 'English (EN)',
  ja: '日本語 (JA)',
  es: 'Español (ES)',
  de: 'Deutsch (DE)',
  pt: 'Português (PT)',
  'zh-TW': '繁體中文 (TW)',
};

/**
 * 상단 헤더용 에디토리얼 언어 선택 드롭다운 (<details> + <a href>)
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
      } class="flex items-center justify-between gap-3 px-3 py-2 min-h-[40px] sm:min-h-0 whitespace-nowrap text-xs transition-colors rounded-md ${
        isCurrent
          ? 'bg-amber-500/15 text-amber-300 font-semibold'
          : 'text-neutral-300 hover:bg-white/5 hover:text-white'
      }"><span>${escapeHtml(LOCALE_DROPDOWN_NAME[loc])}</span>${
        isCurrent ? '<span aria-hidden="true" class="text-amber-300">✓</span>' : ''
      }</a>`;
    })
    .join('\n      ');

  return `
<details data-lang-switcher="true" class="no-print relative">
  <summary aria-label="${escapeHtml(`Language: ${activeCode}`)}" class="list-none cursor-pointer h-9 px-2.5 rounded-md border border-[#262b33] bg-[#181b20] hover:border-[#3f4754] text-neutral-200 hover:text-white text-xs font-medium flex items-center gap-1 select-none transition-colors">
    <span>${escapeHtml(activeCode)}</span>
    <span aria-hidden="true" class="text-[10px] text-[#9ca3af]">▾</span>
  </summary>
  <nav aria-label="Languages" class="absolute right-0 top-full mt-1.5 min-w-[10.5rem] bg-[#181b20] border border-[#262b33] rounded-lg p-1 shadow-xl z-50 flex flex-col gap-0.5">
    ${linksHtml}
  </nav>
</details>
  `.trim();
}

/**
 * 푸터용 7개국어 링크 레일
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
      } class="inline-flex items-center justify-center px-2 py-1 rounded text-[11px] transition-colors ${
        isCurrent
          ? 'bg-amber-400 text-[#111315] font-semibold'
          : 'text-[#9ca3af] hover:text-[#f3f4f6] border border-[#262b33] hover:border-[#3f4754]'
      }">${escapeHtml(LOCALE_SHORT_LABEL[loc])}</a>`;
    })
    .join('\n        ');

  return `
<nav aria-label="Language Switcher" class="no-print flex flex-wrap items-center gap-1">
  ${itemsHtml}
</nav>
  `.trim();
}
