import type { FatalMistake } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { highlightTechnicalTerms } from './StepCard.ts';

/**
 * [Presentational Component]
 * 반드시 피해야 할 행동 경고 카드 (Stitch Screen 2)
 */
export function renderFatalWarning(fatal: FatalMistake, locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const cleanTitle = String(fatal.title || '')
    .replace(/^(?:FATAL|CRITICAL|WARNING)\s*\/\/\s*/i, '')
    .trim();

  return `
<section class="rounded-xl border border-[#7f1d1d] bg-[#221214] p-6 sm:p-7 space-y-3 mb-6">
  <div class="flex items-center gap-2">
    <span aria-hidden="true" class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-500/20 text-red-300 text-xs font-bold">!</span>
    <h2 id="ui-fatal-header" data-i18n="fatalTitle" class="text-base sm:text-lg font-bold text-red-200">
      ${escapeHtml(ui.fatalTitle)}
    </h2>
  </div>
  <h3 id="fatal-title" data-proto-fatal="title" class="text-[15.5px] sm:text-base font-bold text-[#f3f4f6] leading-snug">
    ${highlightTechnicalTerms(cleanTitle, locale)}
  </h3>
  <p id="fatal-desc" data-proto-fatal="description" class="text-sm sm:text-[15px] text-red-100/85 leading-[1.82]">
    ${highlightTechnicalTerms(fatal.description, locale)}
  </p>
  <div class="pt-3 border-t border-red-900/60 text-sm text-red-200 font-semibold leading-relaxed">
    <span id="fatal-consequence" data-proto-fatal="consequence">${highlightTechnicalTerms(fatal.consequence, locale)}</span>
  </div>
</section>
  `.trim();
}
