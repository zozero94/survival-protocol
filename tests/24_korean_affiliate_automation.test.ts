import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  AFFILIATE_ENABLED,
  AffiliateService,
  DEFAULT_FTC_COUPANG_DISCLOSURE,
  type KoreanAffiliateCatalog,
} from '../src/services/affiliate.service.ts';
import {
  renderKoreanAffiliateDisclosure,
  renderKoreanAffiliateGearSection,
} from '../src/components/protocol/KoreanAffiliateGear.ts';
import { SUPPORTED_LOCALES, type SupportedLocale } from '../src/i18n/locales.ts';
import type { Protocol } from '../src/types/index.ts';
import {
  formatCoupangGmtTimestamp,
  buildCoupangAuthorizationHeader,
  pickBestCoupangProduct,
  parseSyncCliArgs,
} from '../scripts/sync-coupang.ts';

describe('🛒 [Suite 24: 쿠팡 파트너스 비활성화(AdSense 심사 모드) · 수동 매칭 전용 · 보안 검증]', () => {
  const protocolsDir = path.resolve('content/protocols');
  const catalogPath = path.resolve('content/affiliates/coupang-ko.json');

  test('24-1: AdSense 승인 전까지 AFFILIATE_ENABLED는 false이며, 키워드 자동 억지 매칭이 영구 제거되어야 한다', () => {
    assert.strictEqual(AFFILIATE_ENABLED, false, 'AdSense 승인 전까지 AFFILIATE_ENABLED는 반드시 false여야 함');
    const catalog = AffiliateService.loadKoreanCatalog(catalogPath);
    const p01 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '01-water-purification.json'), 'utf-8')) as Protocol;

    // recommendedGearIds가 없는 프로토콜은 자동 매칭 0건
    const noManualProto: Protocol = { ...p01, recommendedGearIds: undefined };
    assert.deepStrictEqual(
      AffiliateService.selectMatchedGearItems(noManualProto, catalog, 2),
      [],
      '자동 키워드 매칭 금지: recommendedGearIds 미지정 시 0건 반환'
    );

    // 기본(AFFILIATE_ENABLED=false)에서는 명시적 ID가 있어도 비노출
    const manualProto: Protocol = { ...p01, recommendedGearIds: ['water-filter'] };
    const defaultRes = AffiliateService.resolveProtocolAffiliateGear(manualProto, catalog, 'ko', 2, {});
    assert.strictEqual(defaultRes.hasAffiliateContent, false);
    assert.strictEqual(defaultRes.activeItems.length, 0);
  });

  test('24-2: 빌드된 모든 한국어 및 6대 외국어 HTML에 쿠팡 제휴 고지 및 상품 카드가 0건이어야 한다', () => {
    const publicDir = path.resolve('public');
    const masterCount = fs.readdirSync(path.resolve('content/protocols')).filter((f) => f.endsWith('.json')).length;
    const koFiles = fs.readdirSync(publicDir).filter((f) => /^protocol-\d+\.html$/.test(f));
    assert.strictEqual(koFiles.length, masterCount);
    for (const file of koFiles) {
      const html = fs.readFileSync(path.join(publicDir, file), 'utf-8');
      assert.strictEqual(html.includes('ko-affiliate-disclosure'), false, `${file}: 제휴 고지 비노출 필수`);
      assert.strictEqual(html.includes('ko-affiliate-gear-section'), false, `${file}: 제휴 카드 비노출 필수`);
      assert.strictEqual(html.includes('link.coupang.com'), false, `${file}: 쿠팡 링크 비노출 필수`);
    }
  });

  test('24-3: forceEnable 단위 테스트 모드에서도 명시적 수동 ID만 한국어(ko)에만 허용하고 비한국어는 격리해야 한다', () => {
    const baseCatalog = AffiliateService.loadKoreanCatalog(catalogPath);
    const activeCatalog: KoreanAffiliateCatalog = {
      ...baseCatalog,
      items: baseCatalog.items.map((item) =>
        item.id === 'water-filter'
          ? { ...item, coupangUrl: 'https://link.coupang.com/a/test-water-filter', priceText: '29,900원' }
          : item
      ),
    };
    const p01 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '01-water-purification.json'), 'utf-8')) as Protocol;
    const manualProto: Protocol = { ...p01, recommendedGearIds: ['water-filter'] };

    const koRes = AffiliateService.resolveProtocolAffiliateGear(manualProto, activeCatalog, 'ko', 2, {}, { forceEnable: true });
    assert.strictEqual(koRes.hasAffiliateContent, true);
    assert.strictEqual(koRes.activeItems.length, 1);
    assert.strictEqual(koRes.activeItems[0].id, 'water-filter');

    const html = `${renderKoreanAffiliateDisclosure(koRes, 'ko')}\n${renderKoreanAffiliateGearSection(koRes, 'ko')}`;
    assert.ok(html.includes('rel="sponsored noopener noreferrer"'));
    assert.ok(DEFAULT_FTC_COUPANG_DISCLOSURE.includes('제공받습니다'));

    for (const locale of Object.keys(SUPPORTED_LOCALES) as SupportedLocale[]) {
      if (locale === 'ko') continue;
      const nonKoRes = AffiliateService.resolveProtocolAffiliateGear(manualProto, activeCatalog, locale, 2, {}, { forceEnable: true });
      assert.strictEqual(nonKoRes.hasAffiliateContent, false);
    }
  });

  test('24-4: 쿠팡 URL 보안 검증 및 Open API 서명 유틸리티가 정상 동작해야 한다', () => {
    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('https://link.coupang.com/a/abc123'), true);
    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('https://coupa.ng/bXyZ12'), true);
    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('https://www.coupang.com/vp/products/1'), false);
    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('javascript:alert(1)'), false);
    assert.strictEqual(AffiliateService.isValidCoupangProductImageUrl('https://thumbnail10.coupangcdn.com/a.jpg'), true);
    assert.strictEqual(AffiliateService.isValidCoupangProductImageUrl('https://evil.example.com/a.jpg'), false);

    const fixedDate = new Date('2026-12-18T06:05:09Z');
    assert.strictEqual(formatCoupangGmtTimestamp(fixedDate), '261218T060509Z');
    const header = buildCoupangAuthorizationHeader({
      accessKey: 'test-access-key',
      secretKey: 'test-secret-key',
      method: 'get',
      path: '/v2/providers/affiliate_open_api/apis/openapi/v1/products/search',
      query: 'keyword=test&limit=5',
      date: fixedDate,
    });
    const expectedMsg = '261218T060509ZGET/v2/providers/affiliate_open_api/apis/openapi/v1/products/searchkeyword=test&limit=5';
    const expectedSig = crypto.createHmac('sha256', 'test-secret-key').update(expectedMsg, 'utf-8').digest('hex');
    assert.strictEqual(
      header,
      `CEA algorithm=HmacSHA256, access-key=test-access-key, signed-date=261218T060509Z, signature=${expectedSig}`
    );

    const picked = pickBestCoupangProduct([
      { productName: '일반 1위', productPrice: 12000, productUrl: 'https://link.coupang.com/a/1', isRocket: false, rank: 1 },
      { productName: '로켓 2위', productPrice: 18500, productUrl: 'https://link.coupang.com/a/2', isRocket: true, rank: 2 },
    ]);
    assert.strictEqual(picked?.productUrl, 'https://link.coupang.com/a/2');

    assert.deepStrictEqual(parseSyncCliArgs(['--dry-run', '--preview-matches', '--limit=5', '--only', 'water-filter']), {
      dryRun: true,
      previewMatches: true,
      force: false,
      onlyId: 'water-filter',
      limit: 5,
    });
  });
});
