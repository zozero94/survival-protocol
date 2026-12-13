import type { Protocol, ProtocolCategory } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { highlightTechnicalTerms } from '../protocol/StepCard.ts';

const DEFAULT_SVGS: Record<ProtocolCategory, string> = {
  FOOD: `<svg class="shrink-0 mt-0.5 text-white" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="24" cy="18" rx="14" ry="4" stroke-width="1.8"></ellipse><path d="M10 18C10 27 15 33 24 33C33 33 38 27 38 18" stroke-width="2"></path><ellipse cx="11" cy="38" rx="5" ry="3" stroke-width="1.6"></ellipse><ellipse cx="24" cy="40" rx="6" ry="3" stroke-width="1.6"></ellipse><ellipse cx="37" cy="38" rx="5" ry="3" stroke-width="1.6"></ellipse></svg>`,
  SHELTER: `<svg class="shrink-0 mt-0.5 text-white" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M24 6L6 38H42L24 6Z" stroke-width="2"></path><line x1="24" y1="6" x2="24" y2="38" stroke-width="1.5"></line><line x1="15" y1="22" x2="33" y2="22" stroke-width="1.2"></line><path d="M18 38V30H30V38" stroke-width="1.5"></path></svg>`,
  TOOLS: `<svg class="shrink-0 mt-0.5 text-white" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 38L12 32C15 29 17 30 20 27L26 21C29 18 31 19 34 16L42 8" stroke-width="2.2"></path><path d="M9 41L15 35C18 32 20 33 23 30L29 24C32 21 34 22 37 19L45 11" stroke-width="2.2"></path><line x1="9" y1="35" x2="12" y2="38" stroke-width="1.2"></line><line x1="16" y1="28" x2="19" y2="31" stroke-width="1.2"></line><line x1="23" y1="20" x2="26" y2="23" stroke-width="1.2"></line></svg>`,
  MATERIALS: `<svg class="shrink-0 mt-0.5 text-white" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12 L12 32 H28 L32 12 H8 Z" stroke-width="1.6"></path><path d="M12 24 C16 26 24 26 28 24" stroke-dasharray="2 1.5" stroke-width="1.2"></path><circle cx="20" cy="18" r="2.5" stroke-width="1.4"></circle><path d="M18 10 L20 6 L22 10 Z" fill="currentColor"></path><line x1="14" y1="36" x2="16" y2="34" stroke-width="1.5"></line><line x1="20" y1="36" x2="20" y2="33" stroke-width="1.5"></line><line x1="26" y1="36" x2="24" y2="34" stroke-width="1.5"></line><circle cx="16" cy="28" r="1" fill="currentColor"></circle><circle cx="24" cy="28" r="1" fill="currentColor"></circle><circle cx="20" cy="29" r="1" fill="currentColor"></circle></svg>`,
  MEDICINE: `<svg class="shrink-0 mt-0.5 text-white" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 38L18 26L30 14" stroke-width="2.2"></path><path d="M23 27C21 31 21 35 25 39C29 39 30 35 27 31C25 28 24 26 23 27Z" stroke-width="1.6"></path><rect x="30" y="26" width="14" height="14" stroke-width="1.2" stroke-dasharray="2 1.5"></rect><path d="M37 29V37M33 33H41" stroke-width="2"></path></svg>`,
};

const WATER_ICON_SVG = `<svg class="shrink-0 mt-0.5 text-white" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6H34M16 6L18 20L21 34L24 38L27 34L30 20L32 6" stroke-width="1.8"></path><path d="M17.5 11H30.5M19 15H29M20 19H28" stroke-width="1.2" stroke-dasharray="1 2" opacity="0.7"></path><circle cx="21" cy="13" r="1" fill="currentColor"></circle><circle cx="24" cy="14" r="1.2" fill="currentColor"></circle><circle cx="27" cy="12.5" r="0.9" fill="currentColor"></circle><circle cx="23" cy="17" r="1" fill="currentColor"></circle><line x1="18.2" y1="20" x2="29.8" y2="20" stroke-width="1.5"></line><path d="M19.5 24H28.5M20 27H28M20.8 30H27.2" stroke-width="1" opacity="0.8"></path><line x1="21" y1="34" x2="27" y2="34" stroke-width="1.5"></line><circle cx="24" cy="42" r="1.5" fill="currentColor"></circle><path d="M24 40V38" stroke-width="1.5"></path></svg>`;

const FIRE_ICON_SVG = `<svg class="shrink-0 mt-0.5 text-white" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12C14 8 28 8 38 18" stroke-width="2.2"></path><path d="M9 12L37 18" stroke-width="1.2" stroke-dasharray="3 1.5"></path><rect x="22" y="8" width="6" height="28" rx="1" stroke-width="1.6"></rect><line x1="25" y1="8" x2="25" y2="36" stroke-width="1" opacity="0.6"></line><path d="M19 6H31V9H19Z" stroke-width="1.5"></path><rect x="12" y="36" width="26" height="6" stroke-width="1.8"></rect><path d="M23 36L25 39L27 36" stroke-width="1.5"></path></svg>`;

const PROTOCOL_ICON_OVERRIDES: Record<string, string> = {
  'PR-01': WATER_ICON_SVG,
  'PR-20': WATER_ICON_SVG,
  'PR-02': FIRE_ICON_SVG,
  'PR-12': FIRE_ICON_SVG,
  'PR-16': `<svg class="shrink-0 mt-0.5 text-white" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10 L10 34 H30 L34 10 H6 Z" stroke-dasharray="2 1" stroke-width="1.5"></path><path d="M12 12 L15 30 H25 L28 12 H12 Z" stroke-width="1.5"></path><line x1="8" x2="13" y1="20" y2="20" stroke-width="1"></line><line x1="27" x2="32" y1="20" y2="20" stroke-width="1"></line><line x1="10" x2="14" y1="26" y2="26" stroke-width="1"></line><line x1="26" x2="30" y1="26" y2="26" stroke-width="1"></line><path d="M16 6 L16 3 M20 7 L20 2 M24 6 L24 3" stroke-width="1.2"></path><circle cx="20" cy="21" r="1.5" fill="currentColor"></circle></svg>`,
};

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
 * 40×40 정밀 인라인 벡터 도면 + 헤더 레일 + 재료 칩 + 직관적 제목 + 업로드 날짜
 */
export function renderProtocolCard(protocol: Protocol, locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const catKey = `cat_${protocol.category}` as keyof typeof ui;
  const categoryLabel = (ui[catKey] as string) || `[${protocol.category}]`;
  const iconSvg =
    protocol.iconSvg ||
    PROTOCOL_ICON_OVERRIDES[protocol.protocolId] ||
    DEFAULT_SVGS[protocol.category] ||
    DEFAULT_SVGS.FOOD;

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

  <!-- 메인 본문: 인라인 정밀 SVG 도면 + 행동 중심 대제목 -->
  <div class="flex gap-3 sm:gap-4 items-start py-1">
    <div aria-hidden="true" class="shrink-0 p-1.5 bg-black border border-neutral-800">
      ${iconSvg}
    </div>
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
