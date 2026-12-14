import type { Protocol } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml, isSafeAssetFileName } from '../../utils/sanitize.util.ts';
import { CATEGORY_CARD_FALLBACK_ICONS } from '../icons.ts';
import { highlightTechnicalTerms } from '../protocol/StepCard.ts';

function formatDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(kst.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

/**
 * [Presentational Component]
 * 단일 프로토콜 피드 카드 컴포넌트 (Stitch 디자인 1:1 완벽 이식 + 7개국어 선언적 바인딩)
 * 주제별 고유 WebP 아이콘(prXX-icon.webp 우선) / 폴백 택티컬 SVG + 헤더 레일 + 재료 칩 + 직관적 제목 + 업로드 날짜
 */
export function renderProtocolCard(protocol: Protocol, locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const catKey = `cat_${protocol.category}` as keyof typeof ui;
  const categoryLabel = (ui[catKey] as string) || `[${protocol.category}]`;
  const safeIconFile =
    isSafeAssetFileName(protocol.iconFileName) && /\.(?:webp|png|svg)$/i.test(protocol.iconFileName!)
      ? protocol.iconFileName!
      : '';
  const iconBoxHtml = safeIconFile
    ? `<div aria-hidden="true" class="shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-[#0b0d10] border border-neutral-700 group-hover:border-[#fde68a]/70 transition-colors overflow-hidden"><img src="/images/${escapeHtml(safeIconFile)}" alt="" width="56" height="56" loading="lazy" decoding="async" class="w-full h-full object-cover block" /></div>`
    : `<div aria-hidden="true" class="shrink-0 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-[#0b0d10] border border-neutral-800 group-hover:border-neutral-600 transition-colors">${
        protocol.iconSvg || CATEGORY_CARD_FALLBACK_ICONS[protocol.category] || CATEGORY_CARD_FALLBACK_ICONS.FOOD
      }</div>`;

  const threatBadge =
    protocol.threatLevel === 'CRITICAL'
      ? `<span data-i18n="threat_CRITICAL" class="bg-red-950/80 border border-red-600 text-red-400 px-2 py-0.5 uppercase tracking-widest font-bold">${escapeHtml(ui.threat_CRITICAL)}</span>`
      : protocol.threatLevel === 'HIGH'
      ? `<span data-i18n="threat_HIGH" class="bg-amber-950/80 border border-amber-600 text-amber-400 px-2 py-0.5 uppercase tracking-widest font-bold">${escapeHtml(ui.threat_HIGH)}</span>`
      : `<span data-i18n="threat_MODERATE" class="bg-neutral-900 border border-neutral-700 text-neutral-300 px-2 py-0.5 uppercase tracking-widest font-bold">${escapeHtml(ui.threat_MODERATE)}</span>`;

  const materialsHtml = (protocol.materials || [])
    .slice(0, 3)
    .map((m, idx) => {
      const shortChip = m.name.replace(/\s*\(.*?\)\s*/g, '').trim();
      return `<span data-card-mat="${escapeHtml(protocol.protocolId)}" data-mat-idx="${idx}" class="font-mono text-xs text-neutral-300 bg-neutral-900 border border-neutral-800 px-1.5 py-0.5">[${escapeHtml(shortChip)}]</span>`;
    })
    .join('');

  const num = protocol.protocolId.replace(/[^0-9]/g, '').padStart(2, '0') || '01';
  const detailLink = getLocalizedPath(`/protocol-${num}`, locale);
  const dateStr = formatDate(protocol.createdAt);
  const dateHtml = dateStr
    ? `<span aria-hidden="true" class="text-neutral-600">/</span><span data-card-date="${escapeHtml(protocol.protocolId)}" class="text-neutral-400 font-mono text-[11px]">${escapeHtml(dateStr)}</span>`
    : '';

  return `
<article class="bg-[#1c1b1b] border border-neutral-800 hover:border-neutral-500 p-4 sm:p-5 flex flex-col gap-3 transition-colors group cursor-pointer" data-protocol-card="${escapeHtml(protocol.protocolId)}" data-protocol-href="${detailLink}" data-category="${escapeHtml(protocol.category)}" data-created-at="${escapeHtml(protocol.createdAt || '')}" data-views="0" data-likes="0" data-comments="0">
  <!-- 상단 헤더 레일 -->
  <div class="flex items-center justify-between gap-2 flex-wrap font-mono text-xs pb-1.5 border-b border-neutral-800/80">
    <div class="flex items-center gap-2 flex-wrap">
      <span data-i18n="cat_${escapeHtml(protocol.category)}" class="text-neutral-400 font-bold">${escapeHtml(categoryLabel)}</span>
      ${dateHtml}
      <span aria-hidden="true" class="text-neutral-600 hidden sm:inline">/</span>
      <div class="flex items-center gap-2 font-mono text-[11px] text-neutral-400 group-hover:text-neutral-300 transition-colors">
        <span class="flex items-center gap-1" title="${escapeHtml(ui.metricViews)}">
          <svg class="w-3 h-3 text-neutral-500 group-hover:text-neutral-300 transition-colors shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          <span class="sr-only" data-i18n="metricViews">${escapeHtml(ui.metricViews)}</span>
          <span data-feed-views="${escapeHtml(protocol.protocolId)}" class="tabular-nums">-</span>
        </span>
        <span aria-hidden="true" class="text-neutral-700 text-[10px]">|</span>
        <span class="flex items-center gap-1" title="${escapeHtml(ui.metricLikes)}">
          <svg class="w-3 h-3 text-neutral-500 group-hover:text-neutral-300 transition-colors shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
          <span class="sr-only" data-i18n="metricLikes">${escapeHtml(ui.metricLikes)}</span>
          <span data-feed-likes="${escapeHtml(protocol.protocolId)}" class="tabular-nums">0</span>
        </span>
        <span aria-hidden="true" class="text-neutral-700 text-[10px]">|</span>
        <span class="flex items-center gap-1" title="${escapeHtml(ui.metricComments)}">
          <svg class="w-3 h-3 text-neutral-500 group-hover:text-neutral-300 transition-colors shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span class="sr-only" data-i18n="metricComments">${escapeHtml(ui.metricComments)}</span>
          <span data-feed-comments="${escapeHtml(protocol.protocolId)}" class="tabular-nums">0</span>
        </span>
      </div>
    </div>
    ${threatBadge}
  </div>

  <!-- 메인 본문: 주제별 고유 WebP 아이콘(또는 택티컬 SVG 폴백) + 행동 중심 대제목 -->
  <div class="flex gap-3 sm:gap-4 items-start py-1">
    ${iconBoxHtml}
    <div class="flex flex-col flex-1 min-w-0">
      <h2 class="text-base sm:text-lg md:text-xl font-bold font-mono text-white group-hover:underline underline-offset-4 tracking-tight leading-snug">
        <a href="${detailLink}" data-card-title="${escapeHtml(protocol.protocolId)}" class="block focus:outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a]">
          ${escapeHtml(protocol.title)}
        </a>
      </h2>
      <p data-card-summary="${protocol.protocolId}" class="text-neutral-400 text-xs sm:text-sm mt-1.5 line-clamp-2 leading-relaxed">
        ${highlightTechnicalTerms(protocol.summary, locale)}
      </p>
    </div>
  </div>

  <!-- 하단 메타데이터 스탬프 & 바로가기 -->
  <div class="pt-2 border-t border-neutral-800 flex items-center justify-between font-mono text-xs">
    <div class="flex items-center gap-1.5 flex-wrap">
      ${materialsHtml}
    </div>
    <a href="${detailLink}" tabindex="-1" aria-hidden="true" data-i18n="readProtocolBtn" class="text-white font-bold group-hover:translate-x-1 transition-transform uppercase tracking-wider shrink-0 flex items-center gap-1">
      ${escapeHtml(ui.readProtocolBtn)}
    </a>
  </div>
</article>
  `.trim();
}
