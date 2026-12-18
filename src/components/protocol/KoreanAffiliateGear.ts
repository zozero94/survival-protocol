import type { SupportedLocale } from '../../i18n/locales.ts';
import type { ProtocolAffiliateResolution } from '../../services/affiliate.service.ts';
import { AffiliateService } from '../../services/affiliate.service.ts';
import { escapeHtml } from '../../utils/sanitize.util.ts';

/**
 * [Presentational Component // Korean-Only]
 * 공정위 2024.12 개정 심사지침 준수: 제휴 링크가 활성화된 한국어(`ko`) 페이지 최상단에 경제적 이해관계 문구를 명시한다.
 */
export function renderKoreanAffiliateDisclosure(
  resolution?: ProtocolAffiliateResolution,
  locale: SupportedLocale = 'ko'
): string {
  if (locale !== 'ko' || !resolution || !resolution.hasAffiliateContent) {
    return '';
  }

  return `
<aside id="ko-affiliate-disclosure" data-ko-only-affiliate="true" role="note" class="no-print border border-amber-500/40 bg-amber-950/20 px-3.5 py-2.5 text-[11px] sm:text-xs text-amber-200/95 leading-relaxed flex flex-wrap items-start gap-2">
  <span data-proto="affiliate-badge" class="font-mono font-bold text-[10px] uppercase tracking-wider bg-amber-500/20 border border-amber-500/50 text-amber-300 px-1.5 py-0.5 shrink-0">광고·제휴 안내</span>
  <p data-proto="affiliate-disclosure" class="flex-1 min-w-[200px]">${escapeHtml(resolution.disclosureNotice)}</p>
</aside>
  `.trim();
}

/**
 * [Presentational Component // Korean-Only]
 * 평상시 미리 대비할 시판 완제품 대안 장비(쿠팡 파트너스 제휴 카드 또는 다이나믹 배너)를 한국어(`ko`) 상세 페이지에만 렌더링한다.
 * 비한국어 페이지(`/en`, `/ja`, `/es`, `/de`, `/pt`, `/zh-tw`)에는 아무것도 렌더링하지 않는다.
 */
export function renderKoreanAffiliateGearSection(
  resolution?: ProtocolAffiliateResolution,
  locale: SupportedLocale = 'ko'
): string {
  if (locale !== 'ko' || !resolution || !resolution.hasAffiliateContent) {
    return '';
  }

  let bodyHtml = '';

  if (resolution.activeItems.length > 0) {
    const cardsHtml = resolution.activeItems
      .filter((item) => AffiliateService.isValidCoupangAffiliateUrl(item.coupangUrl))
      .map((item) => {
        const safeThumb =
          item.productImageUrl && AffiliateService.isValidCoupangProductImageUrl(item.productImageUrl)
            ? `<div aria-hidden="true" class="shrink-0 w-16 h-16 bg-[#0b0d10] border border-neutral-700 overflow-hidden"><img src="${escapeHtml(item.productImageUrl)}" alt="" width="64" height="64" loading="lazy" decoding="async" onerror="this.parentElement.style.display='none'" class="w-full h-full object-cover block" /></div>`
            : '';

        const rocketBadge = item.isRocket
          ? `<span data-proto="affiliate-rocket" class="shrink-0 whitespace-nowrap border border-sky-700/80 bg-sky-950/60 text-sky-300 px-1.5 py-0.5 text-[10px] font-mono font-bold">로켓배송 대비</span>`
          : '';

        const priceHtml =
          item.priceText && item.priceText.trim()
            ? `<span data-proto="affiliate-price" class="font-mono text-xs font-bold text-[#fde68a]">${escapeHtml(item.priceText.trim())}</span>`
            : '';

        return `
        <a href="${escapeHtml(item.coupangUrl)}" target="_blank" rel="sponsored noopener noreferrer" data-proto="affiliate-card" data-gear-id="${escapeHtml(item.id)}" class="group border border-amber-500/25 bg-[#16130d] hover:border-amber-400/70 hover:bg-[#1c1810] p-4 flex flex-col justify-between gap-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#fde68a]">
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2 font-mono text-[10px]">
              <span class="text-neutral-400 font-bold tracking-wider uppercase truncate">${escapeHtml(item.categoryTag)}</span>
              ${rocketBadge}
            </div>
            <div class="flex items-start gap-3">
              ${safeThumb}
              <div class="min-w-0 flex-1 space-y-1">
                <h3 data-proto="affiliate-name" class="font-mono text-xs sm:text-sm font-bold text-white group-hover:text-[#fde68a] transition-colors leading-snug">${escapeHtml(item.name)}</h3>
                <p data-proto="affiliate-reason" class="text-[11px] text-neutral-400 leading-relaxed">${escapeHtml(item.reason)}</p>
              </div>
            </div>
          </div>
          <div class="pt-2.5 border-t border-amber-500/15 flex items-center justify-between gap-2">
            ${priceHtml || '<span data-proto="affiliate-ready-tag" class="font-mono text-[10px] text-neutral-400 uppercase">READY-MADE GEAR</span>'}
            <span data-proto="affiliate-cta" class="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-200 group-hover:text-[#fde68a] tracking-wider">쿠팡에서 확인 <span aria-hidden="true">↗</span></span>
          </div>
        </a>
        `.trim();
      })
      .join('\n');

    bodyHtml = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      ${cardsHtml}
    </div>
    `.trim();
  } else if (resolution.dynamicBanner) {
    const b = resolution.dynamicBanner;
    const params = new URLSearchParams({
      id: b.widgetId,
      template: 'carousel',
      trackingCode: b.trackingCode,
      width: '100%',
      height: String(b.height || 140),
      tsource: '',
    });
    if (b.subId) {
      params.set('subId', b.subId);
    }
    const iframeUrl = `https://ads-partners.coupang.com/widgets.html?${params.toString()}`;

    bodyHtml = `
    <div class="border border-[#262626] bg-[#141414] p-2 overflow-hidden">
      <iframe
        src="${escapeHtml(iframeUrl)}"
        title="쿠팡 파트너스 추천 비상용품"
        width="100%"
        height="${escapeHtml(String(b.height || 140))}"
        frameborder="0"
        scrolling="no"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        referrerpolicy="no-referrer-when-downgrade"
        loading="lazy"
        class="w-full block border-0"
      ></iframe>
      <p data-proto="affiliate-banner-note" class="pt-2 px-1 text-[11px] text-neutral-400">평상시 미리 구비할 비상 대비 용품 광고·제휴 추천 배너이며, 구매 시 일정액의 수수료를 제공받습니다.</p>
    </div>
    `.trim();
  }

  return `
<section id="ko-affiliate-gear-section" data-ko-only-affiliate="true" aria-labelledby="ko-affiliate-gear-heading" class="no-print border border-amber-500/35 bg-[#12100b] p-4 sm:p-6 space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
    <div class="flex items-center gap-2 font-mono text-xs text-amber-300 font-bold">
      <span class="inline-block w-2 h-2 bg-amber-400" aria-hidden="true"></span>
      <h2 id="ko-affiliate-gear-heading" data-proto="affiliate-heading">평소 미리 구비할 완제품 대안 (쿠팡 파트너스 광고·제휴)</h2>
    </div>
    <span data-proto="affiliate-subbadge" class="border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 font-mono text-[10px] text-amber-200 font-bold">제휴 광고 · 시판 대비품</span>
  </div>
  <p data-proto="affiliate-subtext" class="text-neutral-300 text-xs leading-relaxed">위기 상황에서 손수 도구를 만들기 전, 평상시 가정이나 차량에 먼저 챙겨두면 도움이 되는 시판 비상용품 대안입니다. (${escapeHtml(resolution.disclosureNotice)})</p>
  ${bodyHtml}
</section>
  `.trim();
}
