import type { Protocol } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

export interface QuickScenarioSpec {
  id: 'quake' | 'blackout' | 'flood' | 'fire' | 'water' | 'medical';
  titleKey: keyof typeof UI_STRINGS.ko;
  subKey: keyof typeof UI_STRINGS.ko;
  accentBorderClass: string;
  accentTextClass: string;
  dotClass: string;
  protocolIds: readonly string[];
}

export const QUICK_SCENARIOS: readonly QuickScenarioSpec[] = [
  {
    id: 'quake',
    titleKey: 'hubScen_quake',
    subKey: 'hubSub_quake',
    accentBorderClass: 'border-red-900/70 hover:border-red-600/80',
    accentTextClass: 'text-red-400',
    dotClass: 'bg-red-500',
    protocolIds: ['PR-47', 'PR-31', 'PR-37'],
  },
  {
    id: 'blackout',
    titleKey: 'hubScen_blackout',
    subKey: 'hubSub_blackout',
    accentBorderClass: 'border-amber-900/70 hover:border-amber-500/80',
    accentTextClass: 'text-amber-300',
    dotClass: 'bg-amber-400',
    protocolIds: ['PR-44', 'PR-21', 'PR-38'],
  },
  {
    id: 'flood',
    titleKey: 'hubScen_flood',
    subKey: 'hubSub_flood',
    accentBorderClass: 'border-cyan-900/70 hover:border-cyan-500/80',
    accentTextClass: 'text-cyan-300',
    dotClass: 'bg-cyan-400',
    protocolIds: ['PR-46', 'PR-35', 'PR-41'],
  },
  {
    id: 'fire',
    titleKey: 'hubScen_fire',
    subKey: 'hubSub_fire',
    accentBorderClass: 'border-orange-900/70 hover:border-orange-500/80',
    accentTextClass: 'text-orange-300',
    dotClass: 'bg-orange-400',
    protocolIds: ['PR-43', 'PR-15', 'PR-27'],
  },
  {
    id: 'water',
    titleKey: 'hubScen_water',
    subKey: 'hubSub_water',
    accentBorderClass: 'border-sky-900/70 hover:border-sky-500/80',
    accentTextClass: 'text-sky-300',
    dotClass: 'bg-sky-400',
    protocolIds: ['PR-23', 'PR-24', 'PR-25'],
  },
  {
    id: 'medical',
    titleKey: 'hubScen_medical',
    subKey: 'hubSub_medical',
    accentBorderClass: 'border-emerald-900/70 hover:border-emerald-500/80',
    accentTextClass: 'text-emerald-300',
    dotClass: 'bg-emerald-400',
    protocolIds: ['PR-32', 'PR-18', 'PR-39'],
  },
] as const;

/**
 * [Presentational Component]
 * 메인 피드 상단의 6대 긴급 위기 상황별 즉시 대처 허브를 렌더링한다.
 */
export function renderQuickScenarioHub(
  protocolsById: Record<string, Protocol>,
  locale: SupportedLocale = 'ko'
): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;

  const tilesHtml = QUICK_SCENARIOS.map((scen) => {
    const items = scen.protocolIds
      .map((pid) => protocolsById[pid])
      .filter((p): p is Protocol => Boolean(p))
      .slice(0, 3);

    if (items.length === 0) return '';

    const linksHtml = items
      .map((p) => {
        const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0') || '01';
        const href = getLocalizedPath(`/protocol-${num}`, locale);
        return `
        <li>
          <a href="${escapeHtml(href)}" data-proto="crosslink" class="min-h-[44px] sm:min-h-0 flex items-center justify-between gap-2 text-[11px] text-neutral-300 hover:text-white py-2 sm:py-1 border-b border-neutral-800/60 last:border-b-0 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#fde68a]">
            <span data-card-title="${escapeHtml(p.protocolId)}" class="leading-snug line-clamp-1">${escapeHtml(p.title)}</span>
            <span aria-hidden="true" class="font-mono text-[10px] text-neutral-500 shrink-0">↗</span>
          </a>
        </li>
        `.trim();
      })
      .join('\n');

    return `
      <div class="border ${scen.accentBorderClass} bg-[#141414] p-3 flex flex-col gap-2 transition-colors">
        <div class="flex items-start justify-between gap-2 border-b border-neutral-800/80 pb-2">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 font-mono text-xs font-bold ${scen.accentTextClass}">
              <span aria-hidden="true" class="inline-block w-1.5 h-1.5 ${scen.dotClass} shrink-0"></span>
              <span data-i18n="${scen.titleKey}">${escapeHtml(ui[scen.titleKey] as string)}</span>
            </div>
            <p data-i18n="${scen.subKey}" class="text-[10px] text-neutral-400 mt-0.5 line-clamp-1">${escapeHtml(ui[scen.subKey] as string)}</p>
          </div>
        </div>
        <ul class="space-y-0.5">
          ${linksHtml}
        </ul>
      </div>
    `.trim();
  })
    .filter(Boolean)
    .join('\n');

  if (!tilesHtml) return '';

  return `
<section id="quick-scenario-hub" aria-labelledby="quick-hub-heading" class="no-print mb-5 border border-neutral-800 bg-[#0e0e0e] p-3.5 sm:p-4 space-y-3">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-2.5">
    <div class="flex items-center gap-2 font-mono text-xs text-[#fde68a] font-bold">
      <span aria-hidden="true" class="inline-block w-2 h-2 bg-[#fde68a]"></span>
      <h2 id="quick-hub-heading" data-i18n="quickHubTitle">${escapeHtml(ui.quickHubTitle)}</h2>
    </div>
    <span data-i18n="quickHubBadge" class="border border-neutral-700 bg-[#141414] px-2 py-0.5 font-mono text-[10px] text-neutral-300 font-bold">${escapeHtml(ui.quickHubBadge)}</span>
  </div>
  <p data-i18n="quickHubSubtext" class="text-xs text-neutral-400 leading-relaxed">${escapeHtml(ui.quickHubSubtext)}</p>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
    ${tilesHtml}
  </div>
</section>
  `.trim();
}
