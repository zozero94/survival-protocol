import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { renderCanonicalProtocolPage } from '../src/render.ts';
import { renderReferenceSafetySection, selectRelatedProtocolIds } from '../src/components/index.ts';
import { ProtocolGeneratorService } from '../src/services/protocol-generator.service.ts';
import { UI_STRINGS } from '../src/i18n/ui-strings.ts';
import type { Protocol } from '../src/types/protocol.types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');
const masterProtocolsDir = path.resolve(__dirname, '../content/protocols');
const masterFiles = fs.readdirSync(masterProtocolsDir).filter((f) => f.endsWith('.json')).sort();
const masterCount = masterFiles.length;
const compiledHtmlPath = path.resolve(publicDir, 'protocol-01.html');

describe('🌐 [Suite 4: 출력 무결성] 컴파일된 HTML 및 다국어 핫스왑 엔진 전수 검증', () => {
  test('public/protocol-01.html 파일이 존재하고 0바이트가 아니어야 한다', () => {
    assert.ok(fs.existsSync(compiledHtmlPath), 'protocol-01.html 파일이 생성되어 있어야 함');
    const stat = fs.statSync(compiledHtmlPath);
    assert.ok(stat.size > 1000, `HTML 파일 크기가 너무 작음 (${stat.size} bytes)`);
  });

  test('컴파일된 전체 HTML(루트 전체 + 정적 카테고리/페이지네이션) 본문 내에 렌더링 버그 문자열(>undefined<, [object Object])이 없어야 한다', () => {
    const htmlFiles = fs.readdirSync(publicDir).filter(f => f.endsWith('.html')).sort();
    assert.equal(htmlFiles.length, masterCount + 6, `루트 HTML 파일은 ${masterCount + 6}개여야 함 (실제: ${htmlFiles.length})`);
    const extraFiles = [
      'category/food.html',
      'category/shelter.html',
      'category/tools.html',
      'category/materials.html',
      'category/medicine.html',
      'page/2.html',
    ];
    for (const f of [...htmlFiles, ...extraFiles]) {
      const html = fs.readFileSync(path.join(publicDir, f), 'utf-8');
      assert.equal(/>\s*undefined\s*</.test(html), false, `${f} 본문 태그 내에 undefined가 렌더링되어선 안 됨`);
      assert.equal(html.includes('[object Object]'), false, `${f} 내에 [object Object]가 노출되어선 안 됨`);
    }
  });

  test('ReferenceSafetySection은 5대 카테고리 매핑, 비정상 입력 XSS/폴백 정규화 및 전 프로토콜 렌더링을 보장해야 한다', () => {
    const categories = ['FOOD', 'SHELTER', 'TOOLS', 'MATERIALS', 'MEDICINE'] as const;
    for (const cat of categories) {
      const section = renderReferenceSafetySection(cat);
      assert.ok(section.includes('id="reference-safety-section"'), `${cat} 섹션 ID 필수`);
      assert.ok(section.includes('id="reference-safety-section-heading"'), `${cat} 헤딩 ID 규격 필수`);
      assert.ok(section.includes(`data-i18n="refSafetyCat_${cat}"`), `${cat} 카테고리 data-i18n 키 일치 필수`);
      assert.ok(section.includes('data-i18n="refSafetyNonAffiliation"'), `${cat} 비제휴 면책 포함 필수`);
    }

    // 경계 입력: 레거시/악성 문자열 입력 시 FOOD 정규화 및 속성 탈출 차단
    const legacySection = renderReferenceSafetySection('WATER' as any);
    assert.ok(legacySection.includes('data-i18n="refSafetyCat_FOOD"'), '알 수 없는 카테고리는 FOOD로 정규화되어야 함');
    assert.equal(legacySection.includes('refSafetyCat_WATER'), false, '미정의 data-i18n 키 방출 금지');

    const xssSection = renderReferenceSafetySection('" onmouseover="alert(1)' as any);
    assert.equal(xssSection.includes('onmouseover="alert(1)"'), false, '카테고리 인자 XSS 속성 탈출 차단');
    assert.ok(xssSection.includes('data-i18n="refSafetyCat_FOOD"'), '악성 입력 시 FOOD 키로 안전 폴백');

    const protoFiles = fs.readdirSync(publicDir).filter(f => f.startsWith('protocol-') && f.endsWith('.html'));
    assert.equal(protoFiles.length, masterCount, `프로토콜 상세 HTML ${masterCount}개 존재 확인`);
    for (const f of protoFiles) {
      const html = fs.readFileSync(path.join(publicDir, f), 'utf-8');
      assert.ok(html.includes('id="reference-safety-section"') && html.includes('data-i18n="refSafetyTitle"'), `${f} 참고 문헌 및 안전 수칙 섹션 필수`);
      assert.ok(html.includes(UI_STRINGS.ko.refSafetyNonAffiliation), `${f} 비제휴 독립 공익 안내 필수`);
    }
  });

  test('외장 런타임 번들(/assets/protocol-runtime.js)과 4대 선언적 바인딩 속성이 100% 탑재되어 있어야 한다', () => {
    const html = fs.readFileSync(compiledHtmlPath, 'utf-8');
    assert.ok(html.includes('/assets/protocol-runtime.js'), '외장 런타임 스크립트 번들이 연결되어야 함');
    assert.ok(fs.existsSync(path.resolve(publicDir, 'assets/protocol-runtime.js')), 'public/assets/protocol-runtime.js 파일이 생성되어야 함');
    assert.ok(html.includes('data-i18n='), 'data-i18n 속성이 존재해야 함');
    assert.ok(html.includes('data-proto='), 'data-proto 속성이 존재해야 함');
    assert.ok(html.includes('data-proto-item='), 'data-proto-item 속성이 존재해야 함');
    assert.ok(html.includes('data-proto-fatal='), 'data-proto-fatal 속성이 존재해야 함');
    assert.ok(html.includes('data-proto-outcome='), 'data-proto-outcome 속성이 존재해야 함');
    assert.ok(html.includes('data-action='), '선언적 이벤트 위임 data-action이 존재해야 함');
  });

  test('최종 완성 결과물(Outcome Preview) 도면이 필수 준비물 체크리스트 직전에 배치되어야 한다', () => {
    const html = fs.readFileSync(compiledHtmlPath, 'utf-8');
    assert.ok(html.includes('ui-outcome-title'), '결과물 미리보기 컴포넌트가 렌더링되어야 함');
    assert.ok(html.includes('/images/pr01-outcome-diagram.webp'), '완성 모습 도면 이미지가 렌더링되어야 함');
    const outcomeIdx = html.indexOf('ui-outcome-title');
    const checklistIdx = html.indexOf('ui-checklist-title');
    assert.ok(outcomeIdx > 0 && checklistIdx > 0 && outcomeIdx < checklistIdx, '결과물 이미지가 필수 준비물 체크리스트 위에 위치해야 함');
  });

  test('ARCHIVE-0 명칭이 배제되고 PWA 메타 및 오프라인 배너가 탑재되어 있어야 한다', () => {
    const html = fs.readFileSync(compiledHtmlPath, 'utf-8');
    const runtimeJs = fs.readFileSync(path.resolve(publicDir, 'assets/protocol-runtime.js'), 'utf-8');
    assert.equal(html.includes('[ARCHIVE-0]'), false, '헤더나 본문에 ARCHIVE-0 브랜딩이 남아있어선 안 됨');
    assert.ok(html.includes('manifest.webmanifest'), 'PWA 매니페스트 링크가 포함되어야 함');
    assert.ok(html.includes('id="offline-banner"'), '오프라인 배너가 포함되어야 함');
    assert.ok(runtimeJs.includes('data-network'), '네트워크 감지 런타임 스크립트가 외장 번들에 포함되어야 함');
  });

  test('렌더러 함수(renderCanonicalProtocolPage)가 필수 데이터 누락 시 안전하게 예외를 발생시켜야 한다', () => {
    assert.throws(() => {
      renderCanonicalProtocolPage({});
    }, /프로토콜 데이터셋이 비어 있습니다/);
  });

  test('Option A+ 넘버링 도면(PR-01 전체 6종: Step 01~05 + Outcome)의 WebP 도면 및 다국어 HTML 원형 배지 범례가 정상 렌더링되어야 한다', () => {
    const html01 = fs.readFileSync(compiledHtmlPath, 'utf-8');
    assert.ok(html01.includes('/images/pr01-outcome-diagram.webp'), 'PR-01에 Option A+ Outcome WebP 경로가 포함되어야 함');
    assert.equal(html01.includes('TECHNICAL DIAGRAM'), false, '불필요한 영문 HUD 스탬프(TECHNICAL DIAGRAM)가 제거되어야 함');
    assert.ok(html01.includes('data-svg-legend-outcome-idx="0"'), 'PR-01 Outcome 하단에 HTML 다국어 범례 컨테이너가 렌더링되어야 함');
    assert.ok(fs.existsSync(compiledHtmlPath.replace(/[^/\\]+$/, 'images/pr01-outcome-diagram.webp')), 'public/images/pr01-outcome-diagram.webp 파일이 복사되어야 함');
    for (let i = 0; i < 5; i++) {
      const file = `pr01-step-0${i + 1}-diagram.webp`;
      assert.ok(html01.includes(`/images/${file}`), `PR-01 Step 0${i + 1} Option A+ WebP 경로가 포함되어야 함`);
      assert.ok(html01.includes(`data-svg-legend-step="${i}"`), `PR-01 Step 0${i + 1} HTML 다국어 범례 컨테이너가 렌더링되어야 함`);
      assert.ok(fs.existsSync(compiledHtmlPath.replace(/[^/\\]+$/, `images/${file}`)), `public/images/${file} 파일이 복사되어야 함`);
    }
  });

  test('Option A+ 넘버링 도면(PR-02 전체 4종: Step 01~03 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    const html02 = fs.readFileSync(path.resolve(publicDir, 'protocol-02.html'), 'utf-8');
    assert.ok(html02.includes('/images/pr02-outcome-diagram.webp'), 'PR-02에 Option A+ Outcome WebP 경로가 포함되어야 함');
    assert.equal(html02.includes('TECHNICAL DIAGRAM'), false, '불필요한 영문 HUD 스탬프(TECHNICAL DIAGRAM)가 제거되어야 함');
    assert.ok(html02.includes('data-svg-legend-outcome-idx="0"'), 'PR-02 Outcome 하단에 HTML 다국어 범례 컨테이너가 렌더링되어야 함');
    assert.ok(fs.existsSync(path.resolve(publicDir, 'images/pr02-outcome-diagram.webp')), 'public/images/pr02-outcome-diagram.webp 파일이 복사되어야 함');
    for (let i = 0; i < 3; i++) {
      const file = `pr02-step-0${i + 1}-diagram.webp`;
      assert.ok(html02.includes(`/images/${file}`), `PR-02 Step 0${i + 1} Option A+ WebP 경로가 포함되어야 함`);
      assert.ok(html02.includes(`data-svg-legend-step="${i}"`), `PR-02 Step 0${i + 1} HTML 다국어 범례 컨테이너가 렌더링되어야 함`);
      assert.ok(fs.existsSync(path.resolve(publicDir, `images/${file}`)), `public/images/${file} 파일이 복사되어야 함`);
    }

    const protocolsDir = path.resolve(__dirname, '../content/protocols');
    const ko02 = JSON.parse(fs.readFileSync(path.join(protocolsDir, '02-friction-fire.json'), 'utf-8')) as Protocol;
    assert.strictEqual(ko02.outcome?.diagramLegend?.length, 7, 'PR-02 ko outcome.diagramLegend 길이는 7이어야 함');
    for (const lang of ['en', 'ja', 'es', 'de', 'pt', 'zh-TW']) {
      const loc02 = JSON.parse(fs.readFileSync(path.join(protocolsDir, 'locales', `02-friction-fire.${lang}.json`), 'utf-8')) as Protocol;
      assert.strictEqual(loc02.outcome?.imageFileName, 'pr02-outcome-diagram.webp', `PR-02 ${lang} outcome.imageFileName 불일치`);
      assert.strictEqual(loc02.outcome?.diagramLegend?.length, 7, `PR-02 ${lang} outcome.diagramLegend 길이 불일치`);
      assert.equal(/[가-힣]/.test((loc02.outcome?.diagramLegend || []).join(' ')), false, `PR-02 ${lang} outcome.diagramLegend에 미번역 한글 잔존`);
      ko02.steps.forEach((step, idx) => {
        const locStep = loc02.steps[idx];
        assert.strictEqual(locStep.imageFileName, step.imageFileName, `PR-02 ${lang} Step ${idx + 1} imageFileName 불일치`);
        assert.strictEqual(locStep.diagramLegend?.length, step.diagramLegend?.length, `PR-02 ${lang} Step ${idx + 1} diagramLegend 길이 불일치`);
        assert.equal(/[가-힣]/.test((locStep.diagramLegend || []).join(' ')), false, `PR-02 ${lang} Step ${idx + 1} diagramLegend에 미번역 한글 잔존`);
      });
    }
  });

  const assertOptionAProtocolIntegrity = (
    protocolCode: string,
    htmlFileName: string,
    slug: string,
    prefix: string,
    stepCount: number,
    expectedOutcomeLegendLen: number
  ) => {
    const html = fs.readFileSync(path.resolve(publicDir, htmlFileName), 'utf-8');
    const outcomeWebp = `${prefix}-outcome-diagram.webp`;
    assert.ok(html.includes(`/images/${outcomeWebp}`), `${protocolCode}에 Option A+ Outcome WebP 경로가 포함되어야 함`);
    assert.equal(html.includes('TECHNICAL DIAGRAM'), false, `${protocolCode}에 불필요한 TECHNICAL DIAGRAM 스탬프가 없어야 함`);
    assert.ok(html.includes('data-svg-legend-outcome-idx="0"'), `${protocolCode} Outcome 하단에 HTML 다국어 범례 컨테이너가 렌더링되어야 함`);
    assert.ok(fs.existsSync(path.resolve(publicDir, `images/${outcomeWebp}`)), `public/images/${outcomeWebp} 파일이 복사되어야 함`);
    for (let i = 0; i < stepCount; i++) {
      const file = `${prefix}-step-0${i + 1}-diagram.webp`;
      assert.ok(html.includes(`/images/${file}`), `${protocolCode} Step 0${i + 1} Option A+ WebP 경로가 포함되어야 함`);
      assert.ok(html.includes(`data-svg-legend-step="${i}"`), `${protocolCode} Step 0${i + 1} HTML 다국어 범례 컨테이너가 렌더링되어야 함`);
      assert.ok(fs.existsSync(path.resolve(publicDir, `images/${file}`)), `public/images/${file} 파일이 복사되어야 함`);
    }

    const protocolsDir = path.resolve(__dirname, '../content/protocols');
    const koProto = JSON.parse(fs.readFileSync(path.join(protocolsDir, `${slug}.json`), 'utf-8')) as Protocol;
    assert.strictEqual(koProto.outcome?.diagramLegend?.length, expectedOutcomeLegendLen, `${protocolCode} ko outcome.diagramLegend 길이는 ${expectedOutcomeLegendLen}이어야 함`);
    for (const lang of ['en', 'ja', 'es', 'de', 'pt', 'zh-TW']) {
      const locProto = JSON.parse(fs.readFileSync(path.join(protocolsDir, 'locales', `${slug}.${lang}.json`), 'utf-8')) as Protocol;
      assert.strictEqual(locProto.outcome?.imageFileName, outcomeWebp, `${protocolCode} ${lang} outcome.imageFileName 불일치`);
      assert.strictEqual(locProto.outcome?.diagramLegend?.length, expectedOutcomeLegendLen, `${protocolCode} ${lang} outcome.diagramLegend 길이 불일치`);
      assert.equal(/[가-힣]/.test((locProto.outcome?.diagramLegend || []).join(' ')), false, `${protocolCode} ${lang} outcome.diagramLegend에 미번역 한글 잔존`);
      koProto.steps.forEach((step, idx) => {
        const locStep = locProto.steps[idx];
        assert.strictEqual(locStep.imageFileName, step.imageFileName, `${protocolCode} ${lang} Step ${idx + 1} imageFileName 불일치`);
        assert.strictEqual(locStep.diagramLegend?.length, step.diagramLegend?.length, `${protocolCode} ${lang} Step ${idx + 1} diagramLegend 길이 불일치`);
        assert.equal(/[가-힣]/.test((locStep.diagramLegend || []).join(' ')), false, `${protocolCode} ${lang} Step ${idx + 1} diagramLegend에 미번역 한글 잔존`);
      });
    }
  };

  test('Option A+ 넘버링 도면(PR-03 전체 4종: Step 01~03 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-03', 'protocol-03.html', '03-debris-hut-insulation-shelter', 'pr03', 3, 7);
  });

  test('Option A+ 넘버링 도면(PR-04 전체 4종: Step 01~03 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-04', 'protocol-04.html', '04-stone-axe-making', 'pr04', 3, 7);
  });

  test('Option A+ 넘버링 도면(PR-05 전체 6종: Step 01~05 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-05', 'protocol-05.html', '05-natural-cordage', 'pr05', 5, 7);
  });

  test('Option A+ 넘버링 도면(PR-06 전체 6종: Step 01~05 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-06', 'protocol-06.html', '06-clay-hearth', 'pr06', 5, 7);
  });

  test('Option A+ 넘버링 도면(PR-09 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-09', 'protocol-09.html', '09-pit-charcoal-kiln', 'pr09', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-10 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-10', 'protocol-10.html', '10-pine-resin-pitch-glue', 'pr10', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-11 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-11', 'protocol-11.html', '11-willow-funnel-fish-trap', 'pr11', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-12 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-12', 'protocol-12.html', '12-twin-can-wood-gas-stove', 'pr12', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-13 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-13', 'protocol-13.html', '13-wood-ash-lye-soap', 'pr13', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-14 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-14', 'protocol-14.html', '14-bone-needle-sinew-sewing', 'pr14', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-15 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-15', 'protocol-15.html', '15-activated-charcoal-smoke-mask', 'pr15', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-16 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-16', 'protocol-16.html', '16-clay-zeer-pot-refrigerator', 'pr16', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-17 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-17', 'protocol-17.html', '17-oak-bark-tannin-leather', 'pr17', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-18 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-18', 'protocol-18.html', '18-field-splint-bandage', 'pr18', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-19 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-19', 'protocol-19.html', '19-smoked-meat-drying-rack', 'pr19', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-20 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-20', 'protocol-20.html', '20-clay-bamboo-seawater-distiller', 'pr20', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-21 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-21', 'protocol-21.html', '21-tuna-can-oil-wick-heater', 'pr21', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-22 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-22', 'protocol-22.html', '22-cardboard-newspaper-thermal-capsule', 'pr22', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-23 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-23', 'protocol-23.html', '23-cotton-wick-siphon-sodis-water-purifier', 'pr23', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-24 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-24', 'protocol-24.html', '24-ors-electrolyte-saline-solution', 'pr24', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-25 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-25', 'protocol-25.html', '25-waterless-emergency-dry-toilet', 'pr25', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-26 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-26', 'protocol-26.html', '26-darkroom-bean-sprout-vitamin-farm', 'pr26', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-27 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-27', 'protocol-27.html', '27-emergency-whistle-heliograph', 'pr27', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-28 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-28', 'protocol-28.html', '28-insulated-boot-liner', 'pr28', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-29 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-29', 'protocol-29.html', '29-solar-lens-parabolic-fire', 'pr29', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-30 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-30', 'protocol-30.html', '30-transpiration-bag-solar-still', 'pr30', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-31 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-31', 'protocol-31.html', '31-blast-window-tape-safe-zone', 'pr31', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-32 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-32', 'protocol-32.html', '32-wartime-tourniquet-chest-seal', 'pr32', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-33 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-33', 'protocol-33.html', '33-burn-bowl-stone-boiling', 'pr33', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-34 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-34', 'protocol-34.html', '34-solar-water-bottle-light', 'pr34', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-35 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-35', 'protocol-35.html', '35-flood-waterbag-drain-barrier', 'pr35', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-36 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-36', 'protocol-36.html', '36-acorn-cold-leaching-starch-jelly', 'pr36', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-37 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-37', 'protocol-37.html', '37-lever-box-cribbing-collapse-rescue', 'pr37', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-38 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-38', 'protocol-38.html', '38-window-bubble-wrap-draft-insulation', 'pr38', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-39 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-39', 'protocol-39.html', '39-heatstroke-evaporative-artery-cooling', 'pr39', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-40 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-40', 'protocol-40.html', '40-improvised-jacket-pole-stretcher', 'pr40', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-41 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-41', 'protocol-41.html', '41-burst-pipe-emergency-seal', 'pr41', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-42 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-42', 'protocol-42.html', '42-elevated-wooden-survival-bed', 'pr42', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-43 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-43', 'protocol-43.html', '43-indoor-fire-smoke-door-seal', 'pr43', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-44 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-44', 'protocol-44.html', '44-blackout-fridge-cold-retention', 'pr44', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-45 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-45', 'protocol-45.html', '45-wild-clay-pit-pottery', 'pr45', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-46 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-46', 'protocol-46.html', '46-flooded-car-window-escape', 'pr46', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-47 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-47', 'protocol-47.html', '47-post-earthquake-gas-fire-evacuation', 'pr47', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-48 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-48', 'protocol-48.html', '48-compass-free-wilderness-navigation', 'pr48', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-49 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-49', 'protocol-49.html', '49-elevator-power-outage-survival', 'pr49', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-50 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-50', 'protocol-50.html', '50-building-fire-smoke-low-crawl-escape', 'pr50', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-51 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-51', 'protocol-51.html', '51-river-stone-fish-weir-trap', 'pr51', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-52 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-52', 'protocol-52.html', '52-downed-power-line-flood-escape', 'pr52', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-53 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-53', 'protocol-53.html', '53-blackout-phone-battery-preservation', 'pr53', 4, 6);
  });

  test('Option A+ 넘버링 도면(PR-54 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-54', 'protocol-54.html', '54-wild-bark-basket-weaving', 'pr54', 4, 7);
  });

  test('Option A+ 넘버링 도면(PR-55 전체 5종: Step 01~04 + Outcome)의 WebP 도면, 7개국어 범례 동기화 및 HTML 렌더링이 무결해야 한다', () => {
    assertOptionAProtocolIntegrity('PR-55', 'protocol-55.html', '55-apartment-emergency-water-storage', 'pr55', 4, 6);
  });

  test('content/protocols/*.json 신규 발행 프로토콜(PR-56+)의 Option A+ WebP 도면 및 7개국어 범례 동기화가 100% 무결해야 한다', () => {
    for (const file of masterFiles) {
      const slug = file.replace(/\.json$/, '');
      const proto = JSON.parse(fs.readFileSync(path.join(masterProtocolsDir, file), 'utf-8'));
      const numVal = Number(proto.protocolId.replace(/\D/g, ''));
      if (numVal < 56) continue;
      const num = String(numVal).padStart(2, '0');
      assertOptionAProtocolIntegrity(
        proto.protocolId,
        `protocol-${num}.html`,
        slug,
        `pr${num}`,
        proto.steps.length,
        proto.outcome.diagramLegend.length
      );
    }
  });

  test('Subdirectory SSG 6개 글로벌 언어(/en, /ja, /es, /de, /pt, /zh-tw) 전 348개 정적 페이지가 해당 언어로 컴파일되고 본문 한글 누출이 0건이어야 한다', () => {
    const localeDirs: Array<{ slug: string; htmlLang: string; sampleTitle: string }> = [
      { slug: 'en', htmlLang: 'en', sampleTitle: 'Natural Water Filter' },
      { slug: 'ja', htmlLang: 'ja', sampleTitle: '自然浄水器' },
      { slug: 'es', htmlLang: 'es', sampleTitle: 'Purificador' },
      { slug: 'de', htmlLang: 'de', sampleTitle: 'Wasserfilter' },
      { slug: 'pt', htmlLang: 'pt', sampleTitle: 'Filtro' },
      { slug: 'zh-tw', htmlLang: 'zh-TW', sampleTitle: '天然濾水' },
    ];
    let totalHtmlCount = fs.readdirSync(publicDir).filter((f) => f.endsWith('.html')).length;

    for (const { slug, htmlLang } of localeDirs) {
      const dir = path.join(publicDir, slug);
      assert.ok(fs.existsSync(dir), `public/${slug} 디렉터리가 생성되어야 함`);
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort();
      assert.strictEqual(files.length, masterCount + 5, `public/${slug} 내 HTML은 index + ${masterCount}개 프로토콜 + 4개 정책 = ${masterCount + 5}개여야 함`);
      totalHtmlCount += files.length;

      for (const f of files) {
        const html = fs.readFileSync(path.join(dir, f), 'utf-8');
        assert.ok(html.includes(`<html class="dark" lang="${htmlLang}">`), `${slug}/${f} <html lang="${htmlLang}"> 필수`);
        assert.equal(/>\s*undefined\s*</.test(html), false, `${slug}/${f} undefined 렌더링 금지`);
        assert.equal(html.includes('[object Object]'), false, `${slug}/${f} [object Object] 렌더링 금지`);
        const stripped = html
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<!--[\s\S]*?-->/g, '');
        assert.equal(/[가-힣]/.test(stripped), false, `${slug}/${f} 비한국어 페이지 본문/헤드 마크업에 미번역 한글 잔존 금지`);
      }

      const p14Html = fs.readFileSync(path.join(dir, 'protocol-14.html'), 'utf-8');
      assert.ok(p14Html.includes(`href="/${slug}/protocol-`), `${slug}/protocol-14.html 인라인 크로스링크는 /${slug}/protocol-XX 경로를 사용해야 함`);
      assert.ok(p14Html.includes(`data-locale-link="${htmlLang}"`), `${slug}/protocol-14.html 언어 스위처 링크 탑재 확인`);
    }

    assert.strictEqual(totalHtmlCount, (masterCount + 5) * 7 + 1, `전체 Subdirectory SSG 정적 HTML 총량은 ${(masterCount + 5) * 7 + 1}개((${masterCount + 5})*7 + 404.html)여야 함`);
  });

  test('전체 public/*.html에서 XML 이중 이스케이프(&amp;lt;), 단계 앵커(#step-01) 누락 및 비한국어 JSON 한글 혼입이 0건이어야 한다', () => {
    const htmlFiles = fs.readdirSync(publicDir).filter((f) => f.endsWith('.html'));
    for (const fileName of htmlFiles) {
      const html = fs.readFileSync(path.join(publicDir, fileName), 'utf-8');
      assert.equal(/&amp;(lt|gt|amp|quot|#39);/.test(html), false, `${fileName}에 이중 HTML 이스케이프가 없어야 함`);
      if (/^protocol-\d+\.html$/.test(fileName)) {
        assert.ok(html.includes('id="step-01"'), `${fileName}에 #step-01 앵커가 존재해야 함`);
      }
    }
    const localesDir = path.join(path.resolve(__dirname, '..'), 'content/protocols/locales');
    for (const f of fs.readdirSync(localesDir).filter((x) => x.endsWith('.json'))) {
      const txt = fs.readFileSync(path.join(localesDir, f), 'utf-8');
      assert.equal(/[가-힣]/.test(txt), false, `다국어 JSON(${f})에 미번역 한글이 없어야 함`);
    }
  });

  test('RelatedProtocols 연관 추천 섹션이 크로스링크·동일분과를 우선 선별하고 전 7개국어 상세 HTML에 무결하게 렌더링되어야 한다', () => {
    const allProtos = ProtocolGeneratorService.listProtocols().map(
      (p) => ProtocolGeneratorService.getProtocolById(p.protocolId)!.data
    );
    const pr47 = allProtos.find((p) => p.protocolId === 'PR-47')!;
    const selected = selectRelatedProtocolIds(pr47, allProtos, 4);
    assert.strictEqual(selected.length, 4, 'PR-47 연관 추천은 정확히 4편이어야 함');
    assert.strictEqual(new Set(selected).size, 4, '연관 추천 ID에 중복이 없어야 함');
    assert.equal(selected.includes('PR-47'), false, '자기 자신(PR-47)을 연관 추천에 포함하면 안 됨');
    assert.ok(
      selected.some((id) => ['PR-31', 'PR-41', 'PR-44', 'PR-37', 'PR-43', 'PR-27'].includes(id)),
      `직접 크로스링크된 교범이 상위 선별되어야 함 (실제: ${selected.join(', ')})`
    );

    const localeDirs = ['', 'en', 'ja', 'es', 'de', 'pt', 'zh-tw'];
    for (const slug of localeDirs) {
      const filePath = slug ? path.join(publicDir, slug, 'protocol-47.html') : path.join(publicDir, 'protocol-47.html');
      const html = fs.readFileSync(filePath, 'utf-8');
      assert.ok(html.includes('id="related-protocols-section"'), `${slug || 'ko'}/protocol-47에 #related-protocols-section 필수`);
      assert.ok(html.includes('data-i18n="relatedSectionTitle"'), `${slug || 'ko'}/protocol-47에 relatedSectionTitle 바인딩 필수`);

      const secStart = html.indexOf('id="related-protocols-section"');
      const secEnd = html.indexOf('</section>', secStart);
      const secSlice = html.slice(secStart, secEnd);
      const expectedHrefPrefix = slug ? `href="/${slug}/protocol-` : 'href="/protocol-';
      const cardLinks = secSlice.match(/<a href="/g) || [];
      assert.strictEqual(cardLinks.length, 4, `${slug || 'ko'}/protocol-47 연관 추천 카드 링크는 4개여야 함`);
      assert.ok(secSlice.includes(expectedHrefPrefix), `${slug || 'ko'} 연관 추천 카드 링크는 ${expectedHrefPrefix}XX 형식이어야 함`);
      assert.equal(/\[[^\]]+\]\([^)]+\)/.test(secSlice), false, `${slug || 'ko'} 연관 추천 요약문에 미변환 마크다운 링크 잔존 금지`);
      if (slug) {
        assert.equal(/[가-힣]/.test(secSlice), false, `${slug}/protocol-47 연관 추천 섹션에 한글 잔존 금지`);
      }
    }
  });
});

