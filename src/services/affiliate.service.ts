import fs from 'node:fs';
import path from 'node:path';
import type { Protocol, ProtocolCategory } from '../types/index.ts';
import type { SupportedLocale } from '../i18n/locales.ts';

/**
 * [Master Switch]
 * Google AdSense 승인 완료 전까지 쿠팡 파트너스 제휴 영역(상단 고지 + 하단 상품 카드)을 완전 비활성화한다.
 */
export const AFFILIATE_ENABLED = false;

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
 * 한국어 페이지(`ko`) 전용 제휴 비상용품 서비스
 * - AFFILIATE_ENABLED = false 동안 전 페이지 완전 비노출
 * - 향후 재활성화 시에도 자동 키워드 억지 매칭 금지: 명시적 `recommendedGearIds` 수동 지정 항목만 허용
 */
export class AffiliateService {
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

  /**
   * 100% 직접 수동 지정(`protocol.recommendedGearIds`)만 허용한다.
   * 키워드/카테고리 자동 억지 매칭은 영구 제거되었다.
   */
  public static selectMatchedGearItems(
    protocol: Protocol,
    catalog: KoreanAffiliateCatalog,
    maxItems: number = 2
  ): AffiliateGearItem[] {
    if (!catalog.items || catalog.items.length === 0 || maxItems <= 0) return [];
    if (!Array.isArray(protocol.recommendedGearIds) || protocol.recommendedGearIds.length === 0) {
      return [];
    }

    const byId = new Map<string, AffiliateGearItem>();
    for (const item of catalog.items) {
      if (item && item.id) byId.set(item.id, item);
    }

    const selected: AffiliateGearItem[] = [];
    const selectedIds = new Set<string>();
    for (const id of protocol.recommendedGearIds) {
      const hit = byId.get(id);
      if (hit && !selectedIds.has(hit.id)) {
        selected.push(hit);
        selectedIds.add(hit.id);
        if (selected.length >= maxItems) break;
      }
    }
    return selected;
  }

  public static resolveProtocolAffiliateGear(
    protocol: Protocol,
    catalog: KoreanAffiliateCatalog,
    locale: SupportedLocale = 'ko',
    maxItems: number = 2,
    _env: NodeJS.ProcessEnv = process.env,
    options?: { forceEnable?: boolean }
  ): ProtocolAffiliateResolution {
    const enabled = options?.forceEnable === true ? true : AFFILIATE_ENABLED;
    if (!enabled || locale !== 'ko') {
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

    return {
      locale,
      matchedItems,
      activeItems,
      dynamicBanner: null,
      disclosureNotice: catalog.disclosureNotice || DEFAULT_FTC_COUPANG_DISCLOSURE,
      hasAffiliateContent: activeItems.length > 0,
    };
  }
}
