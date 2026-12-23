import type { ProtocolStep, FieldIdentificationSpec } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { localizeInternalHref } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml, isSafeAssetFileName, isSafeHref } from '../../utils/sanitize.util.ts';

/**
 * 중복 단계 접두어 제거 ("Step 1: ...", "1단계: ...", "Schritt 1: ..." 등)
 */
export function stripRedundantStepPrefix(title: string): string {
  return String(title || '')
    .replace(/^(?:step\s*\d+\s*[:.\-·]|\d+\s*단계\s*[:.\-·]|schritt\s*\d+\s*[:.\-·]|paso\s*\d+\s*[:.\-·]|passo\s*\d+\s*[:.\-·]|ステップ\s*\d+\s*[:.：\-]|步驟\s*\d+\s*[:.：\-]|第\s*\d+\s*步\s*[:.：\-])\s*/i, '')
    .trim();
}

/**
 * actionNote 선두의 마크다운 인용 기호(>) 제거
 */
export function cleanActionNoteText(note: string): string {
  return String(note || '')
    .replace(/^\s*>\s*/gm, '')
    .trim();
}

/**
 * 가짜 영문 프롬프트 학명 걸러내기:
 * 순수 2~3단어 라틴 이명만 허용하고, 동작 설명 영문 프롬프트 문장은 모두 차단한다.
 */
const FAKE_SCI_WORD_RE = /\b(?:with|across|placed|from|into|under|check|seal|jugs|meat|fridge|tape|hand|door|top|shelf|water|stone|fire|smoke|rope|bark|basket|phone|battery|power|line|river|weir|stairs|floor|wall|rust|label|wrap|frozen|thawed|warm|cool|dark|dry|wet|clean|cloth|bottle|blanket|cardboard|newspaper|mode|zone|safe|block|warn|call)\b/i;

export function isGenuineScientificName(val?: string): boolean {
  if (!val) return false;
  const trimmed = String(val).trim();
  if (!/^[A-Z][a-z]+\s+[a-z]+(?:\s+(?:var\.|subsp\.)?\s*[a-z]+)?$/.test(trimmed)) return false;
  if (FAKE_SCI_WORD_RE.test(trimmed)) return false;
  return true;
}

/**
 * 범례 텍스트 내 레거시 HUD 접두어(FIG. 01 //, STAGE 01:, [핵심], [공학 원리]) 정리
 */
export function cleanLegendLine(raw: string): string {
  return String(raw || '')
    .replace(/^(?:FIG\.?\s*\d+|PR-\d+\s*(?:OUTCOME|완성체))\s*\/\/\s*/i, '')
    .replace(/^STAGE\s*0?(\d+)\s*:\s*/i, '$1단계 · ')
    .replace(/^\[(?:핵심|공학 원리|과학 원리|원리)\]\s*/g, '')
    .trim();
}

/**
 * 인라인 볼드(**...**) 및 내부 링크([텍스트](/protocol-XX))를 편안한 산세리프 에디토리얼 HTML로 변환한다.
 */
export function highlightTechnicalTerms(text: string, locale: SupportedLocale = 'ko'): string {
  if (!text) return '';
  const safe = escapeHtml(text);
  const withLinks = safe.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, url) => {
    const safeUrl = isSafeHref(url) ? localizeInternalHref(url, locale) : '#';
    return `<a data-proto="crosslink" href="${safeUrl}" class="text-amber-300 hover:text-amber-200 underline decoration-amber-400/50 underline-offset-4 font-medium transition-colors">${label}</a>`;
  });
  return withLinks.replace(/\*\*(.*?)\*\*/g, (_match, p1) => {
    return `<strong class="text-[#f3f4f6] font-semibold">${p1}</strong>`;
  });
}

/**
 * 단계별 설명문 렌더링 (번호형 목록 → 깔끔한 산세리프 에디토리얼 리스트 / 일반 → 문단)
 */
export function formatStepDescription(
  description: string,
  stepIdx: number,
  locale: SupportedLocale = 'ko'
): string {
  const lines = String(description || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const isNumbered = lines.some((l) => /^(?:\d+[\.\)]|\(\d+\))\s+/.test(l));

  if (!isNumbered) {
    return `
      <p id="step-desc-${stepIdx}" data-proto-item="steps" data-proto-prop="description" data-index="${stepIdx}" class="text-[15.5px] sm:text-base text-[#d1d5db] leading-[1.85]">
        ${highlightTechnicalTerms(description, locale)}
      </p>
    `.trim();
  }

  let currentNum = 1;
  const itemsHtml = lines
    .map((line) => {
      const match = line.match(/^(?:\d+[\.\)]|\(\d+\))\s+(.*)$/);
      const content = match ? match[1] : line;
      const num = currentNum++;
      let actionTitle = '';
      let actionDetail = content;
      const titleMatch = content.match(/^\*\*([^*]+)\*\*:\s*(.*)$/);
      if (titleMatch) {
        actionTitle = titleMatch[1];
        actionDetail = titleMatch[2];
      }

      return `
      <li class="flex items-start gap-3">
        <span class="shrink-0 w-6 h-6 rounded-full bg-[#13161a] border border-[#2f3640] text-amber-300 text-xs font-bold flex items-center justify-center mt-0.5 tabular-nums">${num}</span>
        <div class="flex-1 text-[15px] sm:text-[15.5px] text-[#d1d5db] leading-[1.8]">
          ${actionTitle ? `<span class="font-semibold text-[#f3f4f6]">${escapeHtml(actionTitle)}:</span> ` : ''}
          <span>${highlightTechnicalTerms(actionDetail, locale)}</span>
        </div>
      </li>`.trim();
    })
    .join('\n');

  return `
    <ol id="step-desc-${stepIdx}" data-proto-item="steps" data-proto-prop="description" data-index="${stepIdx}" class="space-y-3.5">
      ${itemsHtml}
    </ol>
  `.trim();
}

/**
 * 현장 확인 사진 카드 렌더링 (가짜 영문 scientificName 및 HUD 라벨 완전 제외)
 */
export function renderFieldSpecsHtml(
  fieldSpecs: FieldIdentificationSpec[],
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const gridCols = fieldSpecs.length > 1 ? 'md:grid-cols-2' : '';
  const cards = fieldSpecs
    .map((spec) => {
      const showSci = isGenuineScientificName(spec.scientificName);
      const traitsHtml = (spec.traits || [])
        .map(
          (t) => `
            <div class="flex items-start gap-3 py-2 border-b border-[#1f242c] last:border-b-0 text-xs sm:text-[13px]">
              <span class="min-w-[76px] font-semibold text-amber-300 shrink-0">${escapeHtml(String(t.label || '').replace(/\//g, '·'))}</span>
              <span class="text-[#d1d5db] leading-relaxed">${highlightTechnicalTerms(t.value, locale)}</span>
            </div>`.trim()
        )
        .join('\n');

      const safeImgSrc = isSafeAssetFileName(spec.imageFileName) ? `/images/${spec.imageFileName}` : '';

      return `
        <figure class="rounded-lg bg-[#111315] border border-[#262b33] overflow-hidden flex flex-col">
          ${safeImgSrc ? `<div class="aspect-[16/9] w-full bg-[#0b0d10] overflow-hidden border-b border-[#262b33]"><img src="${safeImgSrc}" alt="${escapeHtml(spec.name)}" class="w-full h-full object-cover block select-none" loading="lazy" onerror="this.parentElement.style.display='none';" /></div>` : ''}
          <figcaption class="p-4 space-y-2.5 flex-1">
            <div class="flex items-baseline justify-between gap-2 flex-wrap">
              <div class="text-sm font-semibold text-[#f3f4f6]">
                ${escapeHtml(spec.name)}${showSci ? ` <span class="text-xs text-[#9ca3af] font-normal italic">(${escapeHtml(spec.scientificName!)})</span>` : ''}
              </div>
              ${spec.categoryTag ? `<span class="text-[11px] text-[#9ca3af] bg-[#181b20] border border-[#262b33] rounded-full px-2 py-0.5">${escapeHtml(spec.categoryTag)}</span>` : ''}
            </div>
            <div class="divide-y divide-[#1f242c]">${traitsHtml}</div>
            ${spec.fieldUse ? `<p class="text-xs text-[#9ca3af] pt-1"><span class="text-amber-300 font-semibold">${escapeHtml(ui.fieldSpecUseLabel)}:</span> ${escapeHtml(spec.fieldUse)}</p>` : ''}
          </figcaption>
        </figure>
      `.trim();
    })
    .join('\n');

  return `
    <div class="space-y-3 pt-4 border-t border-[#222730]">
      <div data-i18n="fieldSpecHeader" class="text-xs font-semibold text-[#9ca3af]">${escapeHtml(ui.fieldSpecHeader)}</div>
      <div class="grid grid-cols-1 ${gridCols} gap-3.5">${cards}</div>
    </div>
  `.trim();
}

/**
 * 도면 하단 번호형 범례 (Stitch Screen 2)
 */
export function renderDiagramLegendHtml(
  labels: string[] | undefined,
  attrBuilder: (lIdx: number) => string,
  maxWidthClass: string
): string {
  const safeLabels = Array.isArray(labels) ? labels : [];
  if (safeLabels.length === 0) return '';

  const rows: string[] = [];
  for (let lIdx = 0; lIdx < safeLabels.length; lIdx++) {
    const cleaned = cleanLegendLine(String(safeLabels[lIdx] || ''));
    if (!cleaned) continue;
    const escaped = escapeHtml(cleaned);
    if (lIdx === 0) {
      rows.push(`<div class="text-xs font-semibold text-[#f3f4f6] pb-1" ${attrBuilder(0)}>${escaped}</div>`);
    } else if (safeLabels.length > 1 && lIdx === safeLabels.length - 1) {
      rows.push(`<div class="rounded-lg bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-xs text-amber-200 leading-relaxed" ${attrBuilder(lIdx)}>${escaped}</div>`);
    } else {
      rows.push(
        `<div class="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#d1d5db] leading-snug"><span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-bold shrink-0 mt-0.5 tabular-nums">${lIdx}</span><span ${attrBuilder(lIdx)}>${escaped}</span></div>`
      );
    }
  }
  if (rows.length === 0) return '';
  return `<div class="${maxWidthClass} w-full rounded-lg bg-[#13161a] border border-[#222730] p-3.5 sm:p-4 space-y-2 text-left">${rows.join('')}</div>`;
}

export function renderStepCards(
  steps: ProtocolStep[],
  svgsMap: Record<string, string> = {},
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const cardsHtml = steps
    .map((step, idx) => {
      const stepNumInt = parseInt(String(step.stepNumber || idx + 1), 10) || idx + 1;
      const stepBadgeText = locale === 'ko' ? `${stepNumInt}단계` : `Step ${stepNumInt}`;
      const cleanTitle = stripRedundantStepPrefix(step.title);

      const rawSvg = (step.svgFileName && svgsMap[step.svgFileName]) || step.svgCode || '';
      const stepLabels = Array.isArray(step.svgLabels) ? step.svgLabels : [];
      let labelCounter = 0;
      const processedSvg = rawSvg.replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi, (_full, attrs: string, inner: string) => {
        const lIdx = labelCounter++;
        const cleanAttrs = attrs
          .replace(/\s*data-svg-step\s*=\s*["'][^"']*["']/gi, '')
          .replace(/\s*data-svg-label\s*=\s*["'][^"']*["']/gi, '');
        const localizedLabel = stepLabels[lIdx] !== undefined ? escapeHtml(String(stepLabels[lIdx])) : inner;
        return `<text data-svg-step="${idx}" data-svg-label="${lIdx}"${cleanAttrs}>${localizedLabel}</text>`;
      });

      let visualContent = '';
      if (step.imageFileName && isSafeAssetFileName(step.imageFileName)) {
        const legendHtml = renderDiagramLegendHtml(
          step.diagramLegend || step.svgLabels,
          (lIdx) => `data-svg-legend-step="${idx}" data-svg-legend-idx="${lIdx}"`,
          'w-full'
        );
        visualContent = `
          <div class="w-full flex flex-col items-center gap-3.5">
            <div class="w-full max-w-[460px] rounded-lg overflow-hidden border border-[#262b33] bg-[#0b0d10]">
              <img src="/images/${step.imageFileName}" width="800" height="800" alt="${escapeHtml(stepBadgeText)}: ${escapeHtml(cleanTitle)}" class="w-full aspect-square object-contain block select-none" loading="lazy" onerror="this.parentElement.style.display='none';" />
            </div>
            ${legendHtml}
          </div>
        `.trim();
      } else if (processedSvg) {
        visualContent = `<div class="w-full max-w-[420px] mx-auto [&>svg]:w-full [&>svg]:h-auto">${processedSvg}</div>`;
      }

      const cleanNote = cleanActionNoteText(step.actionNote);
      let deepDiveHtml = '';
      if (step.deepDive) {
        const hasFieldSpecs = Array.isArray(step.deepDive.fieldSpecs) && step.deepDive.fieldSpecs.length > 0;
        const fieldSpecsBlock = hasFieldSpecs
          ? `<div id="step-fieldspecs-${idx}">${renderFieldSpecsHtml(step.deepDive.fieldSpecs!, locale)}</div>`
          : '';

        const rawBadge = String(step.deepDive.badge || '').trim();
        const isAsciiUpperBadge = /^[A-Z0-9\s&/_\-:]+$/.test(rawBadge);
        const displayBadge =
          locale === 'ko' && (!rawBadge || isAsciiUpperBadge) ? ui.deepDiveFallbackBadge : rawBadge || ui.deepDiveFallbackBadge;

        deepDiveHtml = `
        <div class="rounded-lg bg-[#13161a] border border-[#262b33] p-4 sm:p-5 space-y-3 mt-2">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/25">${escapeHtml(displayBadge)}</span>
            <span class="text-sm font-semibold text-[#f3f4f6]">${escapeHtml(step.deepDive.title)}</span>
          </div>
          <p class="text-sm text-[#d1d5db] leading-[1.82]">${highlightTechnicalTerms(step.deepDive.text, locale)}</p>
          ${fieldSpecsBlock}
        </div>
        `.trim();
      }

      return `
    <article id="step-${escapeHtml(step.stepNumber)}" class="rounded-xl border border-[#262b33] bg-[#181b20] p-6 sm:p-7 space-y-5 scroll-mt-20">
      <div class="flex items-start gap-3">
        <span class="shrink-0 mt-0.5 px-2.5 py-1 rounded-md bg-amber-400 text-[#111315] font-bold text-xs whitespace-nowrap">${escapeHtml(stepBadgeText)}</span>
        <h3 id="step-title-${idx}" data-proto-item="steps" data-proto-prop="title" data-index="${idx}" class="text-lg sm:text-xl font-bold text-[#f3f4f6] leading-snug">
          ${escapeHtml(cleanTitle)}
        </h3>
      </div>

      ${visualContent ? `<div class="space-y-2"><div class="text-xs text-[#9ca3af] font-medium">${escapeHtml(ui.figurePrefix)} ${stepNumInt}</div>${visualContent}</div>` : ''}

      ${formatStepDescription(step.description, idx, locale)}

      ${cleanNote ? `
      <div class="rounded-r-lg border-l-2 border-amber-400 bg-[#13161a] px-4 py-3.5 space-y-1">
        <div data-i18n="stepNoteLabel" class="text-xs font-semibold text-amber-300">${escapeHtml(ui.stepNoteLabel)}</div>
        <div id="step-note-${idx}" data-proto-item="steps" data-proto-prop="actionNote" data-index="${idx}" class="text-sm text-[#d1d5db] leading-[1.78]">
          ${highlightTechnicalTerms(cleanNote, locale)}
        </div>
      </div>` : ''}

      ${deepDiveHtml}
    </article>
      `.trim();
    })
    .join('\n');

  return `
<section class="mb-6 space-y-5">
  <div class="flex items-center justify-between border-b border-[#262b33] pb-3">
    <h2 id="ui-procedure-title" data-i18n="procedureTitle" class="text-xl font-bold text-[#f3f4f6]">${escapeHtml(ui.procedureTitle)}</h2>
    <span class="text-xs text-[#9ca3af]">${locale === 'ko' ? `총 ${steps.length}단계` : `${steps.length} steps`}</span>
  </div>
  <div class="space-y-5">
    ${cardsHtml}
  </div>
</section>
  `.trim();
}
