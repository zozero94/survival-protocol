import type { Material } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { highlightTechnicalTerms } from './StepCard.ts';

/**
 * [Presentational Component]
 * 미리 챙겨둘 준비물 체크리스트 (Stitch Screen 2)
 */
export function renderChecklist(materials: Material[], locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const itemsHtml = materials
    .map(
      (m, idx) => `
    <label class="flex items-start gap-3 p-4 rounded-lg bg-[#13161a] border border-[#262b33] cursor-pointer hover:border-[#3f4754] transition-colors select-none">
      <input type="checkbox" id="${escapeHtml(m.id || `mat-${idx}`)}" data-material="${escapeHtml(m.id || `mat-${idx}`)}" class="mt-1 w-4 h-4 rounded accent-amber-400 cursor-pointer shrink-0">
      <div class="flex-1 min-w-0 space-y-1">
        <span id="mat-name-${idx}" data-proto-item="materials" data-proto-prop="name" data-index="${idx}" class="block font-semibold text-[#f3f4f6] text-sm leading-snug">${escapeHtml(m.name)}</span>
        <span id="mat-desc-${idx}" data-proto-item="materials" data-proto-prop="desc" data-index="${idx}" class="block text-xs sm:text-[13px] text-[#9ca3af] leading-relaxed">${highlightTechnicalTerms(m.desc, locale)}</span>
      </div>
    </label>
  `
    )
    .join('');

  return `
<section class="rounded-xl border border-[#262b33] bg-[#181b20] p-6 sm:p-7 mb-6 space-y-4">
  <div class="flex items-center justify-between gap-2 pb-3 border-b border-[#262b33]">
    <h2 id="ui-checklist-title" data-i18n="checklistTitle" class="text-lg font-bold text-[#f3f4f6]">
      ${escapeHtml(ui.checklistTitle)}
    </h2>
    <span class="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-full px-2.5 py-0.5 font-medium tabular-nums" id="checklist-counter">
      <span id="checklist-count-num">0/${materials.length}</span> <span data-i18n="itemsSecured">${escapeHtml(ui.itemsSecured)}</span>
    </span>
  </div>
  <p id="ui-checklist-desc" data-i18n="checklistDesc" class="text-sm text-[#9ca3af] leading-relaxed">
    ${escapeHtml(ui.checklistDesc)}
  </p>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
    ${itemsHtml}
  </div>
</section>
  `.trim();
}
