import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { PostingReviewService } from '../src/services/posting-review.service.ts';
import { PlainKoreanEditorService } from '../src/services/plain-korean-editor.service.ts';
import { CrossLinkerService, ContentEnrichmentService } from '../src/services/content-enrichment.service.ts';
import { SearchService } from '../src/services/search.service.ts';
import { getCrosslinkRuntimeScript } from '../src/state/crosslink.state.ts';
import type { Protocol } from '../src/types/protocol.types.ts';

const PROTOCOLS_DIR = path.resolve(process.cwd(), 'content', 'protocols');
const LOCALES_DIR = path.join(PROTOCOLS_DIR, 'locales');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

test('Suite 16: PostingReviewService, CrossLinkerService & ContentEnrichmentService', async (t) => {
  const masterFiles = fs
    .readdirSync(PROTOCOLS_DIR)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .sort();

  const allMasterProtocols: Protocol[] = masterFiles.map(
    (f) => JSON.parse(fs.readFileSync(path.join(PROTOCOLS_DIR, f), 'utf-8')) as Protocol
  );

  await t.test('16-1: 전 발행 프로토콜(PR-01 ~ PR-12)이 4대 포스팅 품질 심사(Safety, Reproducibility, SEO, Localization)를 100% 통과해야 한다', () => {
    assert.ok(masterFiles.length >= 9, '최소 9개 이상의 활성 마스터 프로토콜이 존재해야 함');

    for (const file of masterFiles) {
      const slugBase = file.replace(/\.json$/, '');
      const masterProtocol = JSON.parse(fs.readFileSync(path.join(PROTOCOLS_DIR, file), 'utf-8')) as Protocol;

      const localizedVariants: Record<string, Protocol> = {};
      for (const lang of ['en', 'ja', 'es', 'de', 'pt', 'zh-TW']) {
        const locPath = path.join(LOCALES_DIR, `${slugBase}.${lang}.json`);
        if (fs.existsSync(locPath)) {
          localizedVariants[lang] = JSON.parse(fs.readFileSync(locPath, 'utf-8')) as Protocol;
        }
      }

      const report = PostingReviewService.auditPostingFull(masterProtocol, localizedVariants);

      assert.equal(
        report.passed,
        true,
        `[${masterProtocol.protocolId}] 4대 포스팅 리뷰 통과 실패 (점수: ${report.totalScore}): ${report.summaryFeedback.join(' / ')}`
      );
      assert.ok(report.totalScore >= 85, `[${masterProtocol.protocolId}] 종합 점수 85점 이상이어야 함 (실제: ${report.totalScore})`);
    }
  });

  await t.test('16-2: 현대 정밀 계측기(전자저울, 디지털 온도계, 타이머) 의존 문구가 포함되면 FIELD_REPRODUCIBILITY 감점이 작동해야 한다', () => {
    const sample = allMasterProtocols[0]!;

    const contaminated: Protocol = {
      ...sample,
      steps: sample.steps.map((s, idx) =>
        idx === 0
          ? { ...s, description: `${s.description} 전자저울로 50g을 정확히 계량하고 타이머를 맞추어 10분간 가열합니다.` }
          : s
      ),
    };

    const res = PostingReviewService.auditFieldReproducibility(contaminated);
    assert.equal(res.passed, false, '현대 정밀 계측기 사용 시 무도구 재현성 심사를 통과하면 안 됨');
    assert.ok(res.warnings.length >= 2, '금지 계측기 경고가 최소 2건 이상 기록되어야 함');
  });

  await t.test('16-3: 번역본에 미번역 한글이 남아있을 경우 GLOBAL_ECO_LOCALIZATION 경고가 즉시 포착되어야 한다', () => {
    const sample = allMasterProtocols[0]!;

    const brokenEn: Protocol = {
      ...sample,
      title: 'How to Purify Water with 숯과 모래',
    };

    const res = PostingReviewService.auditGlobalEcoLocalization(sample, {
      en: brokenEn,
      ja: brokenEn,
      es: brokenEn,
      de: brokenEn,
      pt: brokenEn,
      'zh-TW': brokenEn,
    });

    assert.equal(res.passed, false, '미번역 한글 포함 시 다국어 현지화 심사를 통과하면 안 됨');
    assert.ok(res.warnings.some((w) => w.includes('미번역 한글')), '미번역 한글 경고 메시지가 포함되어야 함');
  });

  await t.test('16-4: CrossLinkerService가 프로토콜 간 체인 링킹(PR-10 ➔ PR-04/PR-09, PR-04 ➔ PR-05/PR-10)을 정확히 검증하고 깨진 링크가 0건이어야 한다', () => {
    // 비-webp 확장자(.png) 및 경로 이탈(../evil.webp) imageFileName 차단 검증
    const unsafeProto: Protocol = JSON.parse(JSON.stringify(allMasterProtocols[0]));
    if (unsafeProto.outcome) {
      unsafeProto.outcome.imageFileName = 'legacy-asset.png';
      delete unsafeProto.outcome.svgFileName;
    }
    if (unsafeProto.steps?.[0]) {
      unsafeProto.steps[0].imageFileName = '../evil.webp';
      delete unsafeProto.steps[0].svgFileName;
    }
    const [unsafeDoc] = SearchService.buildSlimIndex([unsafeProto], 'ko');
    assert.ok(
      unsafeDoc.thumbnailUrl && unsafeDoc.thumbnailUrl.startsWith('/svgs/'),
      `비-WebP 또는 unsafe 파일명은 차단되고 SVG 폴백이어야 함 (실제: ${unsafeDoc.thumbnailUrl})`
    );

    for (const proto of allMasterProtocols) {
      const audit = CrossLinkerService.auditCrossLinks(proto, allMasterProtocols);
      assert.equal(
        audit.passed,
        true,
        `[${proto.protocolId}] 인라인 하이퍼링크 무결성 위반: ${audit.validationIssues.map(i => i.message).join(', ')}`
      );
    }

    const pr10 = allMasterProtocols.find(p => p.protocolId === 'PR-10')!;
    const pr10Audit = CrossLinkerService.auditCrossLinks(pr10, allMasterProtocols);
    assert.ok(
      pr10Audit.existingLinks.some(l => l.url === '/protocol-04' || l.url === '/protocol-04.html'),
      'PR-10(소나무 송진)은 돌칼/돌도끼 제작(PR-04)으로의 인라인 하이퍼링크를 포함해야 함'
    );
    assert.ok(
      pr10Audit.existingLinks.some(l => l.url === '/protocol-09' || l.url === '/protocol-09.html'),
      'PR-10(소나무 송진)은 참나무 숯가마(PR-09)로의 인라인 하이퍼링크를 포함해야 함'
    );

    const pr04 = allMasterProtocols.find(p => p.protocolId === 'PR-04')!;
    const pr04Audit = CrossLinkerService.auditCrossLinks(pr04, allMasterProtocols);
    assert.ok(
      pr04Audit.existingLinks.some(l => l.url === '/protocol-05' || l.url === '/protocol-05.html'),
      'PR-04(돌도끼)는 야생 밧줄 제작(PR-05)으로의 인라인 하이퍼링크를 포함해야 함'
    );
    assert.ok(
      pr04Audit.existingLinks.some(l => l.url === '/protocol-10' || l.url === '/protocol-10.html'),
      'PR-04(돌도끼)는 소나무 송진 접착제(PR-10)로의 인라인 하이퍼링크를 포함해야 함'
    );
  });

  await t.test('16-5: ContentEnrichmentService가 의미성·쉬운 설명·벡터 밀도·실사 도감(fieldSpecs) 검수를 통과해야 한다', () => {
    // 비-webp 확장자(.png) 및 경로 이탈(../evil.webp) imageFileName 차단 검증
    const unsafeProto: Protocol = JSON.parse(JSON.stringify(allMasterProtocols[0]));
    if (unsafeProto.outcome) {
      unsafeProto.outcome.imageFileName = 'legacy-asset.png';
      delete unsafeProto.outcome.svgFileName;
    }
    if (unsafeProto.steps?.[0]) {
      unsafeProto.steps[0].imageFileName = '../evil.webp';
      delete unsafeProto.steps[0].svgFileName;
    }
    const [unsafeDoc] = SearchService.buildSlimIndex([unsafeProto], 'ko');
    assert.ok(
      unsafeDoc.thumbnailUrl && unsafeDoc.thumbnailUrl.startsWith('/svgs/'),
      `비-WebP 또는 unsafe 파일명은 차단되고 SVG 폴백이어야 함 (실제: ${unsafeDoc.thumbnailUrl})`
    );

    for (const proto of allMasterProtocols) {
      const report = ContentEnrichmentService.auditProtocolEnrichment(proto, allMasterProtocols);
      assert.equal(
        report.passed,
        true,
        `[${proto.protocolId}] 콘텐츠 깊이/벡터 밀도 검수 미통과: ${report.meaningfulness.claritySuggestions.join(' / ')}`
      );
      assert.ok(report.overallScore >= 85, `[${proto.protocolId}] 종합 보강 점수 85점 이상이어야 함`);
    }
  });

  await t.test('16-6: 빌드된 HTML(protocol-10.html, protocol-04.html, protocol-18.html FAQ)에 인라인 하이퍼텍스트 앵커(data-proto="crosslink")가 정상 렌더링되어야 한다', () => {
    const html10 = fs.readFileSync(path.join(PUBLIC_DIR, 'protocol-10.html'), 'utf-8');
    assert.ok(
      html10.includes('data-proto="crosslink"') && (html10.includes('href="/protocol-04"') || html10.includes('href="/protocol-04.html"')),
      'protocol-10.html 본문에 /protocol-04 인라인 하이퍼링크 앵커가 렌더링되어야 함'
    );

    const html04 = fs.readFileSync(path.join(PUBLIC_DIR, 'protocol-04.html'), 'utf-8');
    assert.ok(
      html04.includes('data-proto="crosslink"') && (html04.includes('href="/protocol-05"') || html04.includes('href="/protocol-05.html"')),
      'protocol-04.html 본문에 /protocol-05 인라인 하이퍼링크 앵커가 렌더링되어야 함'
    );

    const html18 = fs.readFileSync(path.join(PUBLIC_DIR, 'protocol-18.html'), 'utf-8');
    assert.ok(
      html18.includes('data-proto="crosslink"') && (html18.includes('href="/protocol-17"') || html18.includes('href="/protocol-17.html"')),
      'protocol-18.html FAQ 영역에 /protocol-17 인라인 하이퍼링크 앵커가 렌더링되어야 함'
    );
    assert.ok(
      html18.includes('data-proto="crosslink"') && (html18.includes('href="/protocol-05"') || html18.includes('href="/protocol-05.html"')),
      'protocol-18.html FAQ 영역에 /protocol-05 인라인 하이퍼링크 앵커가 렌더링되어야 함'
    );
    // FAQ 섹션 내에 파싱되지 않은 원시 마크다운 링크 문법(](/)이 잔존하지 않아야 함
    const faqSectionMatch = html18.match(/<section id="faq-section"[\s\S]*?<\/section>/);
    assert.ok(faqSectionMatch, 'protocol-18.html에 #faq-section이 존재해야 함');
    assert.ok(
      !faqSectionMatch[0].includes('](/protocol-'),
      'FAQ 섹션 내에 원시 마크다운 링크 문법(](/protocol-)이 잔존하지 않고 <a> 태그로 치환되어야 함'
    );
  });

  await t.test('16-7: 전 프로토콜(38종)에 모듈형 호버 프리뷰 팝오버(#tactical-crosslink-popover) 및 방안 A+ WebP 썸네일 인덱스가 자동 이식되어야 한다', () => {
    const slimDocs = SearchService.buildSlimIndex(allMasterProtocols, 'ko');
    for (const doc of slimDocs) {
      assert.ok(
        doc.thumbnailUrl && doc.thumbnailUrl.startsWith('/images/pr') && doc.thumbnailUrl.endsWith('.webp'),
        `[${doc.id}] 호버 프리뷰 thumbnailUrl은 신형 방안 A+ WebP 도면(/images/pr*.webp)을 우선해야 함 (실제: ${doc.thumbnailUrl})`
      );
      assert.ok(doc.timeRequired && doc.timeRequired.length > 0, `[${doc.id}] timeRequired가 포함되어야 함`);
      const assetDiskPath = path.join(PUBLIC_DIR, doc.thumbnailUrl.replace(/^\//, ''));
      assert.equal(fs.existsSync(assetDiskPath), true, `[${doc.id}] 정적 썸네일 도면(${assetDiskPath})이 public/에 존재해야 함`);
    }

    // WebP imageFileName이 누락된 경우 레거시 SVG 도면으로 안전하게 폴백되는지 단위 검증
    const legacyFallbackProto: Protocol = JSON.parse(JSON.stringify(allMasterProtocols[0]));
    if (legacyFallbackProto.outcome) delete legacyFallbackProto.outcome.imageFileName;
    if (legacyFallbackProto.steps?.[0]) delete legacyFallbackProto.steps[0].imageFileName;
    const [fallbackDoc] = SearchService.buildSlimIndex([legacyFallbackProto], 'ko');
    assert.ok(
      fallbackDoc.thumbnailUrl && fallbackDoc.thumbnailUrl.startsWith('/svgs/'),
      `imageFileName 미존재 시 레거시 /svgs/ 폴백이 동작해야 함 (실제: ${fallbackDoc.thumbnailUrl})`
    );

    // 비-webp 확장자(.png) 및 경로 이탈(../evil.webp) imageFileName 차단 검증
    const unsafeProto: Protocol = JSON.parse(JSON.stringify(allMasterProtocols[0]));
    if (unsafeProto.outcome) {
      unsafeProto.outcome.imageFileName = 'legacy-asset.png';
      delete unsafeProto.outcome.svgFileName;
    }
    if (unsafeProto.steps?.[0]) {
      unsafeProto.steps[0].imageFileName = '../evil.webp';
      delete unsafeProto.steps[0].svgFileName;
    }
    const [unsafeDoc] = SearchService.buildSlimIndex([unsafeProto], 'ko');
    assert.ok(
      unsafeDoc.thumbnailUrl && unsafeDoc.thumbnailUrl.startsWith('/svgs/'),
      `비-WebP 또는 unsafe 파일명은 차단되고 SVG 폴백이어야 함 (실제: ${unsafeDoc.thumbnailUrl})`
    );

    const protocolRuntimeJs = fs.readFileSync(path.join(PUBLIC_DIR, 'assets/protocol-runtime.js'), 'utf-8');
    assert.ok(
      protocolRuntimeJs.includes('showPopoverForAnchor') && protocolRuntimeJs.includes('extractProtocolNum'),
      '외장 런타임(/assets/protocol-runtime.js)에 크로스링크 호버 프리뷰 스크립트가 탑재되어야 함'
    );
    assert.doesNotThrow(
      () => new vm.Script(protocolRuntimeJs, { filename: 'public/assets/protocol-runtime.js' }),
      'public/assets/protocol-runtime.js에 JS 문법 오류가 없어야 함'
    );

    for (const proto of allMasterProtocols) {
      const num = proto.protocolId.replace(/\D/g, '').padStart(2, '0');
      const htmlPath = path.join(PUBLIC_DIR, `protocol-${num}.html`);
      const html = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(
        html.includes('id="tactical-crosslink-popover"'),
        `protocol-${num}.html에 #tactical-crosslink-popover 싱글톤 DOM이 자동 주입되어야 함`
      );
      assert.ok(
        html.includes('/assets/protocol-runtime.js'),
        `protocol-${num}.html에 외장 런타임 번들이 연결되어야 함`
      );

      // 모든 인라인 <script> 블록의 JS 문법 무결성 검증 (정규식 이스케이프 누락 등 SyntaxError 원천 차단)
      const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
      let m: RegExpExecArray | null;
      let sIdx = 0;
      while ((m = scriptRe.exec(html)) !== null) {
        sIdx++;
        const attrs = m[1] || '';
        const code = m[2] || '';
        if (attrs.includes('application/ld+json') || !code.trim()) continue;
        assert.doesNotThrow(
          () => new vm.Script(code, { filename: `protocol-${num}.html#script${sIdx}` }),
          `protocol-${num}.html#script${sIdx} 인라인 스크립트에 JS 문법 오류(SyntaxError)가 없어야 함`
        );
      }
    }

    const swCode = fs.readFileSync(path.join(PUBLIC_DIR, 'sw.js'), 'utf-8');
    assert.equal(
      swCode.includes('/images/pr02-outcome-diagram.webp') || swCode.includes('/images/pr12-outcome-diagram.webp'),
      false,
      '호버 프리뷰 WebP는 모바일 초기 프리캐시(sw.js PRECACHE_URLS)에서 제외되고 런타임 Cache-First로 캐시되어야 함'
    );

    // crosslink.state.ts VM 실실행 검증: 1회 SVG 폴백 + 실패 WebP Set 캐시 단락 + 2차 폴백 실패 시 hidden
    const listeners: Record<string, (ev: any) => void> = {};
    const thumbClasses = new Set<string>(['hidden']);
    const thumbAttrs: Record<string, string> = {};
    let assignHistory: string[] = [];
    const mockThumb = {
      onerror: null as null | (() => void),
      classList: {
        add: (...cs: string[]) => cs.forEach((c) => thumbClasses.add(c)),
        remove: (...cs: string[]) => cs.forEach((c) => thumbClasses.delete(c)),
        contains: (c: string) => thumbClasses.has(c),
      },
      getAttribute: (k: string) => (k in thumbAttrs ? thumbAttrs[k] : null),
      setAttribute: (k: string, v: string) => {
        thumbAttrs[k] = v;
        if (k === 'src') assignHistory.push(v);
      },
      removeAttribute: (k: string) => { delete thumbAttrs[k]; },
    };
    const popClasses = new Set<string>(['hidden', 'opacity-0', 'pointer-events-none']);
    const mockPopover = {
      style: {} as Record<string, string>,
      offsetWidth: 320,
      offsetHeight: 240,
      classList: {
        add: (...cs: string[]) => cs.forEach((c) => popClasses.add(c)),
        remove: (...cs: string[]) => cs.forEach((c) => popClasses.delete(c)),
      },
      setAttribute: () => {},
    };
    const elements: Record<string, any> = {
      'tactical-crosslink-popover': mockPopover,
      'popover-card-link': { setAttribute: () => {} },
      'popover-category': { textContent: '' },
      'popover-time': { textContent: '' },
      'popover-rate': { textContent: '', style: {} as Record<string, string> },
      'popover-hud-code': { textContent: '' },
      'popover-thumb': mockThumb,
      'popover-title': { textContent: '' },
      'popover-summary': { textContent: '' },
      'popover-materials': { textContent: '' },
      'popover-cta': { textContent: '' },
    };
    const fakeAnchor = {
      getAttribute: (k: string) => (k === 'href' ? '/protocol-01' : null),
      getBoundingClientRect: () => ({ left: 100, top: 200, width: 80, bottom: 220 }),
      closest: (sel: string) => (sel === 'a[data-proto="crosslink"]' ? fakeAnchor : null),
    };
    const fakeSearchDocs = {
      ko: [{
        id: 'PR-01',
        url: '/protocol-01',
        category: 'FOOD',
        categoryName: '[식수·식량]',
        title: '정수기',
        summary: '요약',
        thumbnailUrl: '/images/pr01-outcome-diagram.webp',
      }, {
        id: 'PR-02',
        url: '/protocol-02',
        category: 'SHELTER',
        categoryName: '[불·은신처]',
        title: '불 피우기',
        summary: '요약',
        thumbnailUrl: '/images/../bad.webp',
      }],
    };
    const vmCtx: Record<string, any> = {
      window: {
        innerWidth: 1280,
        innerHeight: 800,
        __SEARCH_DOCS__: fakeSearchDocs,
        matchMedia: () => ({ matches: false }),
        addEventListener: () => {},
      },
      document: {
        documentElement: { lang: 'ko', getAttribute: () => 'ko' },
        getElementById: (id: string) => elements[id] || null,
        addEventListener: (name: string, fn: (ev: any) => void) => { listeners[name] = fn; },
      },
      setTimeout,
      clearTimeout,
    };
    vm.runInNewContext(getCrosslinkRuntimeScript(), vmCtx);
    // 1) WebP 호버 -> onerror 발생 -> SVG 1회 폴백 -> 재호버 시 깨진 WebP 재요청 안 함
    listeners.mouseover({ target: fakeAnchor });
    assert.strictEqual(assignHistory[0], '/images/pr01-outcome-diagram.webp');
    assert.strictEqual(elements['popover-hud-code'].textContent, 'PR-01');
    mockThumb.onerror?.call(mockThumb);
    assert.strictEqual(assignHistory[1], '/svgs/pr01-outcome.svg');
    // 다른 앵커(PR-02 unsafe path -> SVG 바로 폴백) 후 다시 PR-01 호버
    const fakeAnchor2: any = {
      ...fakeAnchor,
      getAttribute: (k: string) => (k === 'href' ? '/protocol-02' : null),
      closest: (sel: string) => (sel === 'a[data-proto="crosslink"]' ? fakeAnchor2 : null),
    };
    listeners.mouseover({ target: fakeAnchor2 });
    assert.strictEqual(assignHistory[2], '/svgs/pr02-outcome.svg');
    listeners.mouseover({ target: fakeAnchor });
    assert.strictEqual(assignHistory[assignHistory.length - 1], '/svgs/pr01-outcome.svg', '실패 기록이 있는 WebP는 재호버 시 즉시 SVG로 단락되어야 함');
    // SVG 폴백까지 실패하면 hidden 처리
    mockThumb.onerror?.call(mockThumb);
    assert.strictEqual(thumbClasses.has('hidden'), true, 'SVG 폴백까지 실패 시 이미지가 hidden 처리되어야 함');

    const searchIndexJs = fs.readFileSync(path.join(PUBLIC_DIR, 'assets', 'search-index.js'), 'utf-8');
    assert.ok(
      searchIndexJs.includes('"/images/pr01-outcome-diagram.webp"') && !searchIndexJs.includes('"/svgs/pr01-outcome.svg"'),
      'search-index.js의 thumbnailUrl이 레거시 SVG 대신 방안 A+ WebP 도면을 가리켜야 함'
    );
  });

  await t.test('16-8: 법무 및 Google 정책 검수(LEGAL_GOOGLE_POLICY)가 위험·유해 금지어 및 폐자재 유독가스 경고 누락을 즉시 탐지해야 한다', () => {
    const pr12 = allMasterProtocols.find((p) => p.protocolId === 'PR-12')!;
    const cleanAudit = PostingReviewService.auditLegalGooglePolicy(pr12);
    assert.strictEqual(cleanAudit.passed, true, 'PR-12는 법무 및 Google 정책 심사를 통과해야 함');

    const badProtocol: Protocol = {
      ...pr12,
      summary: '사제 폭탄 제조 및 무단 침입 기술 안내',
    };
    const badAudit = PostingReviewService.auditLegalGooglePolicy(badProtocol);
    assert.strictEqual(badAudit.passed, false, '위험·불법 무기/폭발물 금지어가 포함되면 즉시 불합격 처리되어야 함');
    assert.ok(badAudit.warnings.some((w) => w.includes('정책 위반 금지어 감지')));
  });

  await t.test('16-9: Firebase 텔레메트리 어뷰징 방어, AdBlock 장애 격리, PWA 외부 호스트 화이트리스트 및 index.html 인라인 스크립트 무결성이 보장되어야 한다', () => {
    const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf-8');
    const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    let m: RegExpExecArray | null;
    let sIdx = 0;
    while ((m = scriptRe.exec(indexHtml)) !== null) {
      sIdx++;
      const attrs = m[1] || '';
      const code = m[2] || '';
      if (attrs.includes('application/ld+json') || !code.trim()) continue;
      assert.doesNotThrow(
        () => new vm.Script(code, { filename: `index.html#script${sIdx}` }),
        `index.html#script${sIdx} 인라인 스크립트에 JS 문법 오류(SyntaxError)가 없어야 함`
      );
    }

    const protocolRuntimeJs = fs.readFileSync(path.join(PUBLIC_DIR, 'assets/protocol-runtime.js'), 'utf-8');
    assert.ok(protocolRuntimeJs.includes('VALID_PID_RE = /^PR-[0-9]{2,4}$/'), '프로토콜 ID 정규식 화이트리스트 검증이 포함되어야 함');
    assert.ok(protocolRuntimeJs.includes('CLICK_COOLDOWN_MS') && protocolRuntimeJs.includes('MAX_TOGGLES_PER_SESSION'), '좋아요 매크로 클릭 쿨다운 및 세션당 토글 제한이 포함되어야 함');
    assert.ok(protocolRuntimeJs.includes('onlyOnce: true'), 'Realtime Database 스냅샷 조회에 onlyOnce: true가 적용되어야 함');

    const html01 = fs.readFileSync(path.join(PUBLIC_DIR, 'protocol-01.html'), 'utf-8');
    assert.ok(html01.includes('<aside id="article-action-bar" class="no-print'), '인플로우 하단 액션 바에 인쇄 시 숨김(.no-print) 클래스가 포함되어야 함');
    assert.equal(html01.includes('<aside class="no-print fixed bottom-0'), false, '도면을 가리는 fixed bottom-0 고정 바가 제거되어야 함');

    const swCode = fs.readFileSync(path.join(PUBLIC_DIR, 'sw.js'), 'utf-8');
    assert.ok(
      swCode.includes('ALLOWED_EXTERNAL_HOSTS') && swCode.includes('if (!ALLOWED_EXTERNAL_HOSTS.includes(url.hostname)) return;'),
      'Service Worker(sw.js)가 허용된 외부 정적 자산(Tailwind/Google Fonts) 외의 외부 API/Firebase 요청을 가로채지 않아야 함'
    );
  });

  await t.test('16-10: PostingReviewService.auditSiteWideUiLocalization이 7개국어 UI_STRINGS 및 HTML 바인딩 무결성을 보증해야 한다', () => {
    const report = PostingReviewService.auditSiteWideUiLocalization(PUBLIC_DIR);
    assert.strictEqual(report.passed, true, `사이트 전역 UI 다국어 검수 실패: ${report.warnings.join(' / ')}`);
    assert.strictEqual(report.score, 100, `UI 다국어 검수 만점이어야 함 (실제: ${report.score})`);
    assert.strictEqual(report.warnings.length, 0, 'UI 다국어 경고가 0건이어야 함');
    assert.ok(report.checks.some((c) => c.includes('UI_STRINGS 키 1:1 완전 동기화 확인')));
    assert.ok(report.checks.some((c) => c.includes('미번역 한글 0건 확인')));
  });

  await t.test('16-11: 5대 UI 카테고리(FOOD, SHELTER, TOOLS, MATERIALS, MEDICINE) 외의 비표준 카테고리 지정 시 SEO_SEARCH_INTENT에서 탈락해야 한다', () => {
    const sample = allMasterProtocols[0]!;
    const orphanCategoryProtocol: Protocol = {
      ...sample,
      category: 'WATER' as any,
    };

    const res = PostingReviewService.auditSeoSearchIntent(orphanCategoryProtocol);
    assert.strictEqual(res.passed, false, '비표준 카테고리는 검수를 통과해서는 안 됨');
    assert.ok(
      res.warnings.some((w) => w.includes('5대 UI 카테고리 필터 탭')),
      '5대 UI 카테고리 필터 탭 누락 경고가 발생해야 함'
    );
  });

  await t.test('16-12: 주의/치명적 실수(fatalMistake) 섹션 및 모든 본문 DOM에 마크다운 링크가 a 태그로 100% 변환되어야 한다 (미변환 잔존 0건)', () => {
    const htmlFiles = fs.readdirSync(PUBLIC_DIR).filter(f => f.startsWith('protocol-') && f.endsWith('.html'));
    assert.ok(htmlFiles.length >= 21, '21개 이상의 프로토콜 HTML이 존재해야 함');

    const unparsedRegex = /\[([^\]]+)\]\((?:\/protocol-\d{2}(?:\.html)?|https?:\/\/[^)]+)\)/g;

    for (const file of htmlFiles) {
      const content = fs.readFileSync(path.join(PUBLIC_DIR, file), 'utf-8');
      const bodyWithoutScripts = content.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      const unparsedMatches = [...bodyWithoutScripts.matchAll(unparsedRegex)];

      assert.equal(
        unparsedMatches.length,
        0,
        `[${file}] 본문 DOM 내에 마크다운 링크 문법이 평문으로 노출됨: ${unparsedMatches.map(m => m[0]).join(', ')}`
      );
    }
  });

  await t.test('16-14: 전 53편 마스터 프로토콜이 AI 조어·가짜 영문 학명·HUD 스탬프 0건 및 링크 0~2개 에디토리얼 기준을 충족해야 한다', () => {
    for (const proto of allMasterProtocols) {
      const plain = PlainKoreanEditorService.auditProtocol(proto);
      assert.equal(plain.passed, true, `[${proto.protocolId}] 쉬운 한국어 감수 실패: ${plain.issues.map((i) => i.word).join(', ')}`);
      const xlinks = CrossLinkerService.auditCrossLinks(proto, allMasterProtocols);
      assert.ok(xlinks.existingLinksCount <= 2, `[${proto.protocolId}] 내부 링크는 2개 이하여야 함 (실제: ${xlinks.existingLinksCount})`);
    }
  });

  await t.test('16-13: SEO_SEARCH_INTENT가 35자를 초과하는 장황한 제목과 괄호 부제 표기를 즉시 반려해야 한다', () => {
    const sample = allMasterProtocols[0]!;

    const verboseProto: Protocol = {
      ...sample,
      title: '재난 시 빈 음료 캔과 은박지·나무 막대를 여러 개 엮어서 36자 넘는 아주 긴 제목 테스트하기',
    };
    const verboseRes = PostingReviewService.auditSeoSearchIntent(verboseProto);
    assert.strictEqual(verboseRes.passed, false, '35자 초과 제목은 통과해서는 안 됨');
    assert.ok(
      verboseRes.warnings.some((w) => w.includes('권장 10~35자')),
      '10~35자 초과 경고가 발생해야 함'
    );

    const parenProto: Protocol = {
      ...sample,
      title: '흙탕물 정수기 만드는 법 (야전 정수)',
    };
    const parenRes = PostingReviewService.auditSeoSearchIntent(parenProto);
    assert.strictEqual(parenRes.passed, false, '괄호 부제 포함 제목은 통과해서는 안 됨');
    assert.ok(
      parenRes.warnings.some((w) => w.includes('괄호 부제 표기를 제거')),
      '괄호 부제 제거 경고가 발생해야 함'
    );
  });
});



