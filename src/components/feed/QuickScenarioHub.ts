import type { Protocol } from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

export interface QuickScenarioSpec {
  id: 'quake' | 'blackout' | 'flood' | 'fire' | 'water' | 'medical';
  titleKey: keyof typeof UI_STRINGS.ko;
  subKey: keyof typeof UI_STRINGS.ko;
  dotClass: string;
  protocolIds: readonly string[];
}

export const QUICK_SCENARIOS: readonly QuickScenarioSpec[] = [
  { id: 'quake', titleKey: 'hubScen_quake', subKey: 'hubSub_quake', dotClass: 'bg-red-400', protocolIds: ['PR-47', 'PR-31', 'PR-37'] },
  { id: 'blackout', titleKey: 'hubScen_blackout', subKey: 'hubSub_blackout', dotClass: 'bg-amber-400', protocolIds: ['PR-44', 'PR-21', 'PR-38'] },
  { id: 'flood', titleKey: 'hubScen_flood', subKey: 'hubSub_flood', dotClass: 'bg-sky-400', protocolIds: ['PR-46', 'PR-35', 'PR-41'] },
  { id: 'fire', titleKey: 'hubScen_fire', subKey: 'hubSub_fire', dotClass: 'bg-orange-400', protocolIds: ['PR-43', 'PR-15', 'PR-27'] },
  { id: 'water', titleKey: 'hubScen_water', subKey: 'hubSub_water', dotClass: 'bg-cyan-400', protocolIds: ['PR-23', 'PR-24', 'PR-25'] },
  { id: 'medical', titleKey: 'hubScen_medical', subKey: 'hubSub_medical', dotClass: 'bg-emerald-400', protocolIds: ['PR-32', 'PR-18', 'PR-39'] },
] as const;

/**
 * [Presentational Component]
 * 메인 홈 상단 6대 상황별 빠른 찾기 카드 (Stitch Screen 1)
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
          <a href="${escapeHtml(href)}" class="flex items-center justify-between gap-2 text-[13px] text-[#d1d5db] hover:text-amber-300 py-1.5 border-b border-[#222730] last:border-b-0 transition-colors">
            <span class="leading-snug line-clamp-1">${escapeHtml(p.title)}</span>
            <span aria-hidden="true" class="text-xs text-[#6b7280] shrink-0">→</span>
          </a>
        </li>`.trim();
      })
      .join('\n');

    return `
      <div class="rounded-xl border border-[#262b33] hover:border-[#3f4754] bg-[#181b20] p-4 flex flex-col gap-2.5 transition-colors">
        <div class="space-y-1 pb-2 border-b border-[#222730]">
          <div class="flex items-center gap-2 text-sm font-bold text-[#f3f4f6]">
            <span aria-hidden="true" class="inline-block w-2 h-2 rounded-full ${scen.dotClass} shrink-0"></span>
            <span data-i18n="${scen.titleKey}">${escapeHtml(ui[scen.titleKey] as string)}</span>
          </div>
          <p data-i18n="${scen.subKey}" class="text-xs text-[#9ca3af] line-clamp-1">${escapeHtml(ui[scen.subKey] as string)}</p>
        </div>
        <ul class="space-y-0.5">
          ${linksHtml}
        </ul>
      </div>`.trim();
  })
    .filter(Boolean)
    .join('\n');

  if (!tilesHtml) return '';

  return `
<section id="quick-scenario-hub" aria-labelledby="quick-hub-heading" class="no-print mb-8 space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <h2 id="quick-hub-heading" data-i18n="quickHubTitle" class="text-lg font-bold text-[#f3f4f6] tracking-tight">${escapeHtml(ui.quickHubTitle)}</h2>
    <span data-i18n="quickHubSubtext" class="text-xs text-[#9ca3af]">${escapeHtml(ui.quickHubSubtext)}</span>
  </div>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
    ${tilesHtml}
  </div>
</section>
  `.trim();
}
