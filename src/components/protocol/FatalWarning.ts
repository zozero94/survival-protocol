import type { FatalMistake } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { highlightTechnicalTerms } from './StepCard.ts';

/**
 * [Presentational Component]
 * 치명적 실수 고대비 반전 경고 박스 컴포넌트 (Stitch High-Contrast Hazard Block)
 * 선언적 data-i18n 및 data-proto-fatal 속성 100% 탑재
 */
export function renderFatalWarning(fatal: FatalMistake, locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  return `
<section class="border-2 border-[#E02424] bg-[#170a0a] p-5 sm:p-7 relative mb-8">
  <div class="flex items-center gap-2 mb-2.5 font-mono text-xs">
    <h2 id="ui-fatal-header" data-i18n="fatalTitle" class="bg-[#E02424] text-white font-bold px-1.5 py-0.5 tracking-tight uppercase">
      ${escapeHtml(ui.fatalTitle)}
    </h2>
  </div>

  <h3 id="fatal-title" data-proto-fatal="title" class="font-title text-base sm:text-xl font-bold text-white mb-2 leading-snug">
    ${highlightTechnicalTerms(fatal.title, locale)}
  </h3>

  <div class="space-y-2.5 text-xs sm:text-sm text-[#ddd] leading-relaxed">
    <p id="fatal-desc" data-proto-fatal="description">
      ${highlightTechnicalTerms(fatal.description, locale)}
    </p>
    <div class="border-t border-[#441a1a] pt-3 font-mono text-xs text-[#ff8888] font-bold">
      <span id="fatal-consequence" data-proto-fatal="consequence">${highlightTechnicalTerms(fatal.consequence, locale)}</span>
    </div>
  </div>
</section>
  `.trim();
}
