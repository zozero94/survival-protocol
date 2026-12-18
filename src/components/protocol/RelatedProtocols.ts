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

/**
 * 전체 프로토콜의 아웃바운드 크로스링크 번호 집합을 1회만 사전 계산한다 ($O(N)$).
 */
export function buildProtocolOutboundMap(allProtocols: Protocol[]): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const proto of allProtocols) {
    map.set(proto.protocolId, extractOutboundNums(proto));
  }
  return map;
}

/**
 * 현재 교범과 문맥적으로 가장 밀접한 후속·연관 교범 ID 목록을 점수 기반으로 선별한다.
 * - 직접 아웃바운드 크로스링크 (+50)
 * - 인바운드 역링크 (+35)
 * - 동일 생존 공학 분과 (+20)
 * - 동일 위협 등급 (+10)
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

  const scored = allProtocols
    .filter((cand) => cand.protocolId !== current.protocolId)
    .map((cand) => {
      const candNum = cand.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
      const candOutbound = resolvedOutboundMap.get(cand.protocolId) || extractOutboundNums(cand);

      let score = 0;
      if (currentOutbound.has(candNum)) score += 50;
      if (candOutbound.has(currentNum)) score += 35;
      if (cand.category === current.category) score += 20;
      if (cand.threatLevel === current.threatLevel) score += 10;

      const createdMs = cand.createdAt ? Date.parse(cand.createdAt) || 0 : 0;
      const numericId = parseInt(candNum || '0', 10);

      return { protocolId: cand.protocolId, score, createdMs, numericId };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.createdMs !== a.createdMs) return b.createdMs - a.createdMs;
      return b.numericId - a.numericId;
    });

  return scored.slice(0, count).map((item) => item.protocolId);
}

/**
 * [Presentational Component]
 * 상세 페이지 하단에 이어서 읽기 좋은 연관 생존 교범 4편 카드를 렌더링한다.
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
      const categoryLabel = (ui[catKey] as string) || `[${p.category}]`;

      const safeIconFile =
        isSafeAssetFileName(p.iconFileName) && /\.(?:webp|png|svg)$/i.test(p.iconFileName!)
          ? p.iconFileName!
          : '';
      const iconHtml = safeIconFile
        ? `<div aria-hidden="true" class="shrink-0 w-12 h-12 bg-[#0b0d10] border border-neutral-700 group-hover:border-[#fde68a]/70 transition-colors overflow-hidden"><img src="/images/${escapeHtml(safeIconFile)}" alt="" width="48" height="48" loading="lazy" decoding="async" class="w-full h-full object-cover block" /></div>`
        : `<div aria-hidden="true" class="shrink-0 w-12 h-12 flex items-center justify-center bg-[#0b0d10] border border-neutral-800 group-hover:border-neutral-600 transition-colors">${
            CATEGORY_CARD_FALLBACK_ICONS[p.category] || CATEGORY_CARD_FALLBACK_ICONS.FOOD
          }</div>`;

      const threatBadgeMap: Record<string, string> = {
        CRITICAL: `<span data-i18n="threat_CRITICAL" class="shrink-0 whitespace-nowrap bg-red-950/80 border border-red-700 text-red-300 px-1.5 py-0.5 text-[10px] uppercase tracking-wider font-bold">${escapeHtml(ui.threat_CRITICAL)}</span>`,
        HIGH: `<span data-i18n="threat_HIGH" class="shrink-0 whitespace-nowrap bg-amber-950/80 border border-amber-700 text-amber-300 px-1.5 py-0.5 text-[10px] uppercase tracking-wider font-bold">${escapeHtml(ui.threat_HIGH)}</span>`,
        MODERATE: `<span data-i18n="threat_MODERATE" class="shrink-0 whitespace-nowrap bg-neutral-900 border border-neutral-700 text-neutral-300 px-1.5 py-0.5 text-[10px] uppercase tracking-wider font-bold">${escapeHtml(ui.threat_MODERATE)}</span>`,
      };
      const threatBadge =
        threatBadgeMap[p.threatLevel] ||
        `<span data-i18n="threat_LOW" class="shrink-0 whitespace-nowrap bg-neutral-900 border border-neutral-700 text-neutral-400 px-1.5 py-0.5 text-[10px] uppercase tracking-wider font-bold">${escapeHtml(ui.threat_LOW)}</span>`;

      const plainSnippet = SeoService.truncateMetaDescription(SeoService.stripMarkdown(p.summary), 72);

      return `
      <a href="${escapeHtml(detailLink)}" class="group border border-[#262626] bg-[#141414] hover:border-[#fde68a]/60 hover:bg-[#191919] p-3.5 flex flex-col justify-between gap-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#fde68a]">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2 font-mono text-[10px]">
            <span data-i18n="cat_${escapeHtml(p.category)}" class="text-neutral-400 font-bold truncate">${escapeHtml(categoryLabel)}</span>
            ${threatBadge}
          </div>
          <div class="flex items-start gap-3">
            ${iconHtml}
            <div class="min-w-0 flex-1 space-y-1">
              <h3 data-card-title="${escapeHtml(p.protocolId)}" class="font-mono text-xs sm:text-sm font-bold text-white group-hover:text-[#fde68a] transition-colors leading-snug line-clamp-2">${escapeHtml(p.title)}</h3>
              <p data-card-summary="${escapeHtml(p.protocolId)}" class="text-[11px] text-neutral-400 leading-relaxed line-clamp-2">${escapeHtml(plainSnippet)}</p>
            </div>
          </div>
        </div>
        <div class="pt-2 border-t border-[#222222] flex justify-end font-mono text-[11px]">
          <span data-i18n="readProtocolBtn" class="text-neutral-200 group-hover:text-[#fde68a] font-bold uppercase tracking-wider group-hover:translate-x-0.5 transition-transform">${escapeHtml(ui.readProtocolBtn)}</span>
        </div>
      </a>
      `.trim();
    })
    .join('\n');

  return `
<section id="related-protocols-section" aria-labelledby="related-protocols-heading" class="no-print border border-[#262626] bg-[#0d0d0d] p-4 sm:p-6 mb-8 space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3">
    <div class="flex items-center gap-2 font-mono text-xs text-[#fde68a] font-bold">
      <span class="inline-block w-2 h-2 bg-[#fde68a]" aria-hidden="true"></span>
      <h2 id="related-protocols-heading" data-i18n="relatedSectionTitle">${escapeHtml(ui.relatedSectionTitle)}</h2>
    </div>
    <span class="border border-[#333] bg-[#141414] px-2 py-0.5 font-mono text-[10px] text-neutral-300 font-bold" data-i18n="relatedSectionBadge">${escapeHtml(ui.relatedSectionBadge)}</span>
  </div>
  <p class="text-neutral-400 text-xs leading-relaxed" data-i18n="relatedSectionSubtext">${escapeHtml(ui.relatedSectionSubtext)}</p>
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
    ${cardsHtml}
  </div>
</section>
  `.trim();
}
