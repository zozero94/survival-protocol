import { isProtocolCategory, type ProtocolCategory } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

/**
 * [Presentational Component]
 * 안전 수칙 및 119 안내 (순수 텍스트 + 내부 정책 링크만 유지, 미검증 외부 링크 0건)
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
<section id="reference-safety-section" aria-labelledby="reference-safety-section-heading" class="rounded-xl bg-[#181b20] border border-[#262b33] p-6 sm:p-7 space-y-4 mb-6">
  <h2 id="reference-safety-section-heading" data-i18n="refSafetyTitle" class="text-base sm:text-lg font-bold text-[#f3f4f6]">
    ${escapeHtml(ui.refSafetyTitle)}
  </h2>

  <ul class="space-y-2 text-sm text-[#d1d5db] leading-[1.78] list-disc pl-5">
    <li data-i18n="refSafetyCommon1">${escapeHtml(ui.refSafetyCommon1)}</li>
    <li data-i18n="refSafetyCommon2">${escapeHtml(ui.refSafetyCommon2)}</li>
    <li data-i18n="${categoryRefKey}">${escapeHtml(ui[categoryRefKey])}</li>
  </ul>

  <div class="rounded-lg bg-[#13161a] border border-[#262b33] p-4 space-y-1.5 text-xs sm:text-[13px] text-[#9ca3af] leading-relaxed">
    <p data-i18n="refSafetyCautionBody">${escapeHtml(ui.refSafetyCautionBody)}</p>
    <p data-i18n="refSafetyNonAffiliation">${escapeHtml(ui.refSafetyNonAffiliation)}</p>
  </div>

  <div class="no-print pt-2 border-t border-[#262b33] flex flex-wrap items-center gap-4 text-xs">
    <a href="${aboutHref}" data-i18n="refSafetyLinkAbout" class="text-[#9ca3af] hover:text-amber-300 underline underline-offset-4 transition-colors">${escapeHtml(ui.refSafetyLinkAbout)}</a>
    <a href="${termsHref}" data-i18n="refSafetyLinkTerms" class="text-[#9ca3af] hover:text-amber-300 underline underline-offset-4 transition-colors">${escapeHtml(ui.refSafetyLinkTerms)}</a>
    <a href="${contactHref}" data-i18n="refSafetyLinkContact" class="text-[#9ca3af] hover:text-amber-300 underline underline-offset-4 transition-colors">${escapeHtml(ui.refSafetyLinkContact)}</a>
  </div>
</section>
  `.trim();
}
