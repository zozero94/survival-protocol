import type { FeedCatalogItem, Protocol } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { SeoService } from '../../services/seo.service.ts';
import { escapeHtml, isSafeAssetFileName } from '../../utils/sanitize.util.ts';
import { CATEGORY_CARD_FALLBACK_ICONS } from '../icons.ts';

export function formatCardDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(kst.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

export function buildFeedCatalogItem(
  protocol: Protocol,
  locale: SupportedLocale = 'ko'
): FeedCatalogItem {
  const safeIconFile =
    isSafeAssetFileName(protocol.iconFileName) && /\.(?:webp|png|svg)$/i.test(protocol.iconFileName!)
      ? protocol.iconFileName!
      : undefined;
  const materials = (protocol.materials || []).slice(0, 3).map((m) => {
    const shortChip = m.name.replace(/\s*\(.*?\)\s*/g, '').trim();
    return shortChip.length > 18 ? `${shortChip.slice(0, 18)}…` : shortChip;
  });
  const digits = protocol.protocolId.replace(/[^0-9]/g, '');
  const numPadded = digits.padStart(2, '0') || '01';
  const num = parseInt(digits || '0', 10) || 0;
  const createdAt = protocol.createdAt || '';
  const parsedMs = createdAt ? Date.parse(createdAt) : 0;
  const createdMs = Number.isFinite(parsedMs) ? parsedMs : 0;

  const item: FeedCatalogItem = {
    id: protocol.protocolId,
    num,
    category: protocol.category,
    title: protocol.title,
    summary: SeoService.truncateMetaDescription(SeoService.stripMarkdown(protocol.summary), 130),
    threatLevel: protocol.threatLevel,
    materials,
    createdAt,
    createdMs,
    dateStr: formatCardDate(protocol.createdAt),
    href: getLocalizedPath(`/protocol-${numPadded}`, locale),
  };
  if (safeIconFile) {
    item.iconFileName = safeIconFile;
  }
  return item;
}

/**
 * [Presentational Component]
 * 에디토리얼 가이드 목록 카드 (Stitch Screen 1 & Screen 3)
 * - 기존 프로토콜별 전용 아이콘(prXX-icon.webp) 및 벡터 폴백 유지
 * - Firebase 텔레메트리(조회/추천/댓글) 실시간 바인딩 속성 보존
 */
export function renderProtocolCard(protocol: Protocol, locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const item = buildFeedCatalogItem(protocol, locale);
  const catKey = `cat_${item.category}` as keyof typeof ui;
  const categoryLabel = (ui[catKey] as string) || item.category;
  const iconBoxHtml = item.iconFileName
    ? `<div aria-hidden="true" class="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-[#0b0d10] border border-[#262b33] overflow-hidden"><img src="/images/${escapeHtml(item.iconFileName)}" alt="" width="56" height="56" loading="lazy" decoding="async" class="w-full h-full object-cover block" /></div>`
    : `<div aria-hidden="true" class="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center bg-[#13161a] border border-[#262b33]">${
        protocol.iconSvg || CATEGORY_CARD_FALLBACK_ICONS[item.category] || CATEGORY_CARD_FALLBACK_ICONS.FOOD
      }</div>`;

  const threatBadge =
    item.threatLevel === 'CRITICAL'
      ? `<span data-i18n="threat_CRITICAL" class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/15 border border-red-500/30 text-red-300">${escapeHtml(ui.threat_CRITICAL)}</span>`
      : item.threatLevel === 'HIGH'
      ? `<span data-i18n="threat_HIGH" class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">${escapeHtml(ui.threat_HIGH)}</span>`
      : `<span data-i18n="threat_MODERATE" class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#13161a] border border-[#262b33] text-[#9ca3af]">${escapeHtml(ui.threat_MODERATE)}</span>`;

  const materialsHtml = item.materials
    .map((clipped) => `<span class="text-xs text-[#9ca3af] bg-[#13161a] border border-[#262b33] rounded-md px-2 py-0.5">${escapeHtml(clipped)}</span>`)
    .join('');

  const detailLink = item.href;
  const dateStr = item.dateStr;
  const cleanSummary = item.summary;
  const pid = escapeHtml(item.id);

  return `
<article class="rounded-xl bg-[#181b20] border border-[#262b33] hover:border-[#3f4754] p-5 flex flex-col gap-3.5 transition-colors group cursor-pointer" data-protocol-card="${pid}" data-protocol-href="${detailLink}" data-category="${escapeHtml(item.category)}" data-created-at="${escapeHtml(item.createdAt)}" data-views="0" data-likes="0" data-comments="0">
  <div class="flex items-start gap-4">
    ${iconBoxHtml}
    <div class="flex-1 min-w-0 space-y-2">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2 text-xs text-[#9ca3af] flex-wrap">
          <span data-i18n="cat_${escapeHtml(protocol.category)}" class="font-medium text-neutral-300">${escapeHtml(categoryLabel)}</span>
          ${dateStr ? `<span aria-hidden="true" class="text-[#4b5563]">·</span><span data-card-date="${pid}">${escapeHtml(dateStr)}</span>` : ''}
          <span aria-hidden="true" class="text-[#4b5563] hidden sm:inline">·</span>
          <div class="hidden sm:flex items-center gap-2.5 text-[11px] text-[#8b929e]">
            <span class="inline-flex items-center gap-1" title="${escapeHtml(ui.metricViews)}">
              <svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span class="sr-only" data-i18n="metricViews">${escapeHtml(ui.metricViews)}</span>
              <span data-feed-views="${pid}" class="tabular-nums">-</span>
            </span>
            <span class="inline-flex items-center gap-1" title="${escapeHtml(ui.metricLikes)}">
              <svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
              <span class="sr-only" data-i18n="metricLikes">${escapeHtml(ui.metricLikes)}</span>
              <span data-feed-likes="${pid}" class="tabular-nums">0</span>
            </span>
            <span class="inline-flex items-center gap-1" title="${escapeHtml(ui.metricComments)}">
              <svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <span class="sr-only" data-i18n="metricComments">${escapeHtml(ui.metricComments)}</span>
              <span data-feed-comments="${pid}" class="tabular-nums">0</span>
            </span>
          </div>
        </div>
        ${threatBadge}
      </div>
      <h2 class="text-base sm:text-lg font-bold text-[#f3f4f6] group-hover:text-amber-300 transition-colors leading-snug">
        <a href="${detailLink}" data-card-title="${pid}" class="block focus:outline-none">
          ${escapeHtml(protocol.title)}
        </a>
      </h2>
      <p class="text-sm text-[#d1d5db] leading-relaxed line-clamp-2">${escapeHtml(cleanSummary)}</p>
      <div class="flex items-center justify-between gap-3 pt-1 flex-wrap">
        <div class="flex items-center gap-1.5 flex-wrap">${materialsHtml}</div>
        <a href="${detailLink}" tabindex="-1" aria-hidden="true" data-i18n="readProtocolBtn" class="text-xs font-semibold text-amber-300 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
          ${escapeHtml(ui.readProtocolBtn)}
        </a>
      </div>
    </div>
  </div>
</article>
  `.trim();
}
