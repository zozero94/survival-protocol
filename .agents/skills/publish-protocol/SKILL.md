---
name: publish-protocol
description: 신규 생존 프로토콜(포스팅) 발행 파이프라인(주제 기획 ➔ 원시/폐자재 고증 ➔ 3~6단계 본문 작성 ➔ 방안 A+ 다크 테크니컬 넘버링 WebP 도면 생성(npm run gen:image · Nano Banana 3 + cwebp) 및 시각 QA ➔ 7개국어 HTML 원형 범례/번역 ➔ 정적 빌드/PWA 캐시 ➔ sync 스킬 자동 연계 호출)을 원스톱으로 자율 완결하는 전담 발행 스킬.
---

# 🚀 생존 프로토콜 포스팅 자율 발행 및 동기화 스킬 (Publish-Protocol)

신규 생존 기술 프로토콜(포스팅)의 기획부터 본문 작성, **방안 A+ 다크 테크니컬 넘버링 도면(`.webp`) 생성 및 시각 QA 감수**, 6대 글로벌 언어 현지화(하단 원형 HTML 범례 `data-svg-legend-*` 실시간 핫스왑), 정적 PWA 빌드, 그리고 **최종 `sync` 스킬 연계 호출을 통한 프로젝트 문서 정합성 동기화**까지 일체형으로 완결하는 전담 엔드-투-엔드(End-to-End) 발행 워크플로우입니다.

---

## 🎯 7대 절대 불변식 (Core Invariants)

1. **듀얼 트랙 생존 고증 (Primitive Nature & Post-Apocalyptic Urban Salvage)**
   - **Track A (순수 자연물 트랙)**: 돌, 나무, 흙, 덩굴, 식물 섬유, 뼈, 숯, 송진, 물, 불만 사용.
   - **Track B (도시 폐자재 스캐빈징 트랙)**: 문명 붕괴 후 도시에 버려진 빈 깡통, 안 쓰는 전기선, 유리 파편, 고철 등 폐품을 물리·화학적으로 가공하여 생존 도구화 (단, 완제품 라이터나 정상 작동 전자기기에 단순 의존하는 것은 금지).
2. **매듭(Knot) 주제 영구 제외 및 5대 카테고리 규격 준수 (Knot Blacklist & 5-Core Categories)**
   - 정적 도면만으로 따라 하기 극히 어렵고 혼선을 초래하는 매듭법(보울라인, 말뚝매듭 등)은 전면 제외.
   - 구조물 제작, 수렵 함정, 식물 식별, 도구 가공, 폐자재 업사이클링, 보존식 등 시각화 가능한 물리 공학 주제만 선정.
   - **카테고리는 반드시 UI 5대 메인 분과인 `FOOD`(식수·식량), `SHELTER`(체온·은신), `TOOLS`(도구·탈출), `MATERIALS`(보수·물자), `MEDICINE`(응급·위생) 중 하나로만 지정** (물 관련 주제는 `FOOD`, 불 관련 주제는 `SHELTER`로 지정하여 메인 피드 필터 누락 원천 방지).
3. **가변 3~6단계 구성 & 무도구 계량 (Adaptive Steps & Body Scales)**
   - 획일적 요약을 지양하고, 실제 작업 순서에 맞춰 **3단계에서 6단계(Step 01 ~ Step 06)**로 세분화.
   - 자·저울·타이머 없이 **손뼘, 손가락 굵기, 주먹 크기** 등 신체 척도와 **색깔, 소리, 촉감, 복사열** 등 오감 기반 성공 판정 기준 필수 포함.
4. **방안 A+ 넘버링 테크니컬 도면 & 7개국어 HTML 범례 + 주제별 고유 아이콘 + 실사 도감 (Visual Excellence)**
   - **다크 테크니컬 넘버링 일러스트(`.webp`)**: `.env`의 `GEMINI_API_KEY` 기반 `npm run gen:image` (`gemini-nano-banana-3` 자동 리졸브 + 내장 `cwebp` 자동 압축 + `--ref` 스타일 레퍼런스 일관성)를 **1순위 기본 생성기**로 사용하여 입체 단면도/확대경(Zoom Inset)/재질 질감을 렌더링하고 `content/images/`에 저장합니다. (단발 1~2장 시안이나 `GEMINI_API_KEY`가 없는 환경에서는 Antigravity 내장 `image-generator` + 수동 `cwebp`를 보조 폴백으로 사용합니다.)
   - **주제별 고유 카드 아이콘(`iconFileName` · `pr{XX}-icon.webp`)**: 메인 피드 카드 앞에 카테고리 공용 도형을 재활용하지 않고, 매 발행마다 해당 주제만의 직관적인 1:1 다크 브루탈리즘 엠블럼 아이콘(`256×256` WebP, `#0b0d10` 배경 + `#f8fafc` 선화 + `#fde68a` 앰버 포인트, 이미지 내 문자 0자)을 생성해 `content/images/pr{XX}-icon.webp`로 저장하고 7개국어 JSON에 `iconFileName`을 동일하게 바인딩합니다.
   - **이미지 내 문자 0자 원칙 (Zero-Words Rule)**: 도면 픽셀 내부에는 어떤 단어·알파벳·한글·단위(`8cm`, `3min`, `100°C`)도 굽지 않고, 오직 **만국 공용 청록 이중 링 아라비아 숫자 배지(`1`, `2`, `3`...)와 직선 지시선**만 배치합니다.
   - **하단 HTML 원형 배지 범례 (`diagramLegend` · `data-svg-legend-*`)**: 숫자 배지에 1:1 대응하는 설명 문구는 **`diagramLegend` 전용 필드**(`[0]` 헤더, `[1..N-2]` 번호 `1..N` 핀 설명, `[N-1]` 앰버 핵심 요약)에 담아 `src/components/protocol/StepCard.ts` 및 `src/components/protocol/OutcomePreview.ts`의 `renderDiagramLegendHtml()`가 도면 하단에 렌더링(`diagramLegend || svgLabels` 폴백)하며, `src/state/locale.state.ts`가 7개국어로 즉시 핫스왑합니다. *(기존 레거시 `svgFileName` 및 `svgLabels`는 `tests/10_svg_audit_loop.test.ts`·SVG 폴백 하위 호환을 위해 손대지 않고 그대로 보존)*
   - 필요 시 현장 식생/자재 식별 실사 카드(`FieldIdentificationSpec`, `scientificName`은 야생 동식물 실제 라틴 학명만 허용) 통합.
5. **5대 심층 포스팅 품질 리뷰 통과 (`PostingReviewService` & `posting-quality-auditor`)**
   - ① 🚨 야전 안전 & 오남용 방지 심사 (`Safety & Red-Team`): 독성 식생/유독 폐자재 경고, 파편/화상/감염 예방 수칙 완비.
   - ② 📏 야전 100% 무도구 계량 현실성 검증 (`Field Reproducibility`): 전자저울/온도계/타이머 배제 및 신체·오감 척도 병기.
   - ③ 🔍 구글 검색엔진(E-E-A-T) & 검색 의도 적합성 검수 (`SEO & Search Intent`): 타겟 검색 키워드 및 `HowTo` JSON-LD 1:1 정합성.
   - ④ 🌍 글로벌 생태계 대응 현지화 검수 (`Global Eco-Localization`): 6대 언어 현지 수종·자재 통용 명칭 호환성 및 한글 잔존 0건.
   - ⑤ ⚖️ 법무 및 Google 정책 감사 (`Legal & Google Publisher Policy`): 실정법/공공설비 보호/YMYL 면책/유독가스 경고 100% 준수.
6. **7개 언어 핫스왑 무결성 (Zero FOUC & Collision)**
   - 한국어(ko) 원본 및 6대 글로벌 타겟 언어(`en`, `ja`, `es`, `de`, `pt`, `zh-TW`)의 `steps`, `imageFileName`, `diagramLegend`, `svgLabels`, `deepDive`, `fieldSpecs` 100% 일치.
   - `tests/06_feed_pagination.test.ts` 다국어 바인딩 전수 검사(`data-i18n`, `data-proto`, `data-card`, `data-svg`) 통과 필수.
7. **마지막 `sync` 스킬 자동 호출 의무 (Mandatory Sync Chaining)**
   - 포스팅 발행 완료 직후, 반드시 `sync` 스킬을 호출하여 프로젝트 명세서(`PROJECT_SPEC.md`, `README.md`, `AGENTS.md`, `NEXT_TOPIC_PROMPT.md`)를 최신 상태로 동기화해야 함.

---

## 🔄 워크플로우 파이프라인 (Execution Flow)

```mermaid
flowchart TD
    A[Phase 1: 차기 주제 기획<br/>NEXT_TOPIC_PROMPT / TopicCurator] --> B[Phase 2: 고증 검증 & 본문 작성<br/>content/protocols/PR-XX.json]
    B --> C[Phase 3: Option A+ 넘버링 .webp 도면 & 실사 에셋 합성<br/>npm run gen:image · Nano Banana 3 + cwebp ➔ content/images/]
    C --> D[Phase 4: 도면 시각 QA Zero-Words·넘버링·고증 & 문체 감수<br/>read_file 시각 검수 · PlainKoreanEditorService]
    D --> E[Phase 5: 6대 글로벌 언어 전문 현지화<br/>content/protocols/locales/PR-XX.*.json]
    E --> F[Phase 5.5: 심층 포스팅 리뷰 & 크로스링킹 & 콘텐츠 보강 & 법무/구글정책 감사<br/>posting-quality-auditor · protocol-cross-linker · content-enrichment-auditor · legal-google-policy-auditor]
    F --> G[Phase 6: 빌드 & 전수 테스트 스위트 검증<br/>npm run sync:timestamps && npm run build && npm test]
    G --> H[Phase 7: sync 스킬 자동 연계 호출<br/>문서 괴리 전수 감사 & Git 정합성 동기화]
```

---

## 🛠️ 단계별 실행 지침 (Step-by-Step Procedure)

### Phase 1: 주제 기획 및 커리큘럼 설계
1. `NEXT_TOPIC_PROMPT.md`에 기획된 차기 프로토콜이 있는지 확인하거나, `TopicCuratorService.planNextTopic()`으로 프론티어 주제를 도출합니다.
2. 기존 발행된 프로토콜(`content/protocols/*.json`)과 중복되지 않는지 검사합니다.
3. **매듭(Knot) 주제 배제 원칙** 및 소재 트랙(자연물 또는 도시 폐자재 업사이클링)을 명확히 설정합니다.
4. 난이도에 맞춰 3~6단계 세부 스텝(`pr{XX}-step-01-diagram.webp` ~ `0N-diagram.webp`, 1:1) 및 16:9 와이드 마스터 결과도(`pr{XX}-outcome-diagram.webp`), 그리고 주제 전용 카드 아이콘(`pr{XX}-icon.webp`, 256×256)을 기획합니다.

### Phase 2: 한국어 마스터 프로토콜 작성 (쉬운 일상 한국어 절대 준수)
1. `content/protocols/{num}-{slug}.json` 파일을 생성합니다.
2. **문체 및 제목 절대 불변 규칙 (Plain Korean Editorial Compliance - 어길 시 즉시 반려)**:
   - **제목 1줄 직관 원칙 (`[문제/상황] + [해결 행동] ~법`)**: `title`은 **15~28자 권장(최대 35자, 최소 10자)**으로 작성하고, 준비물·재료 나열(`~와 ~·~로`), 괄호 부제(`(...)`), 반복 장식어(`무전력`, `안전하게`, `공법`, `구축법`, `공학`)를 일체 금지합니다(예: `배관 파열 시 누수와 침수 막는 법`, `흙탕물 걸러 먹는 자연 정수기 만드는 법`).
   - **AI 억지 조어·학술용어·유아어·영문 HUD 스탬프 전면 금지**: `~ 공학`, `무전력`, `열용량 덩어리화`, `차폐`, `충진`, `적층`, `결속`, `다공성`, `플러싱`, `MACRO OPTIC`, `TECHNICAL DIAGRAM`, `TARGET OUTCOME //`, `FATAL //` 및 `쏙쏙`, `나쁜 벌레` 같은 유아어를 모두 금지합니다.
   - **자연스러운 2문단 도입(`summary`) & 정직한 기준**: 판박이 3문장 공식 대신 사람이 쓴 2문단(`\n\n`) 도입을 작성하고, `successRate`에는 임의 백분율(`91%` 등) 대신 실전 조건 문장을 적습니다.
   - **중복 접두어·인용기호·가짜 학명 금지**: `steps[].title`에 `Step 1:` / `1단계:` 접두어를 넣지 않고, `steps[].actionNote`에 선두 `>`나 반복 자문자답(`잠깐 ~해도 될까요? 절대 안 됩니다!`)을 쓰지 않습니다. `fieldSpecs[].scientificName`은 야생 식생 식별 사진의 순수 2단어 라틴 학명일 때만 허용하며 영어 동작 문장(프롬프트) 기재는 절대 금지합니다. `hudCode`/`hudStatus`는 넣지 않습니다.
   - **무도구 신체 척도 & 오감 판정 기준 필수**: `손뼘`, `엄지손가락 굵기`, `주먹 크기` 및 `빛깔`, `소리`, `촉감` 기준을 반드시 함께 적으십시오.
   - **내부 링크 0~2개 원칙 & 제휴 자동 매칭 금지**: 본문 내부 링크는 실제 연속 동작에 꼭 필요한 경우에만 글당 **0~2개 이하** 클린 URL(`/protocol-XX`, `.html` 금지)로 제한하며, `recommendedGearIds`/`readyMadeKeywords` 자동 제휴 필드는 넣지 않습니다.
3. **필수 필드 규격**:
   - `protocolId`: `PR-XX`
   - `category`: `FOOD | SHELTER | TOOLS | MATERIALS | MEDICINE`
   - `title`: `[문제/상황] + [해결 행동] ~법` 형식의 쉬운 일상 한국어 직관 제목 (15~28자 권장, 최대 35자, 괄호·재료 나열 금지)
   - `iconFileName`: `"pr{XX}-icon.webp"` (주제별 고유 피드 카드 아이콘 파일명)
   - `threatLevel`, `threatLevelText`, `summary`, `timeRequired`, `successRate`, `difficulty`, `outputPerHour`
   - `materials`: 3~6개 자연물 또는 도시 폐자재 상세 설명 (`materials[].name` 내부 마크다운 링크 금지)
   - `steps`: 3~6개 스텝 (`stepNumber`, `title`, `description`, `actionNote`, **`imageFileName`**: `"pr{XX}-step-0{N}-diagram.webp"`, **`diagramLegend`**: `[0]` 도면 헤더 · `[1..N-2]` 도면 내 숫자 `1..N`과 1:1 대응 설명 · `[N-1]` 앰버 핵심 요약, 필요 시 레거시 `svgFileName`/`svgLabels` 폴백 보존 및 `deepDive.fieldSpecs`)
   - `faqs`: 현장 돌발 상황 대응 Q&A 2~3종 (**반드시 `{ "question": "...", "causeDiagnostic": "...", "resolution": "..." }` 3키 구조 사용, `answer` 단일 키 금지**)
   - `fatalMistake`: 흔한 실수, 치명적 결과, 대처법 3요소 (독성 혼동, 화상/파편/유독가스/감염 경고 및 실정법·공공설비 보호 경고 포함)
   - `shortsScript`: 45초 쇼츠 대본 (`hook`, `body`, `outro`)
   - `outcome`: 16:9 마스터 도면 명세 (`imageFileName`: `"pr{XX}-outcome-diagram.webp"`, `title`, `description`, **`diagramLegend`**: `[0]` 헤더 · `[1..N-2]` 번호 `1..5` 1:1 대응 설명 · `[N-1]` 최종 검수 요약 — `FIG. 01 //`, `PR-XX OUTCOME //`, `[핵심]` 등 HUD 접두어 금지)

### Phase 3 & 4: 방안 A+ 넘버링 `.webp` 도면 생성 및 시각 QA 감수
1. **생성 엔진 우선순위, 배치 운용 & 보조 서브에이전트 통제**:
   - **1순위(기본): `npm run gen:image` (`scripts/generate-image.ts` · `.env` `GEMINI_API_KEY` · `gemini-nano-banana-3`)**
     - `GeminiModelResolverService` (`auto` ➔ `gemini-nano-banana-3` 최우선 선택) 및 `ImageGeneratorService` (429/503 지수 백오프 재시도, `imageSize`, `--ref` 스타일 레퍼런스 첨부)를 통해 API로 직접 생성합니다.
     - 단일(`--prompt` / `--prompt-file`) 및 다중 배치(`--batch <manifest.json> --concurrency 2~3`)를 지원하며, `.webp` 확장자 지정 시 `cwebp` 압축·리사이즈까지 자동 처리됩니다. 기존 파일은 기본 건너뛰어 재실행이 안전하며 재생성 시에만 `--overwrite`를 사용합니다.
     - 여러 도면이나 배치를 생성할 때는 검증된 기존 도면(예: `content/images/pr01-step-02-diagram.webp`)을 `--ref`로 첨부해 Option A+ 다크 테크니컬 화풍 일관성을 유지하는 것을 권장합니다.
   - **2순위(보조/폴백): Antigravity 내장 `image-generator` 서브에이전트**
     - 1~2장 단발 시안 확인이거나 `GEMINI_API_KEY`를 사용할 수 없는 환경에서만 사용합니다 (5시간 롤링 윈도우당 ~14장 ≈ 프로토콜 2~3편 제한).
     - 호출 시 서브에이전트가 자체 비전 QA로 한도를 과소모하지 않도록 모든 `image-generator` 프롬프트 최상단에 아래 **Single-Shot 고정 원칙**을 반드시 명시하고, 2편 이상 시 1편 단위 Wave로 순차 실행합니다:
       > *"반드시 `generate_image`를 정확히 1회만 호출하고 즉시 저장된 파일 경로를 반환하라. 서브에이전트 내부 자체 재시도/다중 보정 루프 금지 — 검수 및 선별 재생성 여부는 메인 에이전트가 판단한다."*
2. **Option A+ 도면 프롬프트 절대 규격**:
   - **배경 및 작도 스타일**: Charcoal-black `#0b0d10` 캔버스 + 미세 청사진 그리드(`#161b22`) + 은은한 골드/앰버 파선 보조선, 또렷한 핸드잉크 건축 단면도 선화(`#e2e8f0`) 및 자연스러운 음영/질감 채색. 필요 시 청록/앰버 이중 링 원형 확대경(Zoom Inset) 배치.
   - **Zero-Words Strict Rule**: 이미지 내부에 단어, 알파벳, 한글, 단위(`8cm`, `3min`, `100°C`), 제목, 워터마크 생성 **절대 금지**. 오직 **밝은 청록(`#22d3ee`) 이중 링 원형 배지 안의 흰색 아라비아 숫자(`1`, `2`, `3` / Outcome `1~5`)** + 직선 지시선 + 끝점 도트만 작도하여 단일 이미지가 7개 언어를 모두 수용하도록 설계합니다.
   - **고증 진실성 (100% Primitive / Urban Salvage Verification)**: Track A 주제에 플라스틱 병·스테인리스 냄비·라이터·현대 나일론 끈이 섞여 들어가지 않도록 프롬프트에서 금지 품목을 명시적으로 차단합니다.
3. **메인 에이전트 일괄 시각 검수 (`read_file` Mandatory Audit & Selective Recovery)**:
   - 생성된 **모든 `.webp`/`.jpg` 결과물(스텝/결과 도면, 실사 에셋, `pr{XX}-icon.webp` 카드 아이콘)을 메인 에이전트(최상위 추론 모델)가 `read_file`로 직접 열어 일괄 검수**합니다.
   - 검수 기준: ① 이미지 내 텍스트/오탈자/단위 0건, ② 각 숫자 배지(`1..N`) 중복·누락 0건 및 지시선 끝점이 정확한 부품을 가리키며 `diagramLegend[1..N-2]` 설명과 1:1 일치, ③ Track A/B 고증 위반·물리 오류 0건, ④ 카드 아이콘(`pr{XX}-icon.webp`)이 48×48px 축소 시에도 주제 장치가 선명히 읽히는지 확인.
   - 사소한 화풍·여백 차이는 그대로 통과시키고, **위 3대 기준에 어긋나는 치명적 결함 컷만** 프롬프트/레퍼런스를 보완해 `npm run gen:image -- --overwrite`로 선별 재생성(또는 보조 `image-generator` 사용 시 기존 서브에이전트에 `send_message`로 컷당 최대 1회 보정)한 뒤 `read_file`로 최종 통과를 확인합니다.
4. **WebP 압축 및 저장 (`npm run gen:image` 자동 `cwebp` / 폴백 시 수동 `cwebp`)**:
   - 스텝 도면(1:1, ~45~65KB 목표):
     `npm run gen:image -- --aspect 1:1 --quality 84 --resize 800 --prompt-file <prompt.txt> --out content/images/pr{XX}-step-0{N}-diagram.webp`
   - 마스터 결과도(16:9, ~60~95KB 목표):
     `npm run gen:image -- --aspect 16:9 --quality 84 --resize 1024 --prompt-file <prompt.txt> --out content/images/pr{XX}-outcome-diagram.webp`
   - `fieldSpecs` 실물/식생 매크로 에셋(`id-{slug}.jpg`):
     `npm run gen:image -- --aspect 4:3 --out content/images/id-{slug}.jpg` *(대량 실사 배치 시 `--model gemini-3.1-flash-image` 선택 가능)*
   - 주제 전용 피드 카드 아이콘(1:1, 256×256px WebP, ~5~15KB 목표):
     `npm run gen:image -- --aspect 1:1 --quality 86 --resize 256 --prompt-file <icon-prompt.txt> --out content/images/pr{XX}-icon.webp`
   - *(보조 `image-generator` 폴백 시에만 수동 압축)*: `cwebp -q 84 -resize <800|1024> 0 <src> -o content/images/<target>.webp`
5. **렌더링·바인딩 계약 확인**:
   - `StepCard.ts` 및 `OutcomePreview.ts`의 `renderDiagramLegendHtml()`가 `diagramLegend || svgLabels` 순으로 읽어 `data-svg-legend-step` / `data-svg-legend-idx` / `data-svg-legend-outcome-idx` 속성으로 원형 숫자 배지 범례를 출력하며, `data-svg*` 접두사를 통해 `tests/06_feed_pagination.test.ts` 다국어 바인딩 검사를 통과합니다.
   - *(하위 호환)* 기존 `svgFileName`/`svgLabels` 폴백을 유지/신규 추가한 경우에는 `SvgAuditService.auditSvgStatic()` 100점 및 `tests/10_svg_audit_loop.test.ts` 정합성을 그대로 보존합니다.

### Phase 5: 6대 글로벌 언어 전문 현지화 & 5대 포스팅 전문 검수 에이전트 가동
1. 6개 언어 파일(`content/protocols/locales/{num}-{slug}.{lang}.json`)을 생성합니다:
   - `en` (미국/영국 Prepper 표준), `ja` (일본 방재 핸드북 톤), `es` (중남미/스페인 중립 스패니시), `de` (독일 정밀 기술 용어), `pt` (브라질 야전 생존 톤), `zh-TW` (대만/홍콩 번체)
2. **도면 이미지·주제 아이콘·넘버링 범례 1:1 동기화**:
   - 7개 언어 JSON 모두 동일한 `iconFileName`(`pr{XX}-icon.webp`) 및 `imageFileName`(`pr{XX}-step-0{N}-diagram.webp`, `pr{XX}-outcome-diagram.webp`)을 공유합니다.
   - 각 언어의 `diagramLegend` 배열 길이와 인덱스 매핑(`[0]` 헤더, `[1..N-2]` 번호 `1..N` 대응 설명, `[N-1]` 핵심 요약)이 한국어 마스터와 100% 일치해야 합니다(레거시 `svgLabels`가 있는 프로토콜은 기존 `svgLabels` 배열 길이와 내용을 건드리지 않고 보존).
3. **`protocol-cross-linker` (`CrossLinkerService.auditCrossLinks`) 실행**:
   - 본문 및 설명 도중 연관된 다른 프로토콜을 찾아 클린 URL(`[텍스트](/protocol-YY)`) 인라인 하이퍼텍스트로 연결합니다 (`materials[].name` 제외, `.html` 확장자 금지).
4. **`content-enrichment-auditor` (`ContentEnrichmentService.auditProtocolEnrichment`) 실행**:
   - 인과관계 설명, 단일 번호 줄 240자 이하, 스텝 도면 및 실사 도감(`fieldSpecs`) 충실도를 검수합니다.
5. **`posting-quality-auditor` & `legal-google-policy-auditor` (`PostingReviewService.auditPostingFull`) 실행**:
   - 야전 안전 Red-Team, 무도구 재현성, E-E-A-T SEO, 글로벌 현지화, 법무·Google Publisher 정책 5대 기둥 전수 통과를 확인합니다.

### Phase 6: 사이트 컴파일 및 전수 테스트 스위트 검증
1. `content/knowledge-tree.json` 및 `README.md` 목록을 갱신한 뒤 타임스탬프 동기화·정적 빌드·타입체크를 실행합니다:
   ```bash
   npm run sync:timestamps && npm run build && npm run typecheck
   ```
   - 메인 피드(`public/index.html`), 상세 페이지(`public/protocol-{num}.html`), `public/images/pr{XX}-*-diagram.webp`, 검색 인덱스(`public/assets/search-index.js`), PWA 서비스 워커(`public/sw.js`), `sitemap.xml` 갱신을 확인합니다.
2. 전체 테스트 스위트 실행:
   ```bash
   npm test
   ```
   - 전체 16개 스위트 / 285+ 테스트 **100% 통과(`0 fail`)**를 확인합니다 (`tests/04, 06, 09, 10, 19, 24`는 `content/protocols/*.json` 개수에 맞춰 자동 계산됨).

### Phase 6.5: [필수] 로컬 프리뷰 서버 구동 및 사용자 확인 (원격 Push 금지 원칙)
1. 로컬 프리뷰 서버(`npm run serve`, 기본 포트 3000 또는 지정 포트)를 띄워 `http://localhost:3000/protocol-{num}` 링크를 보고합니다.
2. ⚠️ **[원격 Push 금지 및 사용자 사전 승인 원칙]**:
   - 로컬 빌드 및 테스트가 통과했더라도 **사용자의 명시적 승인 없이 `git push origin main`을 임의로 자동 실행하지 마십시오** (사용자가 로컬 확인 후 승인하거나 배치 `/goal` · Automation 프롬프트에 명시한 경우에만 push).

---

### Phase 7: [필수 연계] `sync` 스킬 자동 호출 (Sync Chaining)
신규 포스팅 또는 도면 배치 전환이 빌드 및 테스트를 통과하면, **`sync` 스킬을 즉시 가동**합니다.

1. **문서 전수 스캔 및 괴리(Drift) 자동 동기화**:
   - `PROJECT_SPEC.md`, `README.md`, `AGENTS.md`, `NEXT_TOPIC_PROMPT.md` 최신화 (프로토콜 수, Option A+ 도면 현황, 테스트 수치 — Git 원격 저장소를 단일 진실 공급원으로 유지)
2. **최종 종합 발행 리포트**를 작성하여 사용자에게 보고합니다.

---

## 📋 최종 발행 완료 보고 양식 (Output Format)

```markdown
# 🚀 신규 생존 프로토콜 발행 및 로컬 검토 보고

## 🔗 로컬 즉시 검토 링크 (Local Preview)
- 📄 **신규 발행 가이드 상세**: [http://localhost:3000/protocol-XX](http://localhost:3000/protocol-XX)
- 📑 **메인 인덱스 피드**: [http://localhost:3000/index.html](http://localhost:3000/index.html)

## 1. 발행 프로토콜 제원
- **식별자**: PR-XX
- **제목**: [문제/상황 + 해결 행동 ~법]
- **카테고리**: [FOOD / SHELTER / TOOLS / MATERIALS / MEDICINE]
- **단계 수**: X단계 구성 (Step 01 ~ Step 0X)
- **주제 아이콘 & Option A+ 도면**: `prXX-icon.webp` + `prXX-step-01-diagram.webp` ~ `prXX-step-0X-diagram.webp` 및 `prXX-outcome-diagram.webp` (이미지 내 텍스트 0자 · 숫자 배지 1:1 시각 QA PASS)

## 2. 6대 글로벌 언어 번역 현황
- EN, JA, ES, DE, PT, ZH-TW 전 언어 데이터셋 및 하단 원형 HTML 범례(`diagramLegend` · `data-svg-legend-*`) 1:1 완비

## 3. 빌드 및 테스트 결과
- `npm test`: 16개 스위트 / 285+개 단위 테스트 전수 통과 (0 fail)
- `npm run build && npm run typecheck`: 정적 페이지, WebP 이미지 및 PWA 오프라인 캐시 컴파일 완료

## 4. [Sync 연계] 프로젝트 문서 동기화 결과
- `PROJECT_SPEC.md`, `README.md`, `AGENTS.md`, `NEXT_TOPIC_PROMPT.md` 최신화 완료 (Git 원격 동기화 대비)
```
