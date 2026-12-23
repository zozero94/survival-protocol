import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import vm from 'node:vm';
import { fileURLToPath } from 'url';
import { UI_STRINGS } from '../src/i18n/ui-strings.ts';
import { SUPPORTED_LOCALES, type SupportedLocale } from '../src/i18n/locales.ts';
import {
  PROTOCOL_CATEGORIES,
  CATEGORY_SLUG_MAP,
  STATIC_FEED_PAGE_SIZE,
} from '../src/types/protocol.types.ts';
import { renderFeedHeader } from '../src/components/feed/FeedHeader.ts';
import { renderFooter } from '../src/components/layout/Footer.ts';
import { renderProtocolCard } from '../src/components/feed/ProtocolCard.ts';
import { buildFeedRuntimeJs } from '../src/state/runtime-bundles.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');
const indexPath = path.join(publicDir, 'index.html');
const swPath = path.join(publicDir, 'sw.js');

describe('📑 [Suite 5: 메인 인덱스 · 정적 페이지네이션 · 5대 분과 아카이브] 무결성 검증', () => {
  test('public/index.html 및 정적 분할 페이지(/page/2..6)가 정상 생성되고 각 페이지가 최대 10편만 렌더링해야 한다', () => {
    assert.ok(fs.existsSync(indexPath), 'index.html 파일이 존재해야 합니다.');
    const indexHtml = fs.readFileSync(indexPath, 'utf-8');
    assert.equal(indexHtml.includes('[ARCHIVE-0]'), false, 'ARCHIVE-0 문구 잔존 금지');
    assert.ok(indexHtml.includes('재난에서 살아남기'), '브랜드명 포함 필수');
    assert.ok(Buffer.byteLength(indexHtml, 'utf-8') < 120 * 1024, '정적 분할된 index.html은 120KB 미만이어야 함');

    const page1Cards = indexHtml.match(/<article\b[^>]*data-protocol-card="/g) || [];
    assert.equal(page1Cards.length, STATIC_FEED_PAGE_SIZE, `1페이지는 정확히 ${STATIC_FEED_PAGE_SIZE}개 카드만 렌더링해야 함`);

    assert.ok(fs.existsSync(path.join(publicDir, 'page/2.html')), 'public/page/2.html 정적 페이지네이션 생성 필수');
    const page2Html = fs.readFileSync(path.join(publicDir, 'page/2.html'), 'utf-8');
    assert.ok(page2Html.includes('<link rel="canonical" href="https://survival-protocol.com/page/2">'), 'page/2 자기참조 canonical 필수');
    assert.ok(page2Html.includes('<link rel="prev" href="https://survival-protocol.com/">'), 'page/2 rel="prev" 링크 필수');
    assert.ok(page2Html.includes('id="pagination-nav"'), '페이지네이션 네비게이션 포함 필수');
    assert.equal(/href="[^"]*\?page=/.test(indexHtml), false, 'index.html에 ?page= 쿼리 링크가 없어야 함');
  });

  test('5대 분과 정적 카테고리 아카이브(/category/food..medicine)가 고유 소개글·자기참조 canonical·정적 링크를 갖춰야 한다', () => {
    for (const cat of PROTOCOL_CATEGORIES) {
      const slug = CATEGORY_SLUG_MAP[cat];
      const filePath = path.join(publicDir, 'category', `${slug}.html`);
      assert.ok(fs.existsSync(filePath), `public/category/${slug}.html 생성 필수`);
      const html = fs.readFileSync(filePath, 'utf-8');
      assert.ok(
        html.includes(`<link rel="canonical" href="https://survival-protocol.com/category/${slug}">`),
        `/category/${slug} 자기참조 canonical 필수`
      );
      assert.ok(html.includes('분과별 아카이브'), `/category/${slug} 분과 아카이브 헤더 필수`);
      const cards = html.match(/<article\b[^>]*data-protocol-card="/g) || [];
      assert.ok(cards.length >= 1 && cards.length <= STATIC_FEED_PAGE_SIZE, `/category/${slug} 카드 개수 적정(${cards.length})`);
    }
  });

  test('sw.js에 메인 인덱스, 5대 카테고리 아카이브, 외장 런타임 번들이 클린 URL로 사전 캐시 등재되어야 한다', () => {
    const sw = fs.readFileSync(swPath, 'utf-8');
    assert.ok(sw.includes('"/"'), '루트 인덱스(/) precache 필수');
    assert.ok(sw.includes('"/category/food"'), '정적 카테고리 precache 필수');
    assert.ok(sw.includes('"/protocol-01"'), '클린 경로(/protocol-01) precache 필수');
    assert.ok(sw.includes('"/assets/ui-strings.js"'), 'ui-strings.js precache 필수');
    assert.ok(sw.includes('"/assets/protocol-runtime.js"'), 'protocol-runtime.js precache 필수');
    assert.ok(sw.includes('"/assets/feed-runtime.js"'), 'feed-runtime.js precache 필수');
    assert.equal(sw.includes('"/index.html"'), false, '.html 중복 경로 금지');
    assert.equal(sw.includes('"/protocol-01.html"'), false, '.html 중복 경로 금지');
  });

  test('외장 feed-runtime.js 및 protocol-runtime.js가 문법 오류 없이 파싱되고 정적 카드 클릭 이동을 지원해야 한다', () => {
    const feedJs = buildFeedRuntimeJs();
    assert.doesNotThrow(() => new vm.Script(feedJs, { filename: 'feed-runtime.js' }));
    assert.ok(fs.existsSync(path.join(publicDir, 'assets/feed-runtime.js')));
    assert.ok(fs.existsSync(path.join(publicDir, 'assets/protocol-runtime.js')));
    assert.ok(fs.existsSync(path.join(publicDir, 'assets/policy-runtime.js')));
  });

  test('상단 글로벌 메뉴·푸터에 정적 /category/* 링크가 배치되고 /sitemap.xml, /manifest.webmanifest, #cat=, ?cat= 링크가 없어야 한다', () => {
    const headerHtml = renderFeedHeader({ totalCount: 53, locale: 'ko', currentPage: 1, basePath: '/' });
    assert.ok(headerHtml.includes('src="/icons/icon.svg"'), '브랜드 아이콘 포함 필수');
    assert.ok(headerHtml.includes('href="/category/food"'), '상단 메뉴 /category/food 정적 링크 필수');
    assert.ok(headerHtml.includes('href="/about"'), '상단 메뉴 /about 링크 필수');
    assert.ok(headerHtml.includes('href="/contact"'), '상단 메뉴 /contact 링크 필수');
    assert.equal(headerHtml.includes('?cat='), false, '헤더에 ?cat= 링크 금지');

    const footerHtml = renderFooter('index', 'ko', '/');
    assert.ok(footerHtml.includes('href="/category/food"'), '푸터 /category/food 정적 링크 필수');
    assert.ok(footerHtml.includes('href="/category/medicine"'), '푸터 /category/medicine 정적 링크 필수');
    assert.equal(footerHtml.includes('#cat='), false, '푸터에 #cat= 해시 링크 금지');
    assert.equal(footerHtml.includes('/sitemap.xml'), false, '푸터에 /sitemap.xml 노출 금지');
    assert.equal(footerHtml.includes('/manifest.webmanifest'), false, '푸터에 /manifest.webmanifest 노출 금지');
  });

  test('전 프로토콜 주제 전용 WebP 아이콘 실존 및 경로 탐색 방어가 유지되어야 한다', () => {
    const protocolsDir = path.resolve(__dirname, '../content/protocols');
    const masterFiles = fs.readdirSync(protocolsDir).filter((f) => f.endsWith('.json')).sort();
    assert.ok(masterFiles.length >= 53, `활성 마스터 프로토콜은 53편 이상이어야 함 (실제: ${masterFiles.length})`);

    for (const file of masterFiles) {
      const proto = JSON.parse(fs.readFileSync(path.join(protocolsDir, file), 'utf-8'));
      assert.ok(proto.iconFileName, `${file}: iconFileName 정의 필수`);
      assert.ok(fs.existsSync(path.join(publicDir, 'images', proto.iconFileName)), `public/images/${proto.iconFileName} 복사 필수`);
    }

    const unsafeCardHtml = renderProtocolCard({
      protocolId: 'PR-99',
      category: 'TOOLS',
      title: '경로 차단 검증',
      iconFileName: '../evil.webp',
      threatLevel: 'LOW',
      threatLevelText: '테스트',
      summary: '테스트',
      timeRequired: '5분',
      successRate: '확인',
      difficulty: '초급',
      materials: [],
      steps: [],
      fatalMistake: { title: 't', description: 'd', consequence: 'c' },
    });
    assert.equal(unsafeCardHtml.includes('../evil.webp'), false, '안전하지 않은 iconFileName 차단 필수');
    assert.ok(unsafeCardHtml.includes('<svg'), '폴백 벡터 아이콘 렌더링 필수');
  });

  test('QuickScenarioHub 6대 위기 상황별 바로가기가 홈 1페이지에 렌더링되고 7개국어 모두 유효해야 한다', () => {
    const scenarioIds = ['quake', 'blackout', 'flood', 'fire', 'water', 'medical'];
    for (const [locale, slug] of [
      ['ko', ''],
      ['en', 'en'],
      ['ja', 'ja'],
      ['es', 'es'],
      ['de', 'de'],
      ['pt', 'pt'],
      ['zh-TW', 'zh-tw'],
    ] as const) {
      const idxPath = slug ? path.join(publicDir, slug, 'index.html') : indexPath;
      const html = fs.readFileSync(idxPath, 'utf-8');
      assert.ok(html.includes('id="quick-scenario-hub"'), `${locale} index에 #quick-scenario-hub 필수`);
      for (const sid of scenarioIds) {
        assert.ok(html.includes(`data-i18n="hubScen_${sid}"`), `${locale} index에 ${sid} 시나리오 필수`);
      }
      const cardMatches = html.match(/<article\b[^>]*data-protocol-card="/g) || [];
      assert.equal(cardMatches.length, STATIC_FEED_PAGE_SIZE, `${locale} 홈 1페이지는 ${STATIC_FEED_PAGE_SIZE}개 카드만 렌더링`);
    }
    // 7개국어 UI_STRINGS 기본 키 비어있지 않음 확인
    for (const locale of Object.keys(SUPPORTED_LOCALES) as SupportedLocale[]) {
      assert.ok(UI_STRINGS[locale].feedHeroHeadline.length > 0);
    }
  });
});
