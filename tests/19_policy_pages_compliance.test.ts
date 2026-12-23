import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { ADSENSE_CONFIG, SITE_META } from '../src/site.config.ts';
import { getThemeRuntimeScript } from '../src/state/theme.state.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

describe('📜 [Suite 19: 운영 안내 및 법적 규정 4대 페이지 전수 감사]', () => {
  const policyPages = [
    { file: 'about.html', path: '/about', expectedKey: '사이트 소개' },
    { file: 'privacy.html', path: '/privacy', expectedKey: 'Google AdSense' },
    { file: 'terms.html', path: '/terms', expectedKey: '면책' },
    { file: 'contact.html', path: '/contact', expectedKey: 'zozero94@gmail.com' },
  ];

  it('19-1: 4대 정책 페이지(about, privacy, terms, contact)가 public/에 정적 컴파일되어 존재해야 한다', () => {
    for (const p of policyPages) {
      const filePath = path.join(publicDir, p.file);
      assert.ok(fs.existsSync(filePath), `${p.file} 파일이 public/에 생성되어 있어야 함`);
      const stat = fs.statSync(filePath);
      assert.ok(stat.size > 20000, `${p.file} 크기가 충분히 커야 함 (현재: ${stat.size} bytes)`);
    }
  });

  it('19-2: 모든 정책 페이지 및 404 페이지는 AdSense 스크립트를 배제하고 SEO 메타, 글로벌 네비게이션 및 검색 모달을 탑재해야 한다', () => {
    for (const p of policyPages) {
      const html = fs.readFileSync(path.join(publicDir, p.file), 'utf-8');
      assert.ok(html.includes(p.expectedKey), `${p.file}에 핵심 키워드('${p.expectedKey}')가 포함되어야 함`);

      // AdSense 비콘텐츠 페이지 정책 준수: 광고 스크립트 완전 배제
      assert.strictEqual(
        html.includes(ADSENSE_CONFIG.clientId),
        false,
        `${p.file}에 AdSense 클라이언트 ID가 삽입되어서는 안 됨`
      );
      assert.strictEqual(
        html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'),
        false,
        `${p.file}에 Google AdSense 헤드 스크립트가 로드되어서는 안 됨`
      );

      assert.ok(html.includes(`<link rel="canonical" href="${SITE_META.siteUrl}${p.path}">`), `${p.file} canonical 태그 검증`);
      assert.ok(html.includes('hreflang="ko"'), `${p.file} hreflang="ko" 포함 필수`);
      assert.ok(html.includes('hreflang="x-default"'), `${p.file} hreflang="x-default" 포함 필수`);
      assert.ok(html.includes('data-lang-switcher="true"'), `${p.file} 언어 전환기 포함 필수`);
      assert.ok(html.includes('rel="manifest" href="/manifest.webmanifest"'), `${p.file} manifest 링크 검증`);
      assert.ok(html.includes('id="search-modal"'), `${p.file} 인메모리 검색 모달 탑재 검증`);
      assert.ok(html.includes('href="/category/food"'), `${p.file} 글로벌 네비게이션 정적 카테고리 링크 검증`);
      assert.ok(html.includes('<footer class="no-print border-t border-[#262b33]'), `${p.file} 통합 글로벌 푸터 탑재 검증`);
    }

    const notFoundHtml = fs.readFileSync(path.join(publicDir, '404.html'), 'utf-8');
    assert.ok(notFoundHtml.includes('<meta name="robots" content="noindex, follow">'), '404.html noindex 필수');
    assert.strictEqual(notFoundHtml.includes('adsbygoogle.js'), false, '404.html AdSense 미삽입 필수');

    // 전 59개 루트 HTML 금지 패턴 전수 감사 (정책 4 + 인덱스 1 + 404 1 + 프로토콜 53편)
    const bannedPatterns = [
      'SYSTEM STATUS:',
      'DOC-089',
      'VER 2.4.0',
      'MOCK_DISPATCH',
      'HF-BEACON',
      'POST-COLLAPSE DOCTRINE',
      'PARSER_READY',
      'AIR-GAPPED VAULT',
      'SCHEMA.ORG FAQPAGE',
      'MIL-SPEC-BIO',
      'LEAD-EXPEDITION',
      'LEAD-PHYSICS',
      '응급 수술 매뉴얼',
      'CC0 1.0',
      'contact@survival-protocol.com',
      '분기별(연 4회)',
      '72시간 이내',
      '편집부는',
    ];
    const masterCount = fs.readdirSync(path.resolve(__dirname, '../content/protocols')).filter((f) => f.endsWith('.json')).length;
    const allHtmlFiles = fs.readdirSync(publicDir).filter((f) => f.endsWith('.html'));
    assert.equal(allHtmlFiles.length, masterCount + 6, `전체 루트 HTML ${masterCount + 6}개 대상 전수 감사`);
    for (const fileName of allHtmlFiles) {
      const content = fs.readFileSync(path.join(publicDir, fileName), 'utf-8');
      for (const pat of bannedPatterns) {
        assert.equal(content.includes(pat), false, `${fileName}에 개발/내부/허구 문구('${pat}')가 남아있으면 안 됨`);
      }
    }
  });

  it('19-3: about.html은 사이트 소개, 공식 안전 안내(국민재난안전포털·WHO), 비제휴 안내, 이메일 및 오프라인 지원 안내를 포함해야 한다', () => {
    const html = fs.readFileSync(path.join(publicDir, 'about.html'), 'utf-8');
    assert.ok(html.includes('사이트 소개'), '사이트 소개 헤딩 포함');
    assert.ok(html.includes('국민재난안전포털'), '행정안전부 국민재난안전포털 안내 포함');
    assert.ok(html.includes('WHO'), '세계보건기구(WHO) 안내 포함');
    assert.ok(html.includes('공식 제휴'), '공식 기관 비제휴 안내 포함');
    assert.ok(html.includes('zozero94@gmail.com'), '운영자 이메일 포함');
    assert.ok(html.includes('text-headline-xl'), '정책 페이지 타이포그래피 text-headline-xl 적용 확인');
    assert.equal(html.includes('매듭'), false, 'about.html에 영구 제외 주제인 매듭 문구가 남아있으면 안 됨');
    assert.equal(html.includes('CC0'), false, 'about.html에 CC0 문구가 남아있으면 안 됨');
    assert.equal(html.includes('FM 21-76'), false, 'about.html에 FM 21-76 과장 문구가 남아있으면 안 됨');
    assert.equal(html.includes('E-E-A-T'), false, 'about.html에 E-E-A-T 내부 용어가 노출되면 안 됨');
  });

  it('19-4: privacy.html은 Google AdSense DART 쿠키, 맞춤형 광고 해제, 국외 이전, 로컬 캐시 키 및 executeHardPurge 실행을 만족해야 한다', async () => {
    const html = fs.readFileSync(path.join(publicDir, 'privacy.html'), 'utf-8');
    assert.ok(html.includes('DART 쿠키'), 'Google DART 쿠키 안내 포함');
    assert.ok(html.includes('https://policies.google.com/technologies/ads'), 'Google 광고 정책 링크 포함');
    assert.ok(html.includes('_gads'), 'AdSense 쿠키 키 명시');
    assert.ok(html.includes('ps_feed_metrics_v1'), '피드 텔레메트리 로컬 캐시 키 고지 포함');
    assert.ok(html.includes('ps_view_*'), '조회수 중복 제한 키 고지 포함');
    assert.ok(html.includes('ps_liked_*'), '좋아요 토글 키 고지 포함');
    assert.ok(html.includes('ps_comment_last_post_ts'), '실제 댓글 쿨다운 키(ps_comment_last_post_ts) 일치 확인');
    assert.ok(html.includes('Google Translate (GTX)'), '1차 댓글 번역 서비스(Google GTX) 고지 포함');
    assert.equal(html.includes('cdn.tailwindcss.com'), false, '자체 호스팅 전환 후 Tailwind CDN 기재가 제거되어야 함');
    assert.ok(html.includes('쿠팡 파트너스'), '한국어 개인정보처리방침에 쿠팡 파트너스 외부 이동·쿠키 고지가 포함되어야 함');
    assert.ok(html.includes('https://adssettings.google.com'), 'Google Ads 설정 옵트아웃 링크 포함');
    assert.ok(html.includes('https://www.aboutads.info/choices'), 'AboutAds 옵트아웃 링크 포함');
    assert.ok(html.includes('개인정보보호법 제28조의8'), '개인정보 국외 이전 안내 포함');
    assert.ok(html.includes('executeHardPurge'), '로컬 스토리지 즉시 삭제 함수 탑재');

    // node:vm 실실행 검증: executeHardPurge 호출 시 localStorage.clear + DOM 반영
    const purgeFnMatch = html.match(/function executeHardPurge\(\)\s*\{[\s\S]*?\n\s{4}\}/);
    assert.ok(purgeFnMatch, 'privacy.html에 executeHardPurge 함수 정의가 존재해야 함');
    let lsCleared = false;
    let ssCleared = false;
    const deletedCaches: string[] = [];
    const statusBox = { classes: new Set(['hidden']), classList: { remove(c: string) { statusBox.classes.delete(c); } } };
    const labelEl = { textContent: '' };
    const iconEl = { textContent: '' };
    const purgeBtn = {
      classes: new Set(['border-rose-600', 'text-rose-400']),
      textContent: '',
      querySelector(sel: string) {
        if (sel === '[data-purge-label]') return labelEl;
        if (sel === '.material-symbols-outlined') return iconEl;
        return null;
      },
      classList: {
        remove(...cs: string[]) { cs.forEach((c) => purgeBtn.classes.delete(c)); },
        add(...cs: string[]) { cs.forEach((c) => purgeBtn.classes.add(c)); },
      },
    };
    const sandbox: Record<string, any> = {
      localStorage: { clear() { lsCleared = true; } },
      sessionStorage: { clear() { ssCleared = true; } },
      caches: { keys: async () => ['survival-test'], delete: async (k: string) => { deletedCaches.push(k); return true; } },
      document: {
        getElementById(id: string) {
          if (id === 'purgeStatus') return statusBox;
          if (id === 'purgeBtn') return purgeBtn;
          return null;
        },
      },
      console,
    };
    sandbox.window = sandbox;
    vm.runInNewContext(`${purgeFnMatch[0]}; executeHardPurge();`, sandbox);
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(lsCleared, true, 'executeHardPurge 실행 시 localStorage.clear() 호출');
    assert.equal(ssCleared, true, 'executeHardPurge 실행 시 sessionStorage.clear() 호출');
    assert.deepEqual(deletedCaches, ['survival-test'], 'executeHardPurge 실행 시 Cache Storage 삭제 완료');
    assert.equal(statusBox.classes.has('hidden'), false, 'executeHardPurge 실행 시 #purgeStatus 노출');
    assert.equal(labelEl.textContent, '로컬 데이터 초기화 완료', 'executeHardPurge 실행 시 버튼 라벨 textContent 갱신');
    assert.equal(iconEl.textContent, 'done_all', 'executeHardPurge 실행 시 아이콘 갱신');
  });

  it('19-5: terms.html은 광고 기반 무료 공개 안내, 전문의·119 대체 불가 면책, 있는 그대로 제공 원칙, 법령 준수 및 문의 이메일을 포함해야 한다', () => {
    const html = fs.readFileSync(path.join(publicDir, 'terms.html'), 'utf-8');
    assert.ok(html.includes('재난 대비 생존 교육 및 야전 안전 면책 조항'), '면책 조항 대제목 포함');
    assert.ok(html.includes('Google AdSense'), '광고 기반 무료 공개 운영 원칙 명시');
    assert.ok(html.includes('대체할 수 없습니다'), '전문의 진료·119 응급의료 대체 불가 명시');
    assert.ok(html.includes('있는 그대로'), '결과 보증 제한 명시');
    assert.ok(html.includes('산림보호법'), '현행법령 준수 의무 명시');
    assert.ok(html.includes('zozero94@gmail.com'), '문의 이메일 포함');
    assert.equal(html.includes('CC0'), false, 'terms.html에 CC0 문구가 남아있으면 안 됨');
    assert.equal(html.includes('AS-IS'), false, 'terms.html에 영문 약어(AS-IS)가 남아있으면 안 됨');
  });

  it('19-6: contact.html은 이메일(mailto), GitHub Issues 및 실제 재난 119/112 안내를 포함해야 한다', () => {
    const html = fs.readFileSync(path.join(publicDir, 'contact.html'), 'utf-8');
    assert.ok(html.includes('zozero94@gmail.com'), '대표 이메일 포함');
    assert.ok(html.includes('mailto:zozero94@gmail.com'), '실동작 mailto 링크 포함');
    assert.ok(html.includes('https://github.com/zozero94/survival-protocol/issues'), '공식 깃허브 이슈 저장소 링크 포함');
    assert.ok(html.includes('119'), '실제 응급 상황 시 119 연락 안내 포함');
    assert.equal(html.includes('contact@survival-protocol.com'), false, '구 이메일 잔존 금지');
    assert.equal(html.includes('72시간'), false, '과장 검토 SLA 문구 잔존 금지');
  });

  it('19-7: 전 7개국어 28개 정책 페이지의 인라인 <script> 무결성, UX/글꼴/og:locale 및 HTML 엔티티 이스케이프를 검증해야 한다', () => {
    const compiledCss = fs.readFileSync(path.join(publicDir, 'assets/tailwind.min.css'), 'utf-8');
    assert.ok(compiledCss.includes('Noto Sans JP'), '자체 호스팅 tailwind.min.css에 일본어 글꼴(Noto Sans JP) 폴백 필수');
    const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    const allSlugs = ['', 'en', 'ja', 'es', 'de', 'pt', 'zh-tw'];
    for (const slug of allSlugs) {
      for (const p of policyPages) {
        const relFile = slug ? path.join(slug, p.file) : p.file;
        const html = fs.readFileSync(path.join(publicDir, relFile), 'utf-8');
        let m: RegExpExecArray | null;
        let sIdx = 0;
        while ((m = scriptRe.exec(html)) !== null) {
          sIdx++;
          const attrs = m[1] || '';
          const code = m[2] || '';
          if (attrs.includes('application/ld+json') || !code.trim()) continue;
          assert.doesNotThrow(
            () => new vm.Script(code, { filename: `${relFile}#script${sIdx}` }),
            `${relFile}#script${sIdx} 인라인 스크립트에 JS 문법 오류가 없어야 함`
          );
        }
        assert.ok(compiledCss.includes('::-webkit-details-marker'), 'tailwind.min.css WebKit 마커 숨김 CSS 필수');
        const policyRuntimeJs = fs.readFileSync(path.join(publicDir, 'assets/policy-runtime.js'), 'utf-8');
        assert.ok(policyRuntimeJs.includes('bindLangSwitcherUx'), '외장 policy-runtime.js에 언어 스위처 UX 스크립트 필수');
        assert.ok(html.includes('/assets/policy-runtime.js'), `${relFile} 외장 policy-runtime.js 링크 필수`);
        assert.ok(html.includes('<meta property="og:locale"'), `${relFile} og:locale 메타 필수`);
        assert.ok(html.includes('/assets/tailwind.min.css'), `${relFile} 자체 호스팅 CSS 링크 필수`);

        const visibleText = html
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/<[^>]+>/g, ' ');
        assert.equal(
          /&(?!(?:amp|lt|gt|quot|#39|#x27|nbsp);)/.test(visibleText),
          false,
          `${relFile} 가시 텍스트에 미이스케이프 & 문자가 남아있으면 안 됨`
        );
        assert.equal(visibleText.includes('&amp;amp;'), false, `${relFile} 이중 이스케이프(&amp;amp;) 금지`);
      }
    }
  });

  it('19-8: sitemap.xml과 sw.js에 4대 정책 페이지가 클린 URL로 등록되고 .html 중복 프리캐시가 없어야 한다', () => {
    const sitemap = fs.readFileSync(path.join(publicDir, 'sitemap.xml'), 'utf-8');
    const sw = fs.readFileSync(path.join(publicDir, 'sw.js'), 'utf-8');

    for (const p of policyPages) {
      assert.ok(sitemap.includes(`${SITE_META.siteUrl}${p.path}`), `sitemap.xml에 ${p.path} 등록 확인`);
      assert.ok(sw.includes(`"${p.path}"`), `sw.js에 클린 URL ${p.path} 캐시 등록 확인`);
      assert.equal(sw.includes(`"/${p.file}"`), false, `sw.js에 cleanUrls 308 유발 .html 경로(/${p.file})가 없어야 함`);
    }
  });

  it('19-9: 7개국어 privacy.html 전수 EEA Consent Mode v2 전환·executeHardPurge 동기화 및 theme.state.ts 가드를 검증해야 한다', () => {
    for (const slug of ['', 'en', 'ja', 'es', 'de', 'pt', 'zh-tw']) {
      const rel = slug ? path.join(slug, 'privacy.html') : 'privacy.html';
      const html = fs.readFileSync(path.join(publicDir, rel), 'utf-8');
      const consentScriptMatch = html.match(/function getEffectiveAnalyticsConsent\(\)[\s\S]*?\n\s{4}syncConsentStatusLabel\(\);/);
      assert.ok(consentScriptMatch, `${rel}에 EEA 동의 전환 스크립트가 존재해야 함`);

      const store: Record<string, string> = {};
      const consentCalls: any[] = [];
      const statusBox = { textContent: '', classList: { remove() {}, add() {} } };
      const stateTag = { textContent: '' };
      const labelEl = { textContent: '' };
      const iconEl = { textContent: '' };
      const consentBtn = { querySelector: (s: string) => (s === '[data-consent-state]' ? stateTag : null) };
      const purgeBtn = {
        classList: { remove() {}, add() {} },
        querySelector: (s: string) => (s === '[data-purge-label]' ? labelEl : s === '.material-symbols-outlined' ? iconEl : null),
      };
      const eeaSandbox: Record<string, any> = {
        localStorage: {
          getItem: (k: string) => (k in store ? store[k] : null),
          setItem: (k: string, v: string) => { store[k] = String(v); },
          clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
        },
        sessionStorage: { clear: () => {} },
        Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: 'Atlantic/Reykjavik' }) }) },
        gtag: (...args: any[]) => consentCalls.push(args),
        document: {
          getElementById: (id: string) => {
            if (id === 'purgeStatus') return statusBox;
            if (id === 'analyticsConsentBtn') return consentBtn;
            if (id === 'purgeBtn') return purgeBtn;
            return null;
          },
        },
        console,
      };
      eeaSandbox.window = eeaSandbox;

      // 1) 초기 EEA 상태 -> refused 라벨 표시
      vm.runInNewContext(consentScriptMatch[0], eeaSandbox);
      const initialDeniedLabel = stateTag.textContent;
      assert.ok(initialDeniedLabel.length > 0, `${rel} 초기 동의 거부 라벨이 표시되어야 함`);

      // 2) 첫 클릭 -> granted 전환 & 라벨 갱신
      vm.runInNewContext('toggleAnalyticsConsent();', eeaSandbox);
      assert.equal(store.ps_analytics_consent, 'granted', `${rel} EEA 미설정 첫 클릭 시 denied->granted 전환`);
      assert.equal(consentCalls[0][2].ad_storage, 'granted');
      assert.notEqual(stateTag.textContent, initialDeniedLabel, `${rel} granted 전환 시 라벨 갱신`);

      // 3) EEA granted 상태에서 executeHardPurge() 실행 -> denied 복귀 + gtag update + 라벨 동기화
      vm.runInNewContext('executeHardPurge();', eeaSandbox);
      assert.equal(store.ps_analytics_consent, undefined, `${rel} granted 상태는 clear로 제거되어 EEA 기본 denied 복귀`);
      const lastGtag = consentCalls[consentCalls.length - 1];
      assert.equal(lastGtag[2].ad_storage, 'denied', `${rel} executeHardPurge 후 EEA gtag consent denied 호출 필수`);
      assert.equal(stateTag.textContent, initialDeniedLabel, `${rel} executeHardPurge 후 동의 상태 라벨 동기화 필수`);

      // 4) 명시적 denied 전환 후 executeHardPurge() 실행 -> denied 보존
      vm.runInNewContext("localStorage.setItem('ps_analytics_consent', 'denied'); executeHardPurge();", eeaSandbox);
      assert.equal(store.ps_analytics_consent, 'denied', `${rel} executeHardPurge 후에도 명시적 denied 보존`);
    }

    // theme.state.ts: showToast 미정의 환경에서 toggleTheme() 실행 시 ReferenceError 금지
    const bodyClasses = new Set<string>(['bg-black', 'text-white']);
    const htmlClasses = new Set<string>(['dark']);
    const themeSandbox: Record<string, any> = {
      document: {
        documentElement: {
          classList: {
            contains: (c: string) => htmlClasses.has(c),
            add: (c: string) => htmlClasses.add(c),
            remove: (c: string) => htmlClasses.delete(c),
          },
          getAttribute: () => 'ko',
        },
        body: {
          classList: {
            add: (...cs: string[]) => cs.forEach((c) => bodyClasses.add(c)),
            remove: (...cs: string[]) => cs.forEach((c) => bodyClasses.delete(c)),
          },
        },
        getElementById: () => null,
      },
    };
    themeSandbox.window = themeSandbox;
    assert.doesNotThrow(() => {
      vm.runInNewContext(`${getThemeRuntimeScript()}; toggleTheme();`, themeSandbox);
    }, 'showToast가 없는 페이지에서도 toggleTheme()가 예외를 던지지 않아야 함');
  });

  it('19-10: 6개 외국어(en, ja, es, de, pt, zh-tw) 정책 페이지 24종이 현지화된 안전 안내·링크·메타 및 0건 한글 누수로 생성되어야 한다', () => {
    const sitemap = fs.readFileSync(path.join(publicDir, 'sitemap.xml'), 'utf-8');
    const foreignLocales: Array<{ slug: string; htmlLang: string }> = [
      { slug: 'en', htmlLang: 'en' },
      { slug: 'ja', htmlLang: 'ja' },
      { slug: 'es', htmlLang: 'es' },
      { slug: 'de', htmlLang: 'de' },
      { slug: 'pt', htmlLang: 'pt' },
      { slug: 'zh-tw', htmlLang: 'zh-TW' },
    ];
    const unwantedTerms = [
      'CC0 1.0',
      'contact@survival-protocol.com',
      'FM 21-76',
      'E-E-A-T',
      'Ministry of the Interior and Safety, KR',
      '韓国行政安全部',
    ];

    for (const { slug, htmlLang } of foreignLocales) {
      for (const p of policyPages) {
        const filePath = path.join(publicDir, slug, p.file);
        assert.ok(fs.existsSync(filePath), `${slug}/${p.file} 파일이 생성되어야 함`);
        const html = fs.readFileSync(filePath, 'utf-8');

        assert.ok(html.includes(`<html class="dark" lang="${htmlLang}">`), `${slug}/${p.file} lang 속성 일치 필수`);
        const expectedCanonical = `${SITE_META.siteUrl}/${slug}${p.path}`;
        assert.ok(
          html.includes(`<link rel="canonical" href="${expectedCanonical}">`),
          `${slug}/${p.file} canonical 불일치`
        );
        assert.strictEqual(sitemap.includes(`<loc>${expectedCanonical}</loc>`), false, `sitemap.xml에서 noindex 외국어 정책 ${expectedCanonical} 제외 필수`);
        assert.ok(html.includes('<meta name="robots" content="noindex, follow">'), `${slug}/${p.file} noindex 필수`);
        assert.ok(html.includes('hreflang="ko"') && html.includes('hreflang="x-default"'), `${slug}/${p.file} hreflang 필수`);
        assert.ok(html.includes(`href="/${slug}/about"`), `${slug}/${p.file} 푸터 링크 현지화 필수`);
        assert.ok(html.includes(`href="/${slug}/privacy"`), `${slug}/${p.file} 개인정보 링크 현지화 필수`);
        assert.ok(html.includes('zozero94@gmail.com'), `${slug}/${p.file} 최신 이메일 필수`);
        assert.strictEqual(html.includes(ADSENSE_CONFIG.clientId), false, `${slug}/${p.file} AdSense 미삽입 필수`);

        const stripped = html
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<!--[\s\S]*?-->/g, '');
        assert.equal(/[가-힣]/.test(stripped), false, `${slug}/${p.file} 본문/헤드에 미번역 한글 잔존 금지`);

        for (const term of unwantedTerms) {
          assert.equal(html.includes(term), false, `${slug}/${p.file}에 제거 대상 문구('${term}') 잔존 금지`);
        }

        if (p.file === 'privacy.html') {
          assert.ok(html.includes('DART') && html.includes('_gads') && html.includes('executeHardPurge'), `${slug}/privacy.html 필수 제어 포함`);
        }
      }
    }
  });
});
