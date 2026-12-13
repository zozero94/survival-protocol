import type { ProtocolStep, FieldIdentificationSpec } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { localizeInternalHref } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml, isSafeAssetFileName, isSafeHref } from '../../utils/sanitize.util.ts';

/**
 * 인라인 볼드(**...**), 중요 수치, 및 프로토콜 간 하이퍼텍스트 링크([텍스트](/protocol-XX))를
 * XSS 안전하게 하이라이트/크로스링크 HTML로 변환합니다.
 */
export function highlightTechnicalTerms(text: string, locale: SupportedLocale = 'ko'): string {
  if (!text) return '';
  const safe = escapeHtml(text);
  // 1. [링크 텍스트](/protocol-XX) 인라인 하이퍼텍스트 크로스링크 변환
  const withLinks = safe.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, url) => {
    const safeUrl = isSafeHref(url) ? localizeInternalHref(url, locale) : '#';
    return `<a data-proto="crosslink" href="${safeUrl}" class="inline-flex items-center gap-0.5 text-[#fde68a] font-mono font-bold underline decoration-[#fde68a]/60 underline-offset-4 bg-[#221f14] hover:bg-[#fde68a] hover:text-black px-1.5 py-0.5 border border-[#4a3b1a] transition-colors">${label} ↗</a>`;
  });

  // 2. **...** 마크다운 볼드 파싱
  return withLinks.replace(/\*\*(.*?)\*\*/g, (_match, p1) => {
    // 숫자나 측정 단위(cm, mm, 분, 방울, kg, ℃, 리터, 컵 등)가 포함된 경우 테크니컬 옐로우(#fde68a) 하이라이트 (L은 대문자 단독 단위만 매칭)
    const isMetric = /\d+|cm|mm|kg|℃|도|분|초|방울|리터|ml|컵/i.test(p1) || /(?:^|[^a-zA-Z])L(?:$|[^a-zA-Z])/.test(p1);
    if (isMetric) {
      return `<strong data-proto="highlight" class="text-[#fde68a] font-mono font-bold bg-[#221f14] px-1 py-0.5 border border-[#4a3b1a] select-text">${p1}</strong>`;
    }
    return `<strong data-proto="highlight" class="text-white font-bold bg-[#262626] px-1 py-0.5 border border-[#383838] select-text">${p1}</strong>`;
  });
}

/**
 * 스텝 설명(description)을 감지하여,
 * 번호형 리스트(1. 2. 3...)인 경우 Stitch 다크 브루탈리즘 마이크로 액션 체크리스트 카드로,
 * 일반 서술형인 경우 하이라이트 문단으로 변환합니다.
 */
export function formatStepDescription(
  description: string,
  stepIdx: number,
  locale: SupportedLocale = 'ko'
): string {
  const lines = description
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  const isNumbered = lines.some(l => /^(?:\d+[\.\)]|\(\d+\))\s+/.test(l));

  if (!isNumbered) {
    return `
      <p id="step-desc-${stepIdx}" data-proto-item="steps" data-proto-prop="description" data-index="${stepIdx}" class="text-sm sm:text-base text-[#d1d1d1] leading-[1.75] font-body">
        ${highlightTechnicalTerms(description, locale)}
      </p>
    `.trim();
  }

  // 번호형 체크리스트 아이템 렌더링
  let currentNum = 1;
  const itemsHtml = lines.map((line) => {
    const match = line.match(/^(?:\d+[\.\)]|\(\d+\))\s+(.*)$/);
    const content = match ? match[1] : line;

    // "01", "02" 2자리 모노스페이스 인덱스
    const numStr = String(currentNum++).padStart(2, '0');

    // **타이틀**: 상세 내용 분리 시도
    let actionTitle = '';
    let actionDetail = content;
    const titleMatch = content.match(/^\*\*([^*]+)\*\*:\s*(.*)$/);
    if (titleMatch) {
      actionTitle = titleMatch[1];
      actionDetail = titleMatch[2];
    }

    return `
      <div class="bg-[#121212] border border-[#262626] hover:border-[#383838] p-3 sm:p-3.5 flex items-start space-x-3 transition-colors">
        <span class="text-[#fde68a] font-mono font-bold text-xs bg-[#080808] px-2 py-0.5 border border-[#383838] select-none flex-shrink-0 mt-0.5">
          ${numStr}
        </span>
        <div class="flex-1 text-xs sm:text-sm leading-relaxed space-y-0.5">
          ${actionTitle ? `<div data-proto-item="steps" data-proto-prop="actionTitle" class="text-white font-bold tracking-tight font-sans">${escapeHtml(actionTitle)}</div>` : ''}
          <div data-proto-item="steps" data-proto-prop="actionDetail" class="text-[#cfcfcf] font-sans leading-relaxed">${highlightTechnicalTerms(actionDetail, locale)}</div>
        </div>
      </div>
    `.trim();
  }).join('\n');

  return `
    <div id="step-desc-${stepIdx}" data-proto-item="steps" data-proto-prop="description" data-index="${stepIdx}" class="space-y-2.5 font-mono">
      ${itemsHtml}
    </div>
  `.trim();
}

/**
 * 야전 수종/자원 육안 식별 스펙 모듈 렌더링
 */
export function renderFieldSpecsHtml(
  fieldSpecs: FieldIdentificationSpec[],
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const gridCols = fieldSpecs.length > 1 ? 'md:grid-cols-2' : '';
  const cards = fieldSpecs
    .map((spec, sIdx) => {
      const dotColor = sIdx % 2 === 0 ? 'bg-[#f59e0b]' : 'bg-[#22c55e]';
      const traitsHtml = (spec.traits || [])
        .map(
          (t) => `
            <div class="border border-[#262626] bg-[#0f0f0f] p-2 flex items-start gap-2">
              <div data-proto="fieldSpec" class="min-w-[68px] text-[10px] font-bold font-mono text-[#fde68a] bg-[#1a1a1a] px-1.5 py-0.5 border border-[#333] text-center shrink-0">
                ${escapeHtml(t.label)}
              </div>
              <div data-proto="fieldSpec" class="text-[11px] sm:text-xs text-[#dedede] leading-snug font-sans">
                ${highlightTechnicalTerms(t.value, locale)}
              </div>
            </div>
          `.trim()
        )
        .join('\n');

      const useBlock = spec.fieldUse
        ? `
        <div class="mx-2.5 mb-2.5 p-2 bg-[#121212] border border-[#262626] text-[11px] text-[#aaa] font-mono flex items-center justify-between gap-2 flex-wrap">
          <span data-i18n="fieldSpecUseLabel" class="text-[#fde68a] font-bold shrink-0">${escapeHtml(ui.fieldSpecUseLabel)}</span>
          <span data-proto="fieldSpec" class="text-white font-semibold font-sans text-[11px]">${escapeHtml(spec.fieldUse)}</span>
        </div>
        `.trim()
        : '';

      const safeImgSrc = isSafeAssetFileName(spec.imageFileName) ? `/images/${spec.imageFileName}` : '';

      return `
        <article class="bg-[#0b0b0b] border border-[#333] flex flex-col justify-between">
          <div>
            <div class="bg-[#141414] px-3 py-2 border-b border-[#2e2e2e] flex items-center justify-between flex-wrap gap-1">
              <div class="flex items-center gap-2">
                <span aria-hidden="true" class="w-2 h-2 ${dotColor} inline-block"></span>
                <span data-proto="fieldSpec" class="text-white font-bold text-xs sm:text-sm tracking-wide font-sans">${escapeHtml(spec.name)}</span>
                ${spec.scientificName ? `<span class="text-[11px] text-[#fde68a] font-mono font-normal">(${escapeHtml(spec.scientificName)})</span>` : ''}
              </div>
              ${spec.categoryTag ? `<span data-proto="fieldSpec" class="text-[10px] bg-[#222] text-[#bbb] px-1.5 py-0.5 border border-[#444] font-mono">${escapeHtml(spec.categoryTag)}</span>` : ''}
            </div>

            <div class="p-2.5 bg-[#080808] border-b border-[#222]">
              <div class="relative border border-[#383838] aspect-[16/9] w-full bg-black overflow-hidden">
                ${safeImgSrc ? `<img src="${safeImgSrc}" alt="${escapeHtml(spec.name)}" class="w-full h-full object-cover contrast-110 select-none" loading="lazy" onerror="this.parentElement.parentElement.style.display='none';" />` : ''}
              </div>
            </div>

            <div class="p-2.5 space-y-1.5">
              <div data-i18n="fieldSpecGridTitle" class="text-[10px] text-neutral-400 font-bold tracking-wider mb-1 font-mono">${escapeHtml(ui.fieldSpecGridTitle)}</div>
              ${traitsHtml}
            </div>
          </div>
          ${useBlock}
        </article>
      `.trim();
    })
    .join('\n');

  return `
    <div class="flex items-center justify-between mb-2.5 font-mono text-[10px] text-neutral-400">
      <span data-i18n="fieldSpecHeader" class="bg-[#1f1f1f] text-[#fde68a] border border-[#fde68a]/40 px-2 py-0.5 font-bold tracking-wider">${escapeHtml(ui.fieldSpecHeader)}</span>
    </div>
    <div class="grid grid-cols-1 ${gridCols} gap-3.5">
      ${cards}
    </div>
  `.trim();
}

/**
 * [Presentational Component]
 * 단계별 도면(1:1 SVG Blueprint) 및 실행 지침 카드 컴포넌트 (Stitch Technical Blueprint Card)
 * 선언적 data-proto-item 및 data-i18n 속성 100% 탑재
 */
/**
 * Option A 도면 하단 7개국어 HTML 범례 컨테이너 생성 공용 헬퍼
 * 인덱스 0(헤더), 중간(원형 넘버링 1..N 호출 배지), 마지막(핵심 요약 앰버 배지)을 일관되게 렌더링
 */
export function renderDiagramLegendHtml(
  labels: string[] | undefined,
  attrBuilder: (lIdx: number) => string,
  maxWidthClass: string
): string {
  const safeLabels = Array.isArray(labels) ? labels : [];
  if (safeLabels.length === 0) return '';
  return `<div class="${maxWidthClass} w-full space-y-1.5 font-mono text-left">${safeLabels
    .map((lbl, lIdx) => {
      const escaped = String(lbl)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      if (lIdx === 0) {
        return `<div class="px-2.5 py-1.5 bg-[#18181b] border border-[#3f3f46] text-[#f4f4f5] text-[11px] font-bold" ${attrBuilder(0)}>${escaped}</div>`;
      }
      if (safeLabels.length > 1 && lIdx === safeLabels.length - 1) {
        return `<div class="px-2.5 py-1.5 bg-[#1b160a] border border-[#f59e0b]/45 text-[#fde68a] text-[11px] font-bold" ${attrBuilder(lIdx)}>${escaped}</div>`;
      }
      return `<div class="px-2.5 py-1.5 bg-[#141414] border border-[#2a2a2a] flex items-start gap-2 text-[11px] text-[#cbd5e1] leading-snug"><span class="inline-flex items-center justify-center w-4 h-4 rounded-full border border-[#22d3ee]/80 bg-[#22d3ee]/15 text-[#22d3ee] text-[10px] font-bold shrink-0 mt-0.5">${lIdx}</span><span ${attrBuilder(lIdx)}>${escaped}</span></div>`;
    })
    .join('')}</div>`;
}

export function renderStepCards(
  steps: ProtocolStep[],
  svgsMap: Record<string, string> = {},
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const cardsHtml = steps
    .map((step, idx) => {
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
          'max-w-[460px]'
        );
        visualContent = `
          <div class="w-full flex flex-col items-center gap-3">
            <img src="/images/${step.imageFileName}" width="800" height="800" alt="STEP ${escapeHtml(step.stepNumber)}: ${escapeHtml(String(step.title || ''))}" class="max-w-[460px] w-full aspect-square border border-[#333] bg-[#0b0d10] shadow-md object-contain select-none" loading="lazy" onerror="this.style.display='none'; if(this.nextElementSibling){this.nextElementSibling.style.display='flex';} if(this.nextElementSibling && this.nextElementSibling.nextElementSibling){this.nextElementSibling.nextElementSibling.style.display='none';}" />
            ${processedSvg ? `<div style="display:none;" class="w-full items-center justify-center [&>svg]:max-w-[420px] [&>svg]:w-full [&>svg]:h-auto">${processedSvg}</div>` : '<div style="display:none;"></div>'}
            ${legendHtml}
          </div>
        `.trim();
      } else {
        visualContent = processedSvg;
      }

      // Stitch 자문 기반: TECHNICAL DEEP DIVE // FIELD PRINCIPLE 추가 정보란 + 야전 수종/자원 육안 식별 스펙 모듈
      let deepDiveHtml = '';
      if (step.deepDive) {
        const hasFieldSpecs = Array.isArray(step.deepDive.fieldSpecs) && step.deepDive.fieldSpecs.length > 0;
        const fieldSpecsBlock = hasFieldSpecs
          ? `
          <div id="step-fieldspecs-${idx}" data-proto-item="steps" data-proto-prop="fieldSpecs" data-index="${idx}" class="mt-3.5 pt-3 border-t border-[#262626]">
            ${renderFieldSpecsHtml(step.deepDive.fieldSpecs!, locale)}
          </div>
          `.trim()
          : '';

        deepDiveHtml = `
        <section class="border border-[#383838] bg-[#0a0a0a] p-3.5 sm:p-4 font-mono text-xs mt-3 relative">
          <div class="flex items-center justify-between border-b border-[#262626] pb-2 mb-2.5">
            <div class="flex items-center space-x-2">
              <span aria-hidden="true" class="w-1.5 h-3.5 bg-[#fde68a] inline-block"></span>
              <span data-i18n="fieldDeepDiveHeader" class="font-bold text-[#fde68a] tracking-wider text-[11px] sm:text-xs">
                ${escapeHtml(ui.fieldDeepDiveHeader)}
              </span>
            </div>
            <span data-proto-item="steps" data-proto-prop="deepDiveBadge" data-index="${idx}" class="text-[10px] text-neutral-400 bg-[#141414] px-1.5 py-0.5 border border-[#262626]">
              ${escapeHtml(step.deepDive.badge || ui.deepDiveFallbackBadge)}
            </span>
          </div>
          <div class="space-y-1 font-sans">
            <div data-proto-item="steps" data-proto-prop="deepDiveTitle" data-index="${idx}" class="text-white font-bold text-xs sm:text-sm mb-1">${escapeHtml(step.deepDive.title)}</div>
            <p data-proto-item="steps" data-proto-prop="deepDiveText" data-index="${idx}" class="text-[#a3a3a3] text-xs leading-relaxed font-sans">${highlightTechnicalTerms(step.deepDive.text, locale)}</p>
          </div>
          ${fieldSpecsBlock}
        </section>
        `.trim();
      }

      return `
    <article id="step-${escapeHtml(step.stepNumber)}" class="border border-[#333] bg-[#1c1b1b] overflow-hidden mb-6 scroll-mt-16">
      <!-- 1. Technical Vector Blueprint / Visual Frame (FIG 01~03) -->
      <div class="bg-[#111111] border-b border-[#2d2d2d] p-4 text-white">
        <div class="flex items-center justify-between font-mono text-[10px] text-[#a3a3a3] mb-2">
          <span class="border border-[#444] px-1.5 py-0.5 text-white bg-black">
            <span data-i18n="figurePrefix">${escapeHtml(ui.figurePrefix)}</span>. ${escapeHtml(step.stepNumber)} // ${step.imageFileName ? 'TECHNICAL DIAGRAM' : `<span data-i18n="diagramLabel">${escapeHtml(ui.diagramLabel)}</span>`}
          </span>
        </div>
        <div class="w-full flex items-center justify-center py-3 min-h-[190px] [&>svg]:max-w-[420px] [&>svg]:w-full [&>svg]:h-auto">
          ${visualContent}
        </div>
      </div>

      <!-- 2. Step Instructions & Field Callout -->
      <div class="p-5 sm:p-6 space-y-3">
        <div class="flex items-center gap-2.5">
          <span class="bg-white text-black font-mono font-bold text-xs px-2 py-0.5 tracking-wider">STEP ${step.stepNumber}</span>
          <h3 id="step-title-${idx}" data-proto-item="steps" data-proto-prop="title" data-index="${idx}" class="font-title font-bold text-base sm:text-xl text-white tracking-tight">
            ${escapeHtml(step.title)}
          </h3>
        </div>
        
        ${formatStepDescription(step.description, idx, locale)}

        <!-- Monospace Field Note Callout -->
        <div class="border border-[#383838] bg-[#141414] p-3 sm:p-3.5 font-mono text-xs sm:text-sm text-[#bbb] flex gap-2.5 items-start mt-2">
          <span class="text-white font-bold select-none shrink-0">[<span data-i18n="stepNoteLabel">${escapeHtml(ui.stepNoteLabel)}</span>]</span>
          <div id="step-note-${idx}" data-proto-item="steps" data-proto-prop="actionNote" data-index="${idx}" class="flex-1 leading-relaxed">
            ${highlightTechnicalTerms(step.actionNote, locale)}
          </div>
        </div>

        ${deepDiveHtml}
      </div>
    </article>
      `.trim();
    })
    .join('\n');

  return `
<section class="mb-6 space-y-4">
  <div class="flex items-center justify-between border-b border-[#333] pb-2 font-mono text-xs">
    <h2 id="ui-procedure-title" data-i18n="procedureTitle" class="text-white font-bold tracking-wider">${escapeHtml(ui.procedureTitle)}</h2>
    <span class="text-[11px] text-[#a3a3a3]">1 ~ ${steps.length} <span data-i18n="stepsFlow">${escapeHtml(ui.stepsFlow)}</span></span>
  </div>
  <div>
    ${cardsHtml}
  </div>
</section>
  `.trim();
}
