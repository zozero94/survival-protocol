import fs from 'node:fs';
import path from 'node:path';
import type { Protocol, ProtocolCategory } from '../types/index.ts';
import type { SupportedLocale } from '../i18n/locales.ts';

export interface AffiliateGearItem {
  id: string;
  name: string;
  categoryTag: string;
  searchKeyword: string;
  reason: string;
  categories: ProtocolCategory[];
  keywords: string[];
  coupangUrl: string;
  productImageUrl?: string;
  priceText?: string;
  isRocket?: boolean;
  updatedAt?: string;
}

export interface AffiliateDynamicBannerConfig {
  enabled: boolean;
  widgetId: string;
  trackingCode: string;
  subId?: string;
  width?: string;
  height?: number;
}

export interface KoreanAffiliateCatalog {
  schemaVersion: number;
  disclosureNotice: string;
  dynamicBanner: AffiliateDynamicBannerConfig;
  items: AffiliateGearItem[];
}

export interface ProtocolAffiliateResolution {
  locale: SupportedLocale;
  matchedItems: AffiliateGearItem[];
  activeItems: AffiliateGearItem[];
  dynamicBanner: AffiliateDynamicBannerConfig | null;
  disclosureNotice: string;
  hasAffiliateContent: boolean;
}

export const DEFAULT_FTC_COUPANG_DISCLOSURE =
  '이 페이지에는 쿠팡 파트너스 제휴 링크가 포함되어 있으며, 링크를 통해 구매 시 작성자가 일정액의 수수료를 제공받습니다.';

/**
 * [Service Layer]
 * 한국어 페이지(`ko`) 전용 비상용품 완제품 추천 및 쿠팡 파트너스 자동 매칭 서비스
 */
export class AffiliateService {
  /**
   * 쿠팡 파트너스 공식 추적 도메인(link.coupang.com, coupa.ng)만 허용한다.
   * 미인증 일반 쿠팡 URL(www.coupang.com)이나 XSS 스킴(javascript:)을 차단한다.
   */
  public static isValidCoupangAffiliateUrl(url?: string | null): boolean {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') return false;
      const host = parsed.hostname.toLowerCase();
      return host === 'link.coupang.com' || host === 'coupa.ng';
    } catch {
      return false;
    }
  }

  /**
   * 쿠팡 CDN 공식 상품 이미지 URL만 허용한다.
   */
  public static isValidCoupangProductImageUrl(url?: string | null): boolean {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') return false;
      const host = parsed.hostname.toLowerCase();
      return host === 'thumbnail.coupangcdn.com' || host.endsWith('.coupangcdn.com');
    } catch {
      return false;
    }
  }

  /**
   * 쿠팡 다이나믹 배너 위젯 설정을 검증·정규화한다.
   */
  public static sanitizeDynamicBannerConfig(
    raw?: Partial<AffiliateDynamicBannerConfig>,
    env: NodeJS.ProcessEnv = process.env
  ): AffiliateDynamicBannerConfig | null {
    const envId = (env.COUPANG_DYNAMIC_BANNER_ID || '').trim();
    const envTracking = (env.COUPANG_TRACKING_CODE || '').trim();
    const envSubId = (env.COUPANG_SUB_ID || '').trim();

    const widgetId = envId || String(raw?.widgetId || '').trim();
    const trackingCode = envTracking || String(raw?.trackingCode || '').trim();
    const subId = envSubId || String(raw?.subId || 'survival-protocol').trim();
    const isEnabled = Boolean(raw?.enabled) || Boolean(envId && envTracking);

    if (!isEnabled || !widgetId || !trackingCode) return null;
    if (!/^[0-9]{1,16}$/.test(widgetId)) return null;
    if (!/^[A-Za-z0-9_-]{4,32}$/.test(trackingCode)) return null;
    if (subId && !/^[a-zA-Z0-9_-]{1,40}$/.test(subId)) return null;

    const rawHeight = Number(raw?.height || 140);
    const height = Number.isFinite(rawHeight) ? Math.min(Math.max(Math.round(rawHeight), 90), 400) : 140;

    return {
      enabled: true,
      widgetId,
      trackingCode,
      subId: subId || 'survival-protocol',
      width: '100%',
      height,
    };
  }

  /**
   * 한국어 제휴 카탈로그 JSON을 로드한다.
   */
  public static loadKoreanCatalog(
    catalogPath: string = path.resolve(process.cwd(), 'content/affiliates/coupang-ko.json')
  ): KoreanAffiliateCatalog {
    const fallback: KoreanAffiliateCatalog = {
      schemaVersion: 1,
      disclosureNotice: DEFAULT_FTC_COUPANG_DISCLOSURE,
      dynamicBanner: {
        enabled: false,
        widgetId: '',
        trackingCode: '',
        subId: 'survival-protocol',
        width: '100%',
        height: 140,
      },
      items: [],
    };

    try {
      if (!fs.existsSync(catalogPath)) return fallback;
      const parsed = JSON.parse(fs.readFileSync(catalogPath, 'utf-8')) as Partial<KoreanAffiliateCatalog>;
      return {
        schemaVersion: Number(parsed.schemaVersion) || 1,
        disclosureNotice:
          typeof parsed.disclosureNotice === 'string' && parsed.disclosureNotice.trim().length > 0
            ? parsed.disclosureNotice.trim()
            : DEFAULT_FTC_COUPANG_DISCLOSURE,
        dynamicBanner: {
          ...fallback.dynamicBanner,
          ...(parsed.dynamicBanner || {}),
        },
        items: Array.isArray(parsed.items) ? parsed.items : [],
      };
    } catch {
      return fallback;
    }
  }

  private static scoreGearForProtocol(
    item: AffiliateGearItem,
    titleLower: string,
    summaryAndMatsLower: string,
    detailLower: string,
    category: ProtocolCategory
  ): number {
    let score = 0;
    const seen = new Set<string>();
    const kwList = Array.isArray(item.keywords) ? item.keywords : [];
    for (const rawKw of kwList) {
      const kw = String(rawKw || '').trim().toLowerCase();
      if (!kw || seen.has(kw)) continue;
      seen.add(kw);
      if (titleLower.includes(kw)) {
        score += 45;
      } else if (summaryAndMatsLower.includes(kw)) {
        score += 15;
      } else if (detailLower.includes(kw)) {
        score += 8;
      }
    }
    if (Array.isArray(item.categories) && item.categories.includes(category)) {
      score += 10;
    }
    return score;
  }

  private static buildProtocolCorpus(protocol: Protocol): {
    titleLower: string;
    summaryAndMatsLower: string;
    detailLower: string;
  } {
    const titleLower = (protocol.title || '').toLowerCase();
    const summaryAndMatsLower = [
      protocol.summary || '',
      ...(protocol.materials || []).map((m) => `${m.name || ''} ${m.desc || ''}`),
      ...(Array.isArray(protocol.readyMadeKeywords) ? protocol.readyMadeKeywords : []),
    ]
      .join(' ')
      .toLowerCase();
    const detailLower = [
      protocol.threatLevelText || '',
      ...(protocol.steps || []).map((s) => `${s.title || ''} ${s.description || ''}`),
    ]
      .join(' ')
      .toLowerCase();
    return { titleLower, summaryAndMatsLower, detailLower };
  }

  private static rankCatalogItems(
    items: AffiliateGearItem[],
    protocol: Protocol,
    excludedIds: Set<string>
  ): Array<{ item: AffiliateGearItem; idx: number; score: number }> {
    const { titleLower, summaryAndMatsLower, detailLower } = this.buildProtocolCorpus(protocol);
    return items
      .filter((item) => item && item.id && !excludedIds.has(item.id))
      .map((item, idx) => ({
        item,
        idx,
        score: this.scoreGearForProtocol(item, titleLower, summaryAndMatsLower, detailLower, protocol.category),
      }))
      .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
  }

  /**
   * 프로토콜의 명시적 `recommendedGearIds` 또는 제목·본문·카테고리 적합도를 바탕으로 1~2종 대안 장비를 선별한다.
   */
  public static selectMatchedGearItems(
    protocol: Protocol,
    catalog: KoreanAffiliateCatalog,
    maxItems: number = 2
  ): AffiliateGearItem[] {
    if (!catalog.items || catalog.items.length === 0 || maxItems <= 0) return [];

    const byId = new Map<string, AffiliateGearItem>();
    for (const item of catalog.items) {
      if (item && item.id) byId.set(item.id, item);
    }

    const selected: AffiliateGearItem[] = [];
    const selectedIds = new Set<string>();

    if (Array.isArray(protocol.recommendedGearIds)) {
      for (const id of protocol.recommendedGearIds) {
        const hit = byId.get(id);
        if (hit && !selectedIds.has(hit.id)) {
          selected.push(hit);
          selectedIds.add(hit.id);
          if (selected.length >= maxItems) return selected;
        }
      }
    }

    const ranked = this.rankCatalogItems(catalog.items, protocol, selectedIds);
    // 키워드/제목 적합도가 충분한 항목(score >= 15) 우선 선별 후, 부족 시 카테고리·양수 점수 순으로 보충한다.
    const highRelevance = ranked.filter((entry) => entry.score >= 15);
    const positiveScore = ranked.filter((entry) => entry.score > 0 && entry.score < 15);
    const fallbackPool = ranked.filter((entry) => entry.score <= 0);

    for (const entry of [...highRelevance, ...positiveScore, ...fallbackPool]) {
      if (selected.length >= maxItems) break;
      selected.push(entry.item);
      selectedIds.add(entry.item.id);
    }

    return selected;
  }

  /**
   * 한국어(`ko`) 상세 페이지 전용 제휴 추천 및 공정위 고지 정보를 계산한다.
   * 비한국어(`en`, `ja`, `es`, `de`, `pt`, `zh-TW`)에서는 무조건 빈 결과를 반환한다.
   */
  public static resolveProtocolAffiliateGear(
    protocol: Protocol,
    catalog: KoreanAffiliateCatalog,
    locale: SupportedLocale = 'ko',
    maxItems: number = 2,
    env: NodeJS.ProcessEnv = process.env
  ): ProtocolAffiliateResolution {
    if (locale !== 'ko') {
      return {
        locale,
        matchedItems: [],
        activeItems: [],
        dynamicBanner: null,
        disclosureNotice: '',
        hasAffiliateContent: false,
      };
    }

    const matchedItems = this.selectMatchedGearItems(protocol, catalog, maxItems);
    const activeItems: AffiliateGearItem[] = [];
    const seenActive = new Set<string>();

    for (const item of matchedItems) {
      if (this.isValidCoupangAffiliateUrl(item.coupangUrl) && !seenActive.has(item.id)) {
        activeItems.push(item);
        seenActive.add(item.id);
      }
    }

    // matchedItems 중 쿠팡 URL이 아직 미등록인 슬롯이 남아 있을 때만 유효 URL 보유 후보로 보충한다.
    if (activeItems.length < maxItems) {
      const validPool = catalog.items.filter((item) => item && this.isValidCoupangAffiliateUrl(item.coupangUrl));
      const additionalActive = this.rankCatalogItems(validPool, protocol, seenActive).filter(
        (entry) => entry.score > 0
      );

      for (const entry of additionalActive) {
        if (activeItems.length >= maxItems) break;
        activeItems.push(entry.item);
        seenActive.add(entry.item.id);
      }
    }

    const dynamicBanner =
      activeItems.length === 0 ? this.sanitizeDynamicBannerConfig(catalog.dynamicBanner, env) : null;

    const hasAffiliateContent = activeItems.length > 0 || dynamicBanner !== null;

    return {
      locale,
      matchedItems,
      activeItems,
      dynamicBanner,
      disclosureNotice: catalog.disclosureNotice || DEFAULT_FTC_COUPANG_DISCLOSURE,
      hasAffiliateContent,
    };
  }
}
