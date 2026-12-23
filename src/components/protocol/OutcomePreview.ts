import type { ProtocolOutcome } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml, isSafeAssetFileName } from '../../utils/sanitize.util.ts';
import { renderDiagramLegendHtml } from './StepCard.ts';

/**
 * [Presentational Component]
 * 완성 모습 한눈에 보기 섹션 (Stitch Screen 2)
 */
export function renderOutcomePreview(
  outcome: ProtocolOutcome,
  svgsMap: Record<string, string> = {},
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const rawSvg = (outcome.svgFileName && svgsMap[outcome.svgFileName]) || outcome.svgCode || '';
  const outcomeLabels =
    Array.isArray(outcome.svgLabels) && outcome.svgLabels.length > 0
      ? outcome.svgLabels
      : Array.isArray(outcome.diagramLegend)
        ? outcome.diagramLegend
        : [];
  let labelCounter = 0;
  const processedSvg = rawSvg.replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi, (_full, attrs: string, inner: string) => {
    const lIdx = labelCounter++;
    const cleanAttrs = attrs
      .replace(/\s*data-svg\s*=\s*["'][^"']*["']/gi, '')
      .replace(/\s*data-svg-outcome-label\s*=\s*["'][^"']*["']/gi, '');
    let localizedLabel = inner;
    if (outcomeLabels[lIdx] !== undefined) {
      localizedLabel = escapeHtml(String(outcomeLabels[lIdx]));
    } else if (locale !== 'ko' && /[가-힣]/.test(inner)) {
      localizedLabel = '';
    }
    return `<text data-svg="outcome" data-svg-outcome-label="${lIdx}"${cleanAttrs}>${localizedLabel}</text>`;
  });

  let visualContent = '';
  if (outcome.imageFileName && isSafeAssetFileName(outcome.imageFileName)) {
    const legendHtml = renderDiagramLegendHtml(
      outcome.diagramLegend || outcome.svgLabels,
      (lIdx) => `data-svg-legend-outcome-idx="${lIdx}"`,
      'w-full'
    );
    visualContent = `
      <div class="w-full flex flex-col items-center gap-4">
        <div class="w-full rounded-lg overflow-hidden border border-[#262b33] bg-[#0b0d10]">
          <img src="/images/${outcome.imageFileName}" width="1024" height="572" fetchpriority="high" decoding="async" alt="${escapeHtml(String(outcome.title || ''))}" class="w-full h-auto object-contain block select-none" onerror="this.parentElement.style.display='none';" />
        </div>
        ${legendHtml}
      </div>
    `.trim();
  } else {
    visualContent = `<div class="w-full max-w-2xl [&>svg]:w-full [&>svg]:h-auto">${processedSvg}</div>`;
  }

  return `
<section class="rounded-xl border border-[#262b33] bg-[#181b20] p-6 sm:p-7 mb-6 space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#262b33]">
    <h2 id="ui-outcome-title" data-i18n="outcomeTitle" class="text-lg font-bold text-[#f3f4f6]">
      ${escapeHtml(ui.outcomeTitle)}
    </h2>
    <span class="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-full px-2.5 py-0.5 font-medium" data-i18n="outcomeBadge">
      ${escapeHtml(ui.outcomeBadge)}
    </span>
  </div>

  <p id="proto-outcome-desc" data-proto-outcome="description" class="text-sm sm:text-[15px] text-[#d1d5db] leading-[1.78]">
    ${escapeHtml(outcome.description || (outcome as unknown as { standard?: string }).standard || '')}
  </p>

  <div class="w-full flex flex-col items-center">
    ${visualContent}
  </div>
</section>
  `.trim();
}
