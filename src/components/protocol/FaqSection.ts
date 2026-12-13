import type { ProtocolFaqItem } from '../../types/index.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { highlightTechnicalTerms } from './StepCard.ts';

/**
 * [Presentational Component]
 * 현장 실전 트러블슈팅 FAQ 접이식 아코디언 컴포넌트
 * 기본적으로 접혀있는(<details> without open) 상태로 배치되어 가독성과 직관성을 보존하며,
 * FAQPage 구조화 데이터와 1:1 매핑된다.
 */
export function renderFaqSection(
  faqs: ProtocolFaqItem[] = [],
  locale: SupportedLocale = 'ko'
): string {
  if (!faqs || faqs.length === 0) return '';
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;

  const cardsHtml = faqs
    .map((item, idx) => {
      const qNum = String(idx + 1).padStart(2, '0');
      const safeQ = escapeHtml(item.question);
      const safeCause = highlightTechnicalTerms(item.causeDiagnostic || '', locale);
      const safeResolution = highlightTechnicalTerms(item.resolution || '', locale);

      return `
    <details class="group border border-[#262626] bg-[#141414] hover:border-[#404040] transition-colors">
      <summary class="flex justify-between items-center min-h-[48px] p-3 sm:p-3.5 cursor-pointer select-none bg-[#111111] hover:bg-[#1a1a1a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#fde68a] focus-visible:outline-offset-1 transition-colors list-none">
        <div class="flex items-start gap-2.5 min-w-0 pr-2">
          <span class="font-mono text-[11px] text-[#050505] bg-[#fde68a] px-1.5 py-0.5 font-bold shrink-0 mt-0.5" aria-hidden="true">
            [Q${qNum}]
          </span>
          <span data-proto-faq="question" data-index="${idx}" class="font-headline text-xs sm:text-sm font-semibold text-white line-clamp-2 group-open:line-clamp-none group-open:whitespace-normal">
            ${safeQ}
          </span>
        </div>
        <div class="font-mono text-[10px] text-neutral-400 border border-[#333] px-2 py-0.5 bg-[#080808] shrink-0 flex items-center gap-1 ml-2" aria-hidden="true">
          <span class="group-open:hidden text-[#fde68a]" data-i18n="faqExpandText">${escapeHtml(ui.faqExpandText)}</span>
          <span class="hidden group-open:inline text-neutral-300" data-i18n="faqCollapseText">${escapeHtml(ui.faqCollapseText)}</span>
        </div>
      </summary>
      <div class="p-3.5 sm:p-4 bg-[#0a0a0a] border-t border-[#262626] space-y-2.5 text-xs sm:text-sm leading-relaxed">
        <div class="p-2.5 bg-[#121212] border border-[#262626] font-mono text-[11px] flex items-start gap-2">
          <span class="text-[#f59e0b] font-bold shrink-0" data-i18n="faqCauseLabel">${escapeHtml(ui.faqCauseLabel)}</span>
          <span data-proto-faq="causeDiagnostic" data-index="${idx}" class="text-neutral-300 leading-snug">${safeCause}</span>
        </div>
        <div class="bg-[#121212] border-l-2 border-[#fde68a] border-t border-r border-b border-[#262626] p-3 text-neutral-200">
          <div class="font-mono text-[10px] text-[#fde68a] font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span data-i18n="faqResolutionLabel">${escapeHtml(ui.faqResolutionLabel)}</span>
          </div>
          <p data-proto-faq="resolution" data-index="${idx}" class="text-neutral-200 leading-relaxed font-sans text-xs sm:text-sm">
            ${safeResolution}
          </p>
        </div>
      </div>
    </details>
      `.trim();
    })
    .join('\n');

  return `
<section id="faq-section" aria-labelledby="faq-section-heading" class="border border-[#262626] bg-[#0d0d0d] p-4 sm:p-6 mb-8 space-y-4">
  <!-- 상단 헤더 레일 -->
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3">
    <div class="flex items-center gap-2 font-mono text-xs text-[#fde68a] font-bold">
      <span class="inline-block w-2 h-2 bg-[#fde68a]" aria-hidden="true"></span>
      <h2 data-i18n="faqSectionTitle">${escapeHtml(ui.faqSectionTitle)}</h2>
    </div>
    <div class="flex items-center gap-1.5 font-mono text-[10px] text-neutral-400">
      <span class="border border-[#333] bg-[#141414] px-1.5 py-0.5" data-i18n="faqBadgeSchema">${escapeHtml(ui.faqBadgeSchema)}</span>
      <span class="border border-[#333] bg-[#141414] px-1.5 py-0.5 text-emerald-400 font-bold" data-i18n="faqBadgeStatus">${escapeHtml(ui.faqBadgeStatus)}</span>
    </div>
  </div>

  <div class="space-y-1">
    <h3 id="faq-section-heading" class="text-sm sm:text-base font-bold font-mono text-white" data-i18n="faqHeadline">
      ${escapeHtml(ui.faqHeadline)}
    </h3>
    <p class="text-neutral-400 text-xs leading-relaxed" data-i18n="faqSubtext">
      ${escapeHtml(ui.faqSubtext)}
    </p>
  </div>

  <!-- 아코디언 목록 (기본 접힘 상태) -->
  <div class="space-y-2.5 pt-1">
    ${cardsHtml}
  </div>
</section>
  `.trim();
}
