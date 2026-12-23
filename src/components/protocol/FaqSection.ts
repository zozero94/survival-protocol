import type { ProtocolFaqItem } from '../../types/index.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { highlightTechnicalTerms } from './StepCard.ts';

/**
 * [Presentational Component]
 * 자주 묻는 질문 아코디언 (Stitch Screen 2 + Modern Web Guidance native <details>)
 * <summary> 내부에 heading을 두지 않고 접근 가능한 버튼형 표시를 유지한다.
 */
export function renderFaqSection(
  faqs: ProtocolFaqItem[] = [],
  locale: SupportedLocale = 'ko'
): string {
  if (!faqs || faqs.length === 0) return '';
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;

  const cardsHtml = faqs
    .map((item, idx) => {
      const safeQ = escapeHtml(item.question);
      const safeCause = highlightTechnicalTerms(item.causeDiagnostic || '', locale);
      const safeResolution = highlightTechnicalTerms(item.resolution || '', locale);

      return `
    <details class="editorial-faq rounded-lg border border-[#262b33] bg-[#13161a] hover:border-[#3f4754] transition-colors overflow-hidden">
      <summary class="flex items-center gap-3 min-h-[52px] px-4 py-3.5 cursor-pointer select-none list-none text-left">
        <span class="shrink-0 text-xs font-bold text-amber-300" aria-hidden="true">Q${idx + 1}.</span>
        <span data-proto-faq="question" data-index="${idx}" class="text-sm sm:text-[15px] font-semibold text-[#f3f4f6] leading-snug pr-3">
          ${safeQ}
        </span>
      </summary>
      <div class="px-4 pb-4 pt-3 border-t border-[#222730] bg-[#181b20] space-y-2.5 text-sm leading-[1.8]">
        ${safeCause ? `<p class="text-xs sm:text-[13px] text-[#9ca3af]"><span class="font-semibold text-amber-300 mr-1.5" data-i18n="faqCauseLabel">${escapeHtml(ui.faqCauseLabel)}</span>${safeCause}</p>` : ''}
        <p data-proto-faq="resolution" data-index="${idx}" class="text-[#d1d5db]">${safeResolution}</p>
      </div>
    </details>
      `.trim();
    })
    .join('\n');

  return `
<section id="faq-section" aria-labelledby="faq-section-heading" class="rounded-xl border border-[#262b33] bg-[#181b20] p-6 sm:p-7 mb-6 space-y-4">
  <div class="space-y-1">
    <h2 id="faq-section-heading" class="text-lg font-bold text-[#f3f4f6]" data-i18n="faqSectionTitle">
      ${escapeHtml(ui.faqSectionTitle)}
    </h2>
    <p class="text-sm text-[#9ca3af]" data-i18n="faqSubtext">${escapeHtml(ui.faqSubtext)}</p>
  </div>
  <div class="space-y-2.5">
    ${cardsHtml}
  </div>
</section>
  `.trim();
}
