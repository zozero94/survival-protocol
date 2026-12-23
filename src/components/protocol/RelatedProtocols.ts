import type { Protocol } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { SeoService } from '../../services/seo.service.ts';
import { escapeHtml, isSafeAssetFileName } from '../../utils/sanitize.util.ts';
import { CATEGORY_CARD_FALLBACK_ICONS } from '../icons.ts';

function collectProtocolText(protocol: Protocol): string {
  return [
    protocol.summary || '',
    ...(protocol.materials || []).map((m) => `${m.name || ''} ${m.desc || ''}`),
    ...(protocol.steps || []).map((s) => `${s.description || ''} ${s.actionNote || ''} ${s.deepDive?.text || ''}`),
    protocol.fatalMistake?.description || '',
    ...(protocol.faqs || []).map((f) => `${f.causeDiagnostic || ''} ${f.resolution || ''}`),
  ].join(' ');
}

function extractOutboundNums(protocol: Protocol): Set<string> {
  const text = collectProtocolText(protocol);
  const nums = new Set<string>();
  const re = /\/protocol-(\d{1,3})/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    nums.add(m[1].padStart(2, '0'));
  }
  return nums;
}

export function buildProtocolOutboundMap(allProtocols: Protocol[]): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const proto of allProtocols) {
    map.set(proto.protocolId, extractOutboundNums(proto));
  }
  return map;
}

/**
 * 동일 분과 우선으로 연관 가이드 최대 count개를 선별한다.
 */
export function selectRelatedProtocolIds(
  current: Protocol,
  allProtocols: Protocol[],
  count: number = 4,
  outboundMap?: Map<string, Set<string>>
): string[] {
  const resolvedOutboundMap = outboundMap || buildProtocolOutboundMap(allProtocols);
  const currentNum = current.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
  const currentOutbound = resolvedOutboundMap.get(current.protocolId) || extractOutboundNums(current);

  return allProtocols
    .filter((cand) => cand.protocolId !== current.protocolId)
    .map((cand) => {
      const candNum = cand.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
      const candOutbound = resolvedOutboundMap.get(cand.protocolId) || extractOutboundNums(cand);
      let score = 0;
      if (cand.category === current.category) score += 40;
      if (currentOutbound.has(candNum)) score += 30;
      if (candOutbound.has(currentNum)) score += 20;
      if (cand.threatLevel === current.threatLevel) score += 5;
      const createdMs = cand.createdAt ? Date.parse(cand.createdAt) || 0 : 0;
      const numericId = parseInt(candNum || '0', 10);
      return { protocolId: cand.protocolId, score, createdMs, numericId };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.createdMs !== a.createdMs) return b.createdMs - a.createdMs;
      return b.numericId - a.numericId;
    })
    .slice(0, count)
    .map((item) => item.protocolId);
}

/**
 * [Presentational Component]
 * 함께 읽어두면 좋은 가이드 섹션 (Stitch Screen 2)
 */
export function renderRelatedProtocolsSection(
  relatedProtocols: Protocol[] = [],
  locale: SupportedLocale = 'ko'
): string {
  if (!relatedProtocols || relatedProtocols.length === 0) return '';
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;

  const cardsHtml = relatedProtocols
    .map((p) => {
      const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0') || '01';
      const detailLink = getLocalizedPath(`/protocol-${num}`, locale);
      const catKey = `cat_${p.category}` as keyof typeof ui;
      const categoryLabel = (ui[catKey] as string) || p.category;
      const safeIconFile =
        isSafeAssetFileName(p.iconFileName) && /\.(?:webp|png|svg)$/i.test(p.iconFileName!)
          ? p.iconFileName!
          : '';
      const iconHtml = safeIconFile
        ? `<div aria-hidden="true" class="shrink-0 w-10 h-10 rounded-md bg-[#0b0d10] border border-[#262b33] overflow-hidden"><img src="/images/${escapeHtml(safeIconFile)}" alt="" width="40" height="40" loading="lazy" decoding="async" class="w-full h-full object-cover block" /></div>`
        : `<div aria-hidden="true" class="shrink-0 w-10 h-10 rounded-md flex items-center justify-center bg-[#181b20] border border-[#262b33]">${
            p.iconSvg || CATEGORY_CARD_FALLBACK_ICONS[p.category] || CATEGORY_CARD_FALLBACK_ICONS.FOOD
          }</div>`;
      const plainSnippet = SeoService.truncateMetaDescription(SeoService.stripMarkdown(p.summary), 68);

      return `
      <a href="${escapeHtml(detailLink)}" class="group rounded-lg border border-[#262b33] bg-[#13161a] hover:border-[#3f4754] p-4 flex items-start gap-3 transition-colors">
        ${iconHtml}
        <div class="min-w-0 flex-1 space-y-1">
          <div class="text-[11px] font-medium text-amber-300">${escapeHtml(categoryLabel)}</div>
          <h3 class="text-sm font-semibold text-[#f3f4f6] group-hover:text-amber-300 transition-colors leading-snug line-clamp-2">${escapeHtml(p.title)}</h3>
          <p class="text-xs text-[#9ca3af] leading-relaxed line-clamp-2">${escapeHtml(plainSnippet)}</p>
        </div>
      </a>
      `.trim();
    })
    .join('\n');

  return `
<section id="related-protocols-section" aria-labelledby="related-protocols-heading" class="no-print rounded-xl border border-[#262b33] bg-[#181b20] p-6 sm:p-7 mb-6 space-y-4">
  <div class="space-y-1">
    <h2 id="related-protocols-heading" data-i18n="relatedSectionTitle" class="text-lg font-bold text-[#f3f4f6]">${escapeHtml(ui.relatedSectionTitle)}</h2>
    <p class="text-sm text-[#9ca3af]" data-i18n="relatedSectionSubtext">${escapeHtml(ui.relatedSectionSubtext)}</p>
  </div>
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
    ${cardsHtml}
  </div>
</section>
  `.trim();
}
