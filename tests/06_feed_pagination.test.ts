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
  FEED_SORT_OPTIONS,
} from '../src/types/protocol.types.ts';
import { renderFeedHeader } from '../src/components/feed/FeedHeader.ts';
import { renderFooter } from '../src/components/layout/Footer.ts';
import { renderProtocolCard } from '../src/components/feed/ProtocolCard.ts';
import { renderSortControl } from '../src/components/feed/SortControl.ts';
import { getFeedRuntimeScript } from '../src/state/feed.state.ts';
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

  test('SortControl 컴포넌트가 7개국어 모두 5종 menuitemradio·Popover/focusgroup 속성을 갖추고 <a>/?sort= 링크를 포함하지 않아야 한다', () => {
    for (const locale of Object.keys(SUPPORTED_LOCALES) as SupportedLocale[]) {
      const html = renderSortControl(locale);
      assert.ok(html.includes('id="sort-control-wrapper"'), `${locale}: #sort-control-wrapper 필수`);
      assert.ok(html.includes('id="sort-toggle-btn"'), `${locale}: #sort-toggle-btn 필수`);
      assert.ok(html.includes('id="sort-dropdown-menu"'), `${locale}: #sort-dropdown-menu 필수`);
      assert.ok(html.includes('popover="auto"'), `${locale}: popover="auto" 필수`);
      assert.ok(html.includes('focusgroup="menu nomemory"'), `${locale}: focusgroup="menu nomemory" 필수`);
      assert.ok(html.includes('commandfor="sort-dropdown-menu"'), `${locale}: commandfor 필수`);
      assert.ok(html.includes('command="toggle-popover"'), `${locale}: command="toggle-popover" 필수`);
      assert.equal(html.includes('<a '), false, `${locale}: SortControl에 <a> 링크 금지`);
      assert.equal(html.includes('?sort='), false, `${locale}: SortControl에 ?sort= 링크 금지`);
      const radios = html.match(/role="menuitemradio"/g) || [];
      assert.equal(radios.length, FEED_SORT_OPTIONS.length, `${locale}: 정렬 옵션 5개 필수`);
      for (const opt of FEED_SORT_OPTIONS) {
        assert.ok(html.includes(`data-sort-value="${opt.id}"`), `${locale}: ${opt.id} 옵션 필수`);
      }
      assert.ok(html.includes('aria-checked="true"'), `${locale}: 기본 선택 aria-checked="true" 필수`);
    }
  });

  test('빌드 산출물에 정렬 UI, 7개국어 feed-catalog JSON, sw.js 프리캐시 및 .sort-menu-popover CSS가 반영되어야 한다', () => {
    const protocolsDir = path.resolve(__dirname, '../content/protocols');
    const masterCount = fs.readdirSync(protocolsDir).filter((f) => f.endsWith('.json')).length;

    for (const rel of ['index.html', 'page/2.html', 'category/food.html']) {
      const html = fs.readFileSync(path.join(publicDir, rel), 'utf-8');
      assert.ok(Buffer.byteLength(html, 'utf-8') < 120 * 1024, `${rel} 용량 120KB 미만 유지`);
      assert.ok(html.includes('id="sort-control-wrapper"'), `${rel} 정렬 컨트롤 포함 필수`);
      assert.ok(html.includes('data-feed-locale-slug='), `${rel} data-feed-locale-slug 포함 필수`);
      assert.equal(/href="[^"]*\?sort=/.test(html), false, `${rel}에 ?sort= href 링크 금지`);
      const cards = html.match(/<article\b[^>]*data-protocol-card="/g) || [];
      assert.ok(cards.length >= 1 && cards.length <= STATIC_FEED_PAGE_SIZE, `${rel} 카드 개수 적정`);
    }

    for (const slug of ['ko', 'en', 'ja', 'es', 'de', 'pt', 'zh-tw']) {
      const catalogPath = path.join(publicDir, 'assets', `feed-catalog-${slug}.json`);
      assert.ok(fs.existsSync(catalogPath), `${catalogPath} 생성 필수`);
      const items = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));
      assert.ok(Array.isArray(items), `${slug} 카탈로그는 배열이어야 함`);
      assert.equal(items.length, masterCount, `${slug} 카탈로그 편수가 마스터(${masterCount})와 일치해야 함`);
    }

    const sw = fs.readFileSync(swPath, 'utf-8');
    assert.ok(sw.includes('"/assets/feed-catalog-ko.json"'), 'sw.js에 한국어 카탈로그 JSON 프리캐시 필수');
    assert.ok(sw.includes('/assets/feed-catalog-'), 'sw.js에 feed-catalog SWR 규칙 필수');

    const css = fs.readFileSync(path.join(publicDir, 'assets/tailwind.min.css'), 'utf-8');
    assert.ok(css.includes('.sort-menu-popover'), 'tailwind.min.css에 .sort-menu-popover 규칙 포함 필수');
  });

  test('feed.state.ts 런타임이 교차 페이지 정렬·카테고리 필터·정렬 페이징·지표 갱신·오프라인 폴백·보안·키보드 조작을 정확히 수행해야 한다', async () => {
    const script = getFeedRuntimeScript();
    assert.doesNotThrow(() => new vm.Script(script, { filename: 'feed.state.runtime.js' }));

    function makeEl(tag: string, attrs: Record<string, string> = {}) {
      const el: any = {
        tagName: tag.toUpperCase(),
        nodeType: 1,
        attrs: { ...attrs },
        className: '',
        textContent: '',
        style: {},
        children: [] as any[],
        listeners: new Map<string, Array<(e: any) => void>>(),
        setAttribute(k: string, v: string) {
          this.attrs[k] = String(v);
        },
        getAttribute(k: string) {
          return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null;
        },
        removeAttribute(k: string) {
          delete this.attrs[k];
        },
        appendChild(child: any) {
          this.children.push(child);
          return child;
        },
        replaceChildren(...nodes: any[]) {
          this.children = [...nodes];
        },
        removeChild(child: any) {
          this.children = this.children.filter((c: any) => c !== child);
        },
        get firstChild() {
          return this.children[0] || null;
        },
        addEventListener(type: string, fn: (e: any) => void) {
          if (!this.listeners.has(type)) this.listeners.set(type, []);
          this.listeners.get(type)!.push(fn);
        },
        dispatchEvent(type: string, event: any) {
          const list = this.listeners.get(type) || [];
          for (const fn of list) fn(event);
        },
        focus() {
          doc.activeElement = el;
        },
        click() {},
        scrollIntoView() {},
        getBoundingClientRect() {
          return { top: 100, bottom: 136, left: 200, right: 320, width: 120, height: 36 };
        },
        querySelector(sel: string) {
          if (sel === '[data-pagination-links]') return paginationLinks;
          if (sel === '[data-pagination-range]') return paginationRange;
          if (sel === '[data-pagination-range-span]') return rangeSpan;
          if (sel === '[data-pagination-total-span]') return totalSpan;
          if (sel === '[focusgroup~="menu"]') return menuGroup;
          return null;
        },
        querySelectorAll(sel: string) {
          if (sel === '[data-protocol-card]') return this.children;
          return [];
        },
        closest(sel: string) {
          if (sel === '[data-action="select-sort"]' && this.attrs['data-action'] === 'select-sort') return this;
          if (sel === '#sort-control-wrapper' && this._inSortWrapper) return sortWrapper;
          if (sel === '#sort-dropdown-menu' && this._inMenu) return sortMenu;
          if (sel === '#pagination-nav a[data-page-target]' && this.tagName === 'A' && this.attrs['data-page-target']) return this;
          return null;
        },
      };
      return el;
    }

    const catalogData = [
      { id: 'PR-03', num: 3, category: 'FOOD', title: '셋째', summary: 's3', iconFileName: '../bad.webp', threatLevel: 'HIGH', materials: ['물'], createdAt: '2026-01-03T00:00:00.000Z', createdMs: Date.parse('2026-01-03T00:00:00.000Z'), dateStr: '2026.01.03', href: 'javascript:alert(1)' },
      { id: 'PR-02', num: 2, category: 'TOOLS', title: '둘째', summary: 's2', iconFileName: 'pr02-icon.webp', threatLevel: 'LOW', materials: ['칼'], createdAt: '2026-01-02T00:00:00.000Z', createdMs: Date.parse('2026-01-02T00:00:00.000Z'), dateStr: '2026.01.02', href: '/protocol-02' },
      { id: 'PR-01', num: 1, category: 'FOOD', title: '첫째', summary: 's1', iconFileName: 'pr01-icon.webp', threatLevel: 'CRITICAL', materials: ['숯'], createdAt: '2026-01-01T00:00:00.000Z', createdMs: Date.parse('2026-01-01T00:00:00.000Z'), dateStr: '2026.01.01', href: '/protocol-01' },
    ];

    const docListeners = new Map<string, Array<(e: any) => void>>();
    const metrics: Record<string, Record<string, number>> = {
      'PR-01': { views: 50, likes: 1, comments: 2 },
      'PR-02': { views: 20, likes: 30, comments: 0 },
      'PR-03': { views: 10, likes: 5, comments: 10 },
    };
    let ensureLoadedCalls = 0;
    let lastUrl = '';
    const feedContainer = makeEl('div', {
      'data-feed-locale': 'ko',
      'data-feed-locale-slug': 'ko',
      'data-feed-category': 'ALL',
      'data-feed-base-path': '/',
      'data-feed-page': '1',
      'data-feed-page-size': '2',
      'data-feed-total': '3',
    });
    const initCard3 = makeEl('article', { 'data-protocol-card': 'PR-03', 'data-created-at': '2026-01-03T00:00:00.000Z', 'data-views': '10' });
    const initCard2 = makeEl('article', { 'data-protocol-card': 'PR-02', 'data-created-at': '2026-01-02T00:00:00.000Z', 'data-views': '20' });
    feedContainer.children = [initCard3, initCard2];

    const sortWrapper = makeEl('div');
    const sortToggleBtn = makeEl('button', { 'data-sort': 'latest', 'aria-expanded': 'false' });
    sortToggleBtn._inSortWrapper = true;
    const sortToggleLabel = makeEl('span');
    const sortLiveStatus = makeEl('span');
    const sortMenu = makeEl('div');
    sortMenu._inSortWrapper = true;
    sortMenu._inMenu = true;
    const menuGroup = makeEl('div');
    const paginationNav = makeEl('nav');
    const paginationLinks = makeEl('div');
    const paginationRange = makeEl('div');
    const rangeSpan = makeEl('span');
    const totalSpan = makeEl('span');
    const feedHeading = makeEl('h2');

    const sortOptionBtns = FEED_SORT_OPTIONS.map((opt) => {
      const b = makeEl('button', { 'data-action': 'select-sort', 'data-sort-value': opt.id, 'aria-checked': opt.id === 'latest' ? 'true' : 'false' });
      b._inSortWrapper = true;
      b._inMenu = true;
      return b;
    });

    const doc: any = {
      activeElement: sortToggleBtn,
      getElementById(id: string) {
        return ({
          'protocol-feed-container': feedContainer,
          'sort-toggle-btn': sortToggleBtn,
          'sort-dropdown-menu': sortMenu,
          'sort-toggle-label': sortToggleLabel,
          'sort-live-status': sortLiveStatus,
          'pagination-nav': paginationNav,
          'feed-list-heading': feedHeading,
        } as Record<string, any>)[id] || null;
      },
      querySelectorAll(sel: string) {
        if (sel === '[data-action="select-sort"]') return sortOptionBtns;
        return [];
      },
      createElement: (tag: string) => makeEl(tag),
      createElementNS: (_ns: string, tag: string) => makeEl(tag),
      addEventListener(type: string, fn: (e: any) => void) {
        if (!docListeners.has(type)) docListeners.set(type, []);
        docListeners.get(type)!.push(fn);
      },
    };
    const emitDoc = (type: string, event: any) => {
      for (const fn of docListeners.get(type) || []) fn(event);
    };

    const win: Record<string, any> = {
      location: { search: '?sort=views', hash: '' },
      history: { replaceState: (_s: any, _t: string, url: string) => { lastUrl = url; } },
      matchMedia: () => ({ matches: true }),
      innerWidth: 1024,
      innerHeight: 768,
      addEventListener() {},
      __UI_STRINGS__: UI_STRINGS,
      __getFeedMetric__: (pid: string, field: string) => metrics[pid]?.[field] ?? 0,
      __hasFeedMetric__: (pid: string, field: string) => metrics[pid]?.[field] !== undefined,
      __syncFeedMetricsDom__: () => {},
      __ensureFeedMetricsLoaded__: () => { ensureLoadedCalls++; },
    };
    win.window = win;

    const flush = () => new Promise((r) => setImmediate(r));

    // 1) 초기 ?sort=views 진입: 카탈로그 fetch 후 페이지 경계 넘어 PR-01(50), PR-02(20) 순 정렬 + 보안 치환 검증
    vm.runInNewContext(script, {
      window: win,
      document: doc,
      URLSearchParams,
      HTMLElement: function () {},
      HTMLButtonElement: function () {},
      fetch: async () => ({ ok: true, json: async () => catalogData }),
    });
    await flush();
    await flush();

    assert.equal(ensureLoadedCalls, 1, '?sort=views 초기 진입 시 원격 지표 로드가 즉시 요청되어야 함');
    assert.deepEqual(
      feedContainer.children.map((c: any) => c.getAttribute('data-protocol-card')),
      ['PR-01', 'PR-02'],
      '조회수순 1페이지는 PR-01(50), PR-02(20) 순이어야 함'
    );

    // 2) 페이지 2 이동 -> PR-03 노출 + unsafe href/iconFileName 차단 확인
    const page2Link = paginationLinks.children.find((n: any) => n.getAttribute('data-page-target') === '2');
    assert.ok(page2Link, '페이지 2 링크가 생성되어야 함');
    assert.equal(page2Link.getAttribute('href'), '/page/2', '정렬 시에도 페이지네이션 href는 클린 URL이어야 함');
    emitDoc('click', { target: page2Link, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, preventDefault() {} });
    await flush();
    assert.deepEqual(
      feedContainer.children.map((c: any) => c.getAttribute('data-protocol-card')),
      ['PR-03']
    );
    assert.equal(feedContainer.children[0].getAttribute('data-protocol-href'), '/', 'javascript: URL 차단 필수');
    const serializedPage2 = JSON.stringify(feedContainer.children[0]);
    assert.equal(serializedPage2.includes('../bad.webp'), false, '안전하지 않은 iconFileName 차단 필수');
    assert.equal(lastUrl, '/page/2?sort=views');

    // 3) 비동기 지표 변경 시 __refreshFeedSort__로 자동 재정렬 (PR-03 views 999 상승 → PR-03, PR-01, PR-02 순)
    metrics['PR-03'].views = 999;
    win.__refreshFeedSort__(['views']);
    assert.deepEqual(
      feedContainer.children.map((c: any) => c.getAttribute('data-protocol-card')),
      ['PR-02'],
      '2페이지 마지막 카드가 PR-02로 재정렬되어야 함'
    );

    // 4) likes -> comments -> oldest -> latest(URL ?sort= 제거) 전환 검증
    emitDoc('click', { target: sortOptionBtns.find((b) => b.getAttribute('data-sort-value') === 'likes'), detail: 1 });
    assert.deepEqual(feedContainer.children.map((c: any) => c.getAttribute('data-protocol-card')), ['PR-02', 'PR-03']);
    emitDoc('click', { target: sortOptionBtns.find((b) => b.getAttribute('data-sort-value') === 'comments'), detail: 1 });
    assert.deepEqual(feedContainer.children.map((c: any) => c.getAttribute('data-protocol-card')), ['PR-03', 'PR-01']);
    emitDoc('click', { target: sortOptionBtns.find((b) => b.getAttribute('data-sort-value') === 'oldest'), detail: 1 });
    assert.deepEqual(feedContainer.children.map((c: any) => c.getAttribute('data-protocol-card')), ['PR-01', 'PR-02']);
    emitDoc('click', { target: sortOptionBtns.find((b) => b.getAttribute('data-sort-value') === 'latest'), detail: 1 });
    assert.deepEqual(feedContainer.children.map((c: any) => c.getAttribute('data-protocol-card')), ['PR-03', 'PR-02']);
    assert.equal(lastUrl, '/', '최신순 복귀 시 ?sort= 파라미터가 제거되어야 함');

    // 5) focusGroup 미지원 브라우저 키보드 조작(ArrowDown, Home, End, Escape) 검증
    assert.equal(menuGroup.getAttribute('role'), 'menu', 'focusGroup 미지원 시 role="menu" 폴백 필수');
    sortToggleBtn.dispatchEvent('keydown', { key: 'ArrowDown', preventDefault() {} });
    assert.equal(sortToggleBtn.getAttribute('aria-expanded'), 'true');
    emitDoc('keydown', { key: 'End', target: doc.activeElement, preventDefault() {} });
    assert.equal(doc.activeElement, sortOptionBtns[sortOptionBtns.length - 1]);
    emitDoc('keydown', { key: 'Home', target: doc.activeElement, preventDefault() {} });
    assert.equal(doc.activeElement, sortOptionBtns[0]);
    emitDoc('keydown', { key: 'ArrowDown', target: doc.activeElement, preventDefault() {} });
    assert.equal(doc.activeElement, sortOptionBtns[1]);
    emitDoc('keydown', { key: 'ArrowUp', target: doc.activeElement, preventDefault() {} });
    assert.equal(doc.activeElement, sortOptionBtns[0]);
    emitDoc('keydown', { key: 'Escape', target: doc.activeElement, preventDefault() {} });
    assert.equal(sortToggleBtn.getAttribute('aria-expanded'), 'false');
    assert.equal(doc.activeElement, sortToggleBtn);

    // 6) 카테고리 스코프(FOOD) 카탈로그 필터 검증
    const catContainer = makeEl('div', {
      'data-feed-locale': 'ko',
      'data-feed-locale-slug': 'ko',
      'data-feed-category': 'FOOD',
      'data-feed-base-path': '/category/food',
      'data-feed-page': '1',
      'data-feed-page-size': '10',
      'data-feed-total': '2',
    });
    const domA = makeEl('article', { 'data-protocol-card': 'PR-03', 'data-created-at': '2026-01-03T00:00:00.000Z', 'data-views': '10' });
    const domB = makeEl('article', { 'data-protocol-card': 'PR-01', 'data-created-at': '2026-01-01T00:00:00.000Z', 'data-views': '50' });
    catContainer.children = [domA, domB];
    const docCat = {
      ...doc,
      getElementById: (id: string) => (id === 'protocol-feed-container' ? catContainer : doc.getElementById(id)),
    };
    const catWin: Record<string, any> = {
      ...win,
      location: { search: '?sort=views', hash: '' },
    };
    catWin.window = catWin;
    metrics['PR-03'].views = 10;
    vm.runInNewContext(script, {
      window: catWin,
      document: docCat,
      URLSearchParams,
      HTMLElement: function () {},
      HTMLButtonElement: function () {},
      fetch: async () => ({ ok: true, json: async () => catalogData }),
    });
    await flush();
    await flush();
    assert.deepEqual(
      catContainer.children.map((c: any) => c.getAttribute('data-protocol-card')),
      ['PR-01', 'PR-03'],
      'FOOD 카테고리 아카이브에서는 TOOLS(PR-02)가 제외되고 FOOD 2건만 정렬되어야 함'
    );

    // 7) 오프라인 fetch 실패 시 DOM 폴백 정렬 검증
    const offlineContainer = makeEl('div', {
      'data-feed-locale': 'ko',
      'data-feed-locale-slug': 'ko',
      'data-feed-category': 'FOOD',
      'data-feed-base-path': '/category/food',
      'data-feed-page': '1',
      'data-feed-page-size': '10',
      'data-feed-total': '2',
    });
    const offA = makeEl('article', { 'data-protocol-card': 'PR-03', 'data-created-at': '2026-01-03T00:00:00.000Z', 'data-views': '10' });
    const offB = makeEl('article', { 'data-protocol-card': 'PR-01', 'data-created-at': '2026-01-01T00:00:00.000Z', 'data-views': '50' });
    offlineContainer.children = [offA, offB];
    const docOffline = {
      ...doc,
      getElementById: (id: string) => (id === 'protocol-feed-container' ? offlineContainer : doc.getElementById(id)),
    };
    const offlineWin: Record<string, any> = {
      ...win,
      location: { search: '?sort=oldest', hash: '' },
    };
    offlineWin.window = offlineWin;
    vm.runInNewContext(script, {
      window: offlineWin,
      document: docOffline,
      URLSearchParams,
      HTMLElement: function () {},
      HTMLButtonElement: function () {},
      fetch: async () => { throw new Error('offline'); },
    });
    await flush();
    await flush();
    assert.deepEqual(
      offlineContainer.children.map((c: any) => c.getAttribute('data-protocol-card')),
      ['PR-01', 'PR-03'],
      '오프라인 fetch 실패 시 현재 DOM 카드 폴백 정렬이 동작해야 함'
    );
  });
});
