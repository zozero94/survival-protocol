import { isProtocolCategory, type ProtocolCategory } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

/**
 * [Presentational Component]
 * 상세 교범 하단 [참고 문헌 및 안전 수칙] 공통 섹션 (Google E-E-A-T 및 YMYL 안전 고지 일원화)
 * UI_STRINGS 단일 진실 공급원(SSOT) 참조 + 7개국어 선언적 data-i18n 바인딩
 */
export function renderReferenceSafetySection(
  category: ProtocolCategory,
  defaultLocale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[defaultLocale] || UI_STRINGS.ko;
  const resolvedCategory: ProtocolCategory = isProtocolCategory(category) ? category : 'FOOD';
  const categoryRefKey = `refSafetyCat_${resolvedCategory}` as const;

  const aboutHref = escapeHtml(getLocalizedPath('/about', defaultLocale));
  const termsHref = escapeHtml(getLocalizedPath('/terms', defaultLocale));
  const contactHref = escapeHtml(getLocalizedPath('/contact', defaultLocale));

  return `
<section id="reference-safety-section" aria-labelledby="reference-safety-section-heading" class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-7 space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#333333]">
    <h2 id="reference-safety-section-heading" data-i18n="refSafetyTitle" class="font-title text-sm sm:text-base font-bold text-white tracking-tight">
      ${escapeHtml(ui.refSafetyTitle)}
    </h2>
    <span data-i18n="refSafetyBadge" class="font-mono text-[10px] text-[#fde68a] bg-[#221f14] border border-[#4a3b1a] px-2 py-0.5 uppercase tracking-wider">
      ${escapeHtml(ui.refSafetyBadge)}
    </span>
  </div>

  <div class="space-y-2">
    <h3 data-i18n="refSafetySourcesLabel" class="font-mono text-xs font-bold text-neutral-300">
      ${escapeHtml(ui.refSafetySourcesLabel)}
    </h3>
    <ul class="space-y-1.5 text-xs sm:text-sm text-neutral-300 leading-relaxed list-disc pl-5">
      <li data-i18n="refSafetyCommon1">${escapeHtml(ui.refSafetyCommon1)}</li>
      <li data-i18n="refSafetyCommon2">${escapeHtml(ui.refSafetyCommon2)}</li>
      <li data-i18n="${categoryRefKey}">${escapeHtml(ui[categoryRefKey])}</li>
    </ul>
  </div>

  <div class="border-l-2 border-[#f59e0b] bg-[#121212] p-3.5 sm:p-4 space-y-1.5">
    <h3 data-i18n="refSafetyCautionLabel" class="font-mono text-xs font-bold text-[#fde68a]">
      ${escapeHtml(ui.refSafetyCautionLabel)}
    </h3>
    <p data-i18n="refSafetyCautionBody" class="text-xs sm:text-sm text-neutral-300 leading-relaxed">
      ${escapeHtml(ui.refSafetyCautionBody)}
    </p>
    <p data-i18n="refSafetyNonAffiliation" class="text-[11px] text-neutral-400 leading-relaxed pt-1 border-t border-[#262626]">
      ${escapeHtml(ui.refSafetyNonAffiliation)}
    </p>
  </div>

  <div class="no-print pt-2 border-t border-[#262626] flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-mono">
    <a href="${aboutHref}" data-i18n="refSafetyLinkAbout" class="inline-flex items-center min-h-[44px] sm:min-h-0 py-1.5 sm:py-0.5 text-neutral-400 hover:text-white underline underline-offset-4 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a]">
      ${escapeHtml(ui.refSafetyLinkAbout)}
    </a>
    <a href="${termsHref}" data-i18n="refSafetyLinkTerms" class="inline-flex items-center min-h-[44px] sm:min-h-0 py-1.5 sm:py-0.5 text-neutral-400 hover:text-white underline underline-offset-4 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a]">
      ${escapeHtml(ui.refSafetyLinkTerms)}
    </a>
    <a href="${contactHref}" data-i18n="refSafetyLinkContact" class="inline-flex items-center min-h-[44px] sm:min-h-0 py-1.5 sm:py-0.5 text-neutral-400 hover:text-white underline underline-offset-4 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a]">
      ${escapeHtml(ui.refSafetyLinkContact)}
    </a>
  </div>
</section>
  `.trim();
}
