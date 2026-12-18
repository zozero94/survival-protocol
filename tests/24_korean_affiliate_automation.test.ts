import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  AffiliateService,
  DEFAULT_FTC_COUPANG_DISCLOSURE,
  type KoreanAffiliateCatalog,
} from '../src/services/affiliate.service.ts';
import {
  renderKoreanAffiliateDisclosure,
  renderKoreanAffiliateGearSection,
} from '../src/components/protocol/KoreanAffiliateGear.ts';
import { renderCanonicalProtocolPage } from '../src/render.ts';
import { SUPPORTED_LOCALES, type SupportedLocale } from '../src/i18n/locales.ts';
import type { Protocol } from '../src/types/index.ts';
import {
  formatCoupangGmtTimestamp,
  buildCoupangAuthorizationHeader,
  pickBestCoupangProduct,
  parseSyncCliArgs,
} from '../scripts/sync-coupang.ts';

describe('🛒 [Suite 24: 한국어 전용 쿠팡 파트너스 자동 매칭 · 공정위 고지 · 다국어 격리 검증]', () => {
  const protocolsDir = path.resolve('content/protocols');
  const localesDir = path.join(protocolsDir, 'locales');
  const catalogPath = path.resolve('content/affiliates/coupang-ko.json');

  test('24-1: 전체 마스터 프로토콜이 비상용품 카탈로그에서 1~2개 연관 장비를 자동 선별하고 recommendedGearIds 우선순위를 준수해야 한다', () => {
    const catalog = AffiliateService.loadKoreanCatalog(catalogPath);
    assert.ok(catalog.items.length >= 16, '한국어 비상용품 카탈로그는 16종 이상이어야 함');

    const masterFiles = fs
      .readdirSync(protocolsDir)
      .filter((f) => /^\d+.*\.json$/.test(f))
      .sort();
    assert.ok(masterFiles.length >= 47, '최소 47개 이상의 마스터 프로토콜이 존재해야 함');

    for (const file of masterFiles) {
      const proto = JSON.parse(fs.readFileSync(path.join(protocolsDir, file), 'utf-8')) as Protocol;
      const matched = AffiliateService.selectMatchedGearItems(proto, catalog, 2);
      assert.strictEqual(matched.length, 2, `${proto.protocolId}는 2개 연관 비상용품이 자동 매칭되어야 함`);
    }

    const p01 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '01-water-purification.json'), 'utf-8')) as Protocol;
    const p01Matches = AffiliateService.selectMatchedGearItems(p01, catalog, 2);
    assert.strictEqual(p01Matches[0].id, 'water-filter', 'PR-01 정수기 첫 번째 추천은 water-filter여야 함');

    const p43 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '43-indoor-fire-smoke-door-seal.json'), 'utf-8')) as Protocol;
    const p43Matches = AffiliateService.selectMatchedGearItems(p43, catalog, 2);
    assert.strictEqual(p43Matches[0].id, 'fire-escape-mask', 'PR-43 실내 화재 첫 번째 추천은 fire-escape-mask여야 함');

    const p46 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '46-flooded-car-window-escape.json'), 'utf-8')) as Protocol;
    const p46Matches = AffiliateService.selectMatchedGearItems(p46, catalog, 2);
    assert.strictEqual(p46Matches[0].id, 'car-escape-hammer', 'PR-46 침수 차량 탈출 1순위는 car-escape-hammer여야 함');

    const p32 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '32-wartime-tourniquet-chest-seal.json'), 'utf-8')) as Protocol;
    const p32Matches = AffiliateService.selectMatchedGearItems(p32, catalog, 2);
    assert.strictEqual(p32Matches[0].id, 'first-aid-tourniquet', 'PR-32 대량 출혈 1순위는 first-aid-tourniquet여야 함');
    assert.equal(p32Matches.some((m) => m.id === 'car-escape-hammer'), false, 'PR-32 대량 출혈에 차량 탈출 망치가 매칭되어서는 안 됨');

    const p14 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '14-bone-needle-sinew-sewing.json'), 'utf-8')) as Protocol;
    const p14Matches = AffiliateService.selectMatchedGearItems(p14, catalog, 2);
    assert.equal(p14Matches.some((m) => m.id === 'car-escape-hammer'), false, 'PR-14 바느질 교범에 차량 탈출 망치가 매칭되어서는 안 됨');

    const customProto: Protocol = {
      ...p01,
      recommendedGearIds: ['emergency-toilet', 'fire-escape-mask'],
    };
    const customMatches = AffiliateService.selectMatchedGearItems(customProto, catalog, 2);
    assert.deepStrictEqual(
      customMatches.map((m) => m.id),
      ['emergency-toilet', 'fire-escape-mask'],
      '명시적 recommendedGearIds가 자동 스코어링보다 최우선 적용되어야 함'
    );
  });

  test('24-2: 한국어(ko) 페이지에만 제휴 카드 및 상단 공정위 고지가 렌더링되고 6대 비한국어 페이지에는 완전 격리되어야 한다', () => {
    const baseCatalog = AffiliateService.loadKoreanCatalog(catalogPath);
    const activeCatalog: KoreanAffiliateCatalog = {
      ...baseCatalog,
      items: baseCatalog.items.map((item) =>
        item.id === 'water-filter' || item.id === 'emergency-food-ration'
          ? {
              ...item,
              coupangUrl: `https://link.coupang.com/a/test-${item.id}`,
              productImageUrl: 'https://thumbnail10.coupangcdn.com/thumbnails/remote/230x230ex/sample.jpg',
              priceText: '29,900원',
            }
          : item
      ),
    };

    const koProto = JSON.parse(fs.readFileSync(path.join(protocolsDir, '01-water-purification.json'), 'utf-8')) as Protocol;
    const enProto = JSON.parse(fs.readFileSync(path.join(localesDir, '01-water-purification.en.json'), 'utf-8')) as Protocol;
    const jaProto = JSON.parse(fs.readFileSync(path.join(localesDir, '01-water-purification.ja.json'), 'utf-8')) as Protocol;
    const esProto = JSON.parse(fs.readFileSync(path.join(localesDir, '01-water-purification.es.json'), 'utf-8')) as Protocol;
    const deProto = JSON.parse(fs.readFileSync(path.join(localesDir, '01-water-purification.de.json'), 'utf-8')) as Protocol;
    const ptProto = JSON.parse(fs.readFileSync(path.join(localesDir, '01-water-purification.pt.json'), 'utf-8')) as Protocol;
    const zhProto = JSON.parse(fs.readFileSync(path.join(localesDir, '01-water-purification.zh-TW.json'), 'utf-8')) as Protocol;

    const pMap: Partial<Record<SupportedLocale, Protocol>> = {
      ko: koProto,
      en: enProto,
      ja: jaProto,
      es: esProto,
      de: deProto,
      pt: ptProto,
      'zh-TW': zhProto,
    };

    const koResolution = AffiliateService.resolveProtocolAffiliateGear(koProto, activeCatalog, 'ko', 2, {});
    assert.strictEqual(koResolution.hasAffiliateContent, true);
    assert.ok(koResolution.activeItems.length >= 1 && koResolution.activeItems[0].id === 'water-filter');

    const koHtml = renderCanonicalProtocolPage(pMap, {}, 'ko', undefined, '/', {}, [], koResolution);
    assert.ok(koHtml.includes('id="ko-affiliate-disclosure"'), 'ko HTML에 상단 공정위 고지 포함 필수');
    assert.ok(koHtml.includes('id="ko-affiliate-gear-section"'), 'ko HTML에 하단 완제품 추천 섹션 포함 필수');
    assert.ok(koHtml.includes('https://link.coupang.com/a/test-water-filter'), 'ko HTML에 활성 쿠팡 링크 포함 필수');

    const disclosurePos = koHtml.indexOf('id="ko-affiliate-disclosure"');
    const checklistPos = koHtml.indexOf('id="ui-checklist-title"');
    const gearPos = koHtml.indexOf('id="ko-affiliate-gear-section"');
    const relatedPos = koHtml.indexOf('id="related-protocols-section"');
    assert.ok(disclosurePos > 0 && disclosurePos < checklistPos, '공정위 고지는 본문 체크리스트 상단에 배치되어야 함');
    assert.ok(gearPos > checklistPos, '완제품 추천 카드는 체크리스트·본문 하단에 배치되어야 함');
    if (relatedPos > 0) {
      assert.ok(gearPos < relatedPos, '완제품 추천 카드는 연관 교범 추천 섹션 위에 배치되어야 함');
    }

    for (const locale of Object.keys(SUPPORTED_LOCALES) as SupportedLocale[]) {
      if (locale === 'ko') continue;
      const nonKoRes = AffiliateService.resolveProtocolAffiliateGear(koProto, activeCatalog, locale, 2, {});
      assert.strictEqual(nonKoRes.hasAffiliateContent, false, `${locale} 리졸버는 항상 비활성(empty)이어야 함`);
      const nonKoHtml = renderCanonicalProtocolPage(pMap, {}, locale, undefined, '/', {}, [], koResolution);
      assert.strictEqual(nonKoHtml.includes('ko-affiliate-disclosure'), false, `${locale} HTML에 공정위 배너 노출 금지`);
      assert.strictEqual(nonKoHtml.includes('ko-affiliate-gear-section'), false, `${locale} HTML에 쿠팡 추천 카드 노출 금지`);
      assert.strictEqual(nonKoHtml.includes('link.coupang.com'), false, `${locale} HTML에 쿠팡 링크 노출 금지`);
      assert.strictEqual(nonKoHtml.includes('ads-partners.coupang.com'), false, `${locale} HTML에 쿠팡 배너 스크립트 노출 금지`);
    }
  });

  test('24-3: 미설정 카탈로그 방어 및 실제 빌드된 한국어·비한국어 6개 언어 페이지 격리 상태가 정확해야 한다', () => {
    const catalog = AffiliateService.loadKoreanCatalog(catalogPath);
    const emptyCatalog: KoreanAffiliateCatalog = {
      ...catalog,
      dynamicBanner: { ...catalog.dynamicBanner, enabled: false, widgetId: '', trackingCode: '' },
      items: catalog.items.map((it) => ({ ...it, coupangUrl: '' })),
    };
    const p01 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '01-water-purification.json'), 'utf-8')) as Protocol;
    const emptyRes = AffiliateService.resolveProtocolAffiliateGear(p01, emptyCatalog, 'ko', 2, {});
    assert.strictEqual(emptyRes.hasAffiliateContent, false);
    assert.strictEqual(emptyRes.activeItems.length, 0);
    assert.strictEqual(emptyRes.dynamicBanner, null);

    const builtKoP01 = fs.readFileSync(path.resolve('public/protocol-01.html'), 'utf-8');
    assert.ok(builtKoP01.includes('id="ko-affiliate-disclosure"'), '한국어 빌드 HTML에 공정위 고지 포함 필수');
    assert.ok(builtKoP01.includes('id="ko-affiliate-gear-section"'), '한국어 빌드 HTML에 추천 완제품 섹션 포함 필수');
    assert.ok(builtKoP01.includes('https://link.coupang.com/a/jzPG9f6OXI'), '한국어 빌드 HTML에 정수 필터 쿠팡 링크 포함 필수');
    assert.ok(builtKoP01.includes('rel="sponsored noopener noreferrer"'));

    for (const slug of ['en', 'ja', 'es', 'de', 'pt', 'zh-tw']) {
      const builtNonKo = fs.readFileSync(path.resolve(`public/${slug}/protocol-01.html`), 'utf-8');
      assert.strictEqual(builtNonKo.includes('id="ko-affiliate-disclosure"'), false, `${slug} 빌드 HTML에 공정위 고지 노출 금지`);
      assert.strictEqual(builtNonKo.includes('id="ko-affiliate-gear-section"'), false, `${slug} 빌드 HTML에 쿠팡 섹션 노출 금지`);
      assert.strictEqual(builtNonKo.includes('link.coupang.com'), false, `${slug} 빌드 HTML에 쿠팡 링크 노출 금지`);
    }
  });

  test('24-4: 공정위 2024.12 단정형 문구, sponsored 속성, URL 보안 검증 및 data-proto 바인딩 무결성을 충족해야 한다', () => {
    const baseCatalog = AffiliateService.loadKoreanCatalog(catalogPath);
    assert.ok(DEFAULT_FTC_COUPANG_DISCLOSURE.includes('제공받습니다'), '공정위 문구는 단정형 표현이어야 함');
    assert.strictEqual(baseCatalog.disclosureNotice.includes('받을 수 있음'), false, '불확정 조건부 표현 금지');

    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('https://link.coupang.com/a/abc123'), true);
    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('https://coupa.ng/bXyZ12'), true);
    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('http://link.coupang.com/a/abc123'), false);
    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('https://www.coupang.com/vp/products/1'), false);
    assert.strictEqual(AffiliateService.isValidCoupangAffiliateUrl('javascript:alert(1)'), false);

    assert.strictEqual(
      AffiliateService.isValidCoupangProductImageUrl('https://thumbnail10.coupangcdn.com/thumbnails/a.jpg'),
      true
    );
    assert.strictEqual(AffiliateService.isValidCoupangProductImageUrl('https://evil.example.com/a.jpg'), false);

    const p01 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '01-water-purification.json'), 'utf-8')) as Protocol;
    const activeCatalog: KoreanAffiliateCatalog = {
      ...baseCatalog,
      items: baseCatalog.items.map((it) =>
        it.id === 'water-filter'
          ? { ...it, coupangUrl: 'https://link.coupang.com/a/sample-ok', priceText: '31,000원' }
          : it
      ),
    };
    const res = AffiliateService.resolveProtocolAffiliateGear(p01, activeCatalog, 'ko', 2, {});
    const combinedHtml = `${renderKoreanAffiliateDisclosure(res, 'ko')}\n${renderKoreanAffiliateGearSection(res, 'ko')}`;

    assert.ok(combinedHtml.includes('rel="sponsored noopener noreferrer"'), 'sponsored 링크 속성 필수');
    assert.ok(combinedHtml.includes('target="_blank"'), '새 탭 열기 필수');
    assert.strictEqual(combinedHtml.includes('PR-01'), false, '비번호 정책 준수: PR-XX 미노출');

    const tagRegex = /<([a-zA-Z0-9-]+)([^>]*)>([^<]*[가-힣]+[^<]*)<\/\1>/g;
    let m: RegExpExecArray | null;
    while ((m = tagRegex.exec(combinedHtml)) !== null) {
      assert.ok(
        m[2].includes('data-proto='),
        `한글을 포함한 모든 태그는 Suite 5 다국어 바인딩 규칙(data-proto)을 만족해야 함: <${m[1]}${m[2]}>${m[3]}</${m[1]}>`
      );
    }
  });

  test('24-5: 다이나믹 배너 폴백이 유효한 설정/환경변수에서만 한국어 iframe을 생성하고 비정상 ID를 차단해야 한다', () => {
    const baseCatalog = AffiliateService.loadKoreanCatalog(catalogPath);
    const emptyLinkCatalog: KoreanAffiliateCatalog = {
      ...baseCatalog,
      items: baseCatalog.items.map((it) => ({ ...it, coupangUrl: '' })),
    };
    const p01 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '01-water-purification.json'), 'utf-8')) as Protocol;

    const envRes = AffiliateService.resolveProtocolAffiliateGear(p01, emptyLinkCatalog, 'ko', 2, {
      COUPANG_DYNAMIC_BANNER_ID: '812345',
      COUPANG_TRACKING_CODE: 'AF9876543',
      COUPANG_SUB_ID: 'survival-test',
    });
    assert.strictEqual(envRes.hasAffiliateContent, true);
    assert.ok(envRes.dynamicBanner !== null);

    const bannerHtml = renderKoreanAffiliateGearSection(envRes, 'ko');
    assert.ok(bannerHtml.includes('https://ads-partners.coupang.com/widgets.html?'));
    assert.ok(bannerHtml.includes('id=812345'));
    assert.ok(bannerHtml.includes('trackingCode=AF9876543'));
    assert.ok(bannerHtml.includes('subId=survival-test'));
    assert.ok(bannerHtml.includes('sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"'));
    assert.ok(bannerHtml.includes('referrerpolicy="no-referrer-when-downgrade"'));
    assert.strictEqual(renderKoreanAffiliateGearSection(envRes, 'en'), '', '다이나믹 배너도 비한국어에는 노출 금지');

    assert.strictEqual(
      AffiliateService.sanitizeDynamicBannerConfig({ enabled: true, widgetId: 'abc<script>', trackingCode: 'AF1234' }, {}),
      null
    );
  });

  test('24-6: Coupang Partners Open API 서명(HMAC-SHA256), GMT 시각 포맷 및 로켓배송 우선 선별이 정확해야 한다', () => {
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
      {
        productName: '일반 배송 1위 상품',
        productPrice: 12000,
        productUrl: 'https://link.coupang.com/a/non-rocket-1',
        isRocket: false,
        rank: 1,
      },
      {
        productName: '잘못된 일반 URL 상품',
        productPrice: 9000,
        productUrl: 'https://www.coupang.com/vp/products/999',
        isRocket: true,
        rank: 1,
      },
      {
        productName: '로켓배송 2위 상품',
        productPrice: 18500,
        productUrl: 'https://link.coupang.com/a/rocket-2',
        isRocket: true,
        rank: 2,
      },
    ]);
    assert.strictEqual(picked?.productUrl, 'https://link.coupang.com/a/rocket-2');

    const parsedCli = parseSyncCliArgs(['--dry-run', '--preview-matches', '--limit=5', '--only', 'water-filter']);
    assert.deepStrictEqual(parsedCli, {
      dryRun: true,
      previewMatches: true,
      force: false,
      onlyId: 'water-filter',
      limit: 5,
    });
  });
});
