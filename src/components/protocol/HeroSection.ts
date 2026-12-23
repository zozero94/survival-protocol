import { isProtocolCategory, CATEGORY_SLUG_MAP, type Protocol } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { highlightTechnicalTerms } from './StepCard.ts';

function formatDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  return `${kst.getUTCFullYear()}.${String(kst.getUTCMonth() + 1).padStart(2, '0')}.${String(kst.getUTCDate()).padStart(2, '0')}`;
}

export function cleanThreatBadgeText(raw: string | undefined, locale: SupportedLocale): string {
  if (!raw) return '';
  let text = String(raw).trim().replace(/^\[|\]$/g, '').trim();
  if (locale === 'ko') {
    text = text
      .replace(/\s*공학$/g, '')
      .replace(/무전력\s+/g, '')
      .replace(/·/g, ' · ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return text;
}

/**
 * [Presentational Component]
 * 에디토리얼 상세 페이지 히어로 영역 (Stitch Screen 2)
 */
export function renderHeroSection(protocol: Protocol, locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const safeCategory = isProtocolCategory(protocol.category) ? protocol.category : 'FOOD';
  const catSlug = CATEGORY_SLUG_MAP[safeCategory];
  const catHref = escapeHtml(getLocalizedPath(`/category/${catSlug}`, locale));
  const catLabel = (ui as unknown as Record<string, string>)['cat_' + safeCategory] || safeCategory;
  const dateStr = formatDate(protocol.createdAt);
  const updatedStr = formatDate(protocol.updatedAt);

  const urgencyBadge =
    protocol.threatLevel === 'CRITICAL'
      ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/15 border border-red-500/30 text-red-300">${escapeHtml(ui.threat_CRITICAL)}</span>`
      : protocol.threatLevel === 'HIGH'
      ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">${escapeHtml(ui.threat_HIGH)}</span>`
      : `<span class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#13161a] border border-[#262b33] text-[#d1d5db]">${escapeHtml(ui.threat_MODERATE)}</span>`;

  const cleanedThreatText = cleanThreatBadgeText(protocol.threatLevelText, locale);
  const summaryParagraphs = String(protocol.summary || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p class="text-[15.5px] sm:text-[16.5px] text-[#d1d5db] leading-[1.82]">${highlightTechnicalTerms(p, locale)}</p>`)
    .join('\n    ');

  return `
<section class="rounded-xl border border-[#262b33] bg-[#181b20] p-6 sm:p-8 mb-6 space-y-5">
  <div class="flex items-center justify-between flex-wrap gap-2 text-xs">
    <div class="flex items-center flex-wrap gap-2">
      ${urgencyBadge}
      <a href="${catHref}" id="proto-hero-category" data-proto="category" data-i18n="cat_${safeCategory}" class="px-2.5 py-0.5 rounded-full bg-[#13161a] border border-[#262b33] text-[#d1d5db] hover:text-amber-300 hover:border-amber-500/40 transition-colors font-medium">${escapeHtml(catLabel)}</a>
      ${cleanedThreatText ? `<span id="proto-threat-badge" data-proto="threatLevelText" class="text-[#9ca3af] text-xs">${escapeHtml(cleanedThreatText)}</span>` : ''}
    </div>
    <div class="flex items-center gap-2 text-xs text-[#9ca3af]">
      ${dateStr ? `<span><span data-i18n="createdPrefix">${escapeHtml(ui.createdPrefix)}</span> <span id="proto-date" data-proto="createdAt">${dateStr}</span></span>` : ''}
      ${updatedStr && updatedStr !== dateStr ? `<span aria-hidden="true" class="text-[#4b5563]">·</span><span id="proto-updated-container"><span data-i18n="updatedPrefix">${escapeHtml(ui.updatedPrefix)}</span> <span id="proto-updated" data-proto="updatedAt">${updatedStr}</span></span>` : ''}
      <span aria-hidden="true" class="text-[#4b5563]">·</span>
      <span><span data-i18n="viewsPrefix">${escapeHtml(ui.viewsPrefix)}</span> <span id="proto-views-count" class="text-[#f3f4f6] font-medium tabular-nums">-</span></span>
    </div>
  </div>

  <h1 id="proto-main-title" data-proto="title" class="text-2xl sm:text-3xl font-bold text-[#f3f4f6] tracking-tight leading-[1.35]">
    ${escapeHtml(protocol.title)}
  </h1>

  <div id="proto-summary" data-proto="summary" class="border-l-2 border-amber-400/80 pl-4 py-1 space-y-3">
    ${summaryParagraphs}
  </div>

  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 border-t border-[#262b33]">
    <div class="rounded-lg bg-[#13161a] border border-[#222730] p-3">
      <span data-i18n="timeRequired" class="block text-[11px] text-[#9ca3af] mb-1">${escapeHtml(ui.timeRequired)}</span>
      <span id="proto-time" data-proto="timeRequired" class="text-[#f3f4f6] font-semibold text-xs sm:text-[13px] leading-snug block">${escapeHtml(protocol.timeRequired)}</span>
    </div>
    <div class="rounded-lg bg-[#13161a] border border-[#222730] p-3">
      <span data-i18n="difficulty" class="block text-[11px] text-[#9ca3af] mb-1">${escapeHtml(ui.difficulty)}</span>
      <span id="proto-difficulty" data-proto="difficulty" class="text-[#f3f4f6] font-semibold text-xs sm:text-[13px] leading-snug block">${escapeHtml(protocol.difficulty)}</span>
    </div>
    <div class="rounded-lg bg-[#13161a] border border-[#222730] p-3">
      <span data-i18n="outputPerHour" class="block text-[11px] text-[#9ca3af] mb-1">${escapeHtml(ui.outputPerHour)}</span>
      <span id="proto-output" data-proto="outputPerHour" class="text-[#f3f4f6] font-semibold text-xs sm:text-[13px] leading-snug block">${escapeHtml(protocol.outputPerHour || '-')}</span>
    </div>
    <div class="rounded-lg bg-[#13161a] border border-[#222730] p-3">
      <span data-i18n="successRate" class="block text-[11px] text-[#9ca3af] mb-1">${escapeHtml(ui.successRate)}</span>
      <span id="proto-success" data-proto="successRate" class="text-[#f3f4f6] font-semibold text-xs sm:text-[13px] leading-snug block">${escapeHtml(protocol.successRate)}</span>
    </div>
  </div>
</section>
  `.trim();
}
