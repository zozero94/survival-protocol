import type { FeedCategoryKey, ProtocolCategory } from '../types/protocol.types.ts';
import { escapeHtml } from '../utils/sanitize.util.ts';

/**
 * [SSOT Design Icons]
 * Stitch 다크 브루탈리즘 엠블럼 & 카테고리별 택티컬 SVG 아이코노그래피 (stroke=1.8, miter join)
 */
const CATEGORY_ICON_INNER: Record<FeedCategoryKey, string> = {
  ALL: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  FOOD: '<path d="M3 7V3H7M17 3H21V7M3 17V21H7M17 21H21V17"/><path d="M12 6L16.5 13A4.5 4.5 0 1 1 7.5 13L12 6Z"/><line x1="12" y1="11" x2="12" y2="15"/>',
  SHELTER: '<path d="M3 20L12 4L21 20H3Z"/><polygon points="12,12 14.5,15 12,18 9.5,15"/>',
  TOOLS: '<path d="M14 4L20 7L17 13L11 10Z"/><line x1="13" y1="11" x2="5" y2="20"/><line x1="4" y1="19" x2="6" y2="21"/>',
  MATERIALS: '<polygon points="12,3 19,7 19,15 12,19 5,15 5,7"/><polyline points="5,7 12,11 19,7"/><line x1="12" y1="11" x2="12" y2="19"/>',
  MEDICINE: '<polygon points="6,3 18,3 21,6 21,18 18,21 6,21 3,18 3,6"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>',
};

function buildCategorySvg(key: FeedCategoryKey, className: string, size: number, strokeWidth: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" class="${className}">${CATEGORY_ICON_INNER[key]}</svg>`;
}

export const CATEGORY_NAV_ICONS: Record<FeedCategoryKey, string> = {
  ALL: buildCategorySvg('ALL', 'w-3.5 h-3.5 shrink-0', 14, 1.8),
  FOOD: buildCategorySvg('FOOD', 'w-3.5 h-3.5 shrink-0', 14, 1.8),
  SHELTER: buildCategorySvg('SHELTER', 'w-3.5 h-3.5 shrink-0', 14, 1.8),
  TOOLS: buildCategorySvg('TOOLS', 'w-3.5 h-3.5 shrink-0', 14, 1.8),
  MATERIALS: buildCategorySvg('MATERIALS', 'w-3.5 h-3.5 shrink-0', 14, 1.8),
  MEDICINE: buildCategorySvg('MEDICINE', 'w-3.5 h-3.5 shrink-0', 14, 1.8),
};

export const CATEGORY_CARD_FALLBACK_ICONS: Record<ProtocolCategory, string> = {
  FOOD: buildCategorySvg('FOOD', 'w-8 h-8 text-white shrink-0', 32, 1.6),
  SHELTER: buildCategorySvg('SHELTER', 'w-8 h-8 text-white shrink-0', 32, 1.6),
  TOOLS: buildCategorySvg('TOOLS', 'w-8 h-8 text-white shrink-0', 32, 1.6),
  MATERIALS: buildCategorySvg('MATERIALS', 'w-8 h-8 text-white shrink-0', 32, 1.6),
  MEDICINE: buildCategorySvg('MEDICINE', 'w-8 h-8 text-white shrink-0', 32, 1.6),
};

/**
 * Stitch 마스터 브랜드 페이지 아이콘(512px)을 인라인 <img>로 렌더링한다.
 */
export function renderBrandMarkHtml(className: string = 'w-4 h-4'): string {
  return `<img src="/icons/icon.svg" alt="" aria-hidden="true" width="20" height="20" decoding="async" class="${escapeHtml(className)} shrink-0 block" />`;
}
