import type { SupportedLocale } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

/**
 * [Presentational Layer]
 * 인라인 내부 링크 호버 시 표시되는 깔끔한 에디토리얼 미리보기 카드
 */
export function renderCrosslinkPopover(locale: SupportedLocale = 'ko'): string {
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  return `
    <div
      id="tactical-crosslink-popover"
      role="region"
      aria-label="${locale === 'ko' ? '연관 가이드 미리보기' : 'Related Guide Preview'}"
      aria-hidden="true"
      class="no-print fixed z-[95] hidden opacity-0 pointer-events-none w-[320px] sm:w-[356px] bg-[#181b20] border border-[#3f4754] rounded-xl shadow-2xl overflow-hidden transition-opacity duration-100 select-none"
    >
      <a id="popover-card-link" href="#" class="block text-left no-underline group">
        <div class="bg-[#13161a] border-b border-[#262b33] px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
          <span id="popover-category" class="text-amber-300 font-semibold"></span>
          <div class="flex items-center gap-2 text-[#9ca3af] text-[11px]">
            <span id="popover-time"></span>
            <span id="popover-rate" class="hidden"></span>
          </div>
        </div>
        <div class="relative w-full aspect-[16/9] bg-[#0b0d10] border-b border-[#262b33] overflow-hidden flex items-center justify-center">
          <span id="popover-hud-code" class="hidden"></span>
          <img id="popover-thumb" alt="" width="1024" height="572" decoding="async" class="hidden w-full h-full object-contain" />
        </div>
        <div class="p-3.5 space-y-1.5">
          <div id="popover-title" class="text-sm font-bold text-[#f3f4f6] group-hover:text-amber-300 leading-snug line-clamp-2 transition-colors"></div>
          <p id="popover-summary" class="text-xs text-[#9ca3af] leading-relaxed line-clamp-2 m-0"></p>
        </div>
        <div class="bg-[#13161a] border-t border-[#262b33] px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
          <span id="popover-materials" class="text-[#9ca3af] truncate flex-1"></span>
          <span id="popover-cta" data-i18n="crosslinkCta" class="text-amber-300 font-semibold shrink-0 group-hover:underline">${escapeHtml(ui.crosslinkCta)}</span>
        </div>
      </a>
    </div>
  `.trim();
}
