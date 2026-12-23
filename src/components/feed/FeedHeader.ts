import {
  FEED_CATEGORY_KEYS,
  CATEGORY_SLUG_MAP,
  type ProtocolCategory,
} from '../../types/protocol.types.ts';
import type { SupportedLocale } from '../../i18n/locales.ts';
import { getLocalizedPath } from '../../i18n/locales.ts';
import { UI_STRINGS } from '../../i18n/ui-strings.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';
import { getCategoryEditorialMeta } from '../../content/category-meta.ts';
import { renderGlobalNav } from '../layout/GlobalNav.ts';

export interface FeedHeaderOptions {
  totalCount: number;
  locale?: SupportedLocale;
  activeCategory?: ProtocolCategory;
  currentPage?: number;
  basePath?: string;
}

/**
 * [Presentational Component]
 * 메인 홈(Screen 1) 및 분과별 정적 아카이브(Screen 3) 상단 영역
 * - 공통 GlobalNav
 * - 홈 페이지 1: 에디토리얼 히어로 배너
 * - 분과별 아카이브: 분과 고유 소개 배너 + 브레드크럼
 * - 정적 크롤링 가능한 <a> 카테고리 필터 링크 레일
 */
export function renderFeedHeader(
  totalCountOrOpts: number | FeedHeaderOptions,
  localeArg: SupportedLocale = 'ko'
): string {
  const opts: FeedHeaderOptions =
    typeof totalCountOrOpts === 'number'
      ? { totalCount: totalCountOrOpts, locale: localeArg, currentPage: 1, basePath: '/' }
      : totalCountOrOpts;

  const locale = opts.locale || 'ko';
  const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
  const activeCat = opts.activeCategory;
  const currentPage = opts.currentPage || 1;
  const basePath = opts.basePath || (activeCat ? `/category/${CATEGORY_SLUG_MAP[activeCat]}` : '/');
  const homeHref = escapeHtml(getLocalizedPath('/', locale));

  const categoryLinksHtml = FEED_CATEGORY_KEYS.map((key) => {
    const label = escapeHtml((ui as unknown as Record<string, string>)[`cat_${key}`] || key);
    const isActive = key === 'ALL' ? !activeCat : activeCat === key;
    const targetPath = key === 'ALL' ? '/' : `/category/${CATEGORY_SLUG_MAP[key as ProtocolCategory]}`;
    const href = escapeHtml(getLocalizedPath(targetPath, locale));
    return `
    <a href="${href}"
      ${isActive ? 'aria-current="page"' : ''}
      class="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] whitespace-nowrap shrink-0 transition-colors ${
        isActive
          ? 'bg-amber-400 text-[#111315] font-semibold'
          : 'bg-[#181b20] text-[#d1d5db] hover:text-white border border-[#262b33] hover:border-[#3f4754]'
      }">
      ${label}
    </a>`.trim();
  }).join('\n      ');

  let heroHtml = '';
  if (activeCat) {
    const meta = getCategoryEditorialMeta(activeCat, locale);
    const homeLabel = locale === 'ko' ? '홈' : 'Home';
    const archiveBadge = locale === 'ko' ? '분과별 아카이브' : 'Category Archive';
    const pageSuffix = currentPage > 1 ? ` · ${currentPage}${locale === 'ko' ? '페이지' : ''}` : '';
    heroHtml = `
<nav aria-label="${locale === 'ko' ? '현재 위치' : 'Breadcrumb'}" class="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-5 pb-1">
  <ol class="flex items-center gap-1.5 text-xs text-[#9ca3af]">
    <li><a href="${homeHref}" class="hover:text-[#f3f4f6] transition-colors">${escapeHtml(homeLabel)}</a></li>
    <li aria-hidden="true" class="text-[#4b5563]">›</li>
    <li aria-current="page" class="text-[#d1d5db] font-medium">${escapeHtml(meta.label)}</li>
  </ol>
</nav>
<section class="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-3 pb-4">
  <div class="rounded-xl bg-[#181b20] border border-[#262b33] p-6 sm:p-8 space-y-3">
    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-300 border border-amber-500/25">
      ${escapeHtml(archiveBadge)}
    </span>
    <h1 class="text-2xl sm:text-3xl font-bold text-[#f3f4f6] tracking-tight">${escapeHtml(meta.label)}</h1>
    <p class="text-sm sm:text-[15px] text-[#d1d5db] max-w-3xl leading-[1.8]">${escapeHtml(meta.overview)}</p>
    <p class="text-xs text-[#9ca3af] pt-1">
      ${escapeHtml(ui.catalogCountPrefix)} <span class="text-[#f3f4f6] font-semibold">${opts.totalCount}</span>${escapeHtml(ui.catalogCountSuffix)}${escapeHtml(pageSuffix)}
    </p>
  </div>
</section>
    `.trim();
  } else {
    const subPageHeading =
      currentPage > 1
        ? `${locale === 'ko' ? '전체 가이드 목록' : 'All Guides'} · ${currentPage}${locale === 'ko' ? '페이지' : ''}`
        : '';
    heroHtml = currentPage === 1
      ? `
<section class="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-8 pb-5">
  <div class="border-b border-[#262b33] pb-7 space-y-3.5">
    <span data-i18n="feedHeroEyebrow" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-300 border border-amber-500/25">
      ${escapeHtml(ui.feedHeroEyebrow)}
    </span>
    <h1 data-i18n="feedHeroHeadline" class="text-2xl sm:text-3xl md:text-[34px] font-bold tracking-tight text-[#f3f4f6] leading-[1.3] max-w-3xl">
      ${escapeHtml(ui.feedHeroHeadline)}
    </h1>
    <p data-i18n="feedHeroSubtext" class="text-[#d1d5db] text-sm sm:text-[15px] max-w-2xl leading-[1.8]">
      ${escapeHtml(ui.feedHeroSubtext)}
    </p>
    <p class="text-xs text-[#9ca3af] pt-1">
      ${escapeHtml(ui.catalogCountPrefix)} <span class="text-[#f3f4f6] font-semibold">${opts.totalCount}</span>${escapeHtml(ui.catalogCountSuffix)} · ${escapeHtml(ui.feedCacheActive)}
    </p>
  </div>
</section>`.trim()
      : `
<section class="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-6 pb-3">
  <div class="border-b border-[#262b33] pb-4">
    <h1 class="text-xl sm:text-2xl font-bold text-[#f3f4f6] tracking-tight">${escapeHtml(subPageHeading)}</h1>
    <p class="text-xs text-[#9ca3af] mt-1">${escapeHtml(ui.catalogCountPrefix)} ${opts.totalCount}${escapeHtml(ui.catalogCountSuffix)}</p>
  </div>
</section>`.trim();
  }

  return `
${renderGlobalNav(activeCat || 'HOME', locale, basePath)}
${heroHtml}

<!-- 정적 카테고리 링크 레일 -->
<section class="no-print max-w-5xl mx-auto w-full px-4 sm:px-6 py-3">
  <div class="flex items-center justify-between gap-3 flex-wrap">
    <nav aria-label="${locale === 'ko' ? '분과 필터' : 'Category Filter'}" class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" id="category-filter">
      ${categoryLinksHtml}
    </nav>
    <span class="text-xs text-[#9ca3af] whitespace-nowrap">${escapeHtml(ui.catalogCountPrefix)} <strong class="text-[#f3f4f6]">${opts.totalCount}</strong>${escapeHtml(ui.catalogCountSuffix)}</span>
  </div>
</section>
  `.trim();
}
