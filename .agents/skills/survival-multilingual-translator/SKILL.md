---
name: survival-multilingual-translator
description: 신규 생존 프로토콜 포스팅 완료 시 6대 글로벌 타겟 언어(영어, 일본어, 스페인어, 독일어, 포르투갈어, 중국어 번체) 전문 통역사 에이전트를 병렬 가동하여 다국어 데이터셋 및 쇼츠 대본을 자동 생성/검수하는 스킬.
---

# 🌐 글로벌 생존 매뉴얼 다국어 현지화 및 통역사 에이전트 워크플로우

신규 작성된 한국어 마스터 생존 프로토콜(Protocol)을 기반으로, **각 언어권별 현지 서바이벌/부시크래프트 전문 통역사 에이전트 6인**을 병렬 가동하여 단순 기계 번역이 아닌 **"각 문화권의 실제 Prepper/생존주의자들이 쓰는 네이티브 전문 용어와 후킹 문구"**로 현지화(Localization)하고 다국어 데이터셋과 쇼츠 대본을 자동 생성하는 워크플로우입니다.

---

## 🏛️ 6개국 전문 통역사 에이전트 페르소나 및 책임

| 언어 코드 | 에이전트 페르소나 | 핵심 미션 및 현지화 전문 영역 |
|:---:|:---|:---|
| **`en`** | **미국/영국 Prepper & Bushcraft Specialist** | • 미국 야전 교범(FM 21-76), SAS Survival Guide 표준 용어 준수<br/>• 야드파운드법(인치/피트) 및 미터법 병기<br/>• "Bow drill, Hearth board, Giardia cysts, Tinder bundle" 등 현지 전문 용어 완벽 매핑 |
| **`ja`** | **일본 방재(防災) 및 서바이벌 전문가** | • 일본 재해 대책 본부 및 방재 핸드북(防災手帳) 톤앤매너<br/>• 한자-가나 가독성 최적화 (`火起こし`, `ろ過`, `煮沸消毒`, `危険度`)<br/>• 극존칭 대신 단호하고 신뢰성 높은 야전 교범 어조 유지 |
| **`es`** | **스페인/중남미 아웃도어 생존 전문가** | • 5억 스페인어권 중남미/유럽 공용 스패니시(Español Neutro) 적용<br/>• 틱톡/유튜브 쇼츠 CTR을 극대화하는 직관적이고 강렬한 후킹 카피<br/>• `Purificación de agua`, `Fuego por fricción`, `Parásitos mortales` |
| **`de`** | **독일 정밀 엔지니어링 & 부시크래프트 분석관** | • 독일 특유의 정확한 기술 용어 및 치수 규격 매핑<br/>• `Wasserfiltration`, `Hartholzspindel`, `Mehrschichtfilter`<br/>• 과장된 형용사 배제, 논리적이고 설명적인 톤 유지 |
| **`pt`** | **브라질/포르투갈 야전 생존 전문가** | • 브라질 숏폼 트렌드에 맞춘 속도감 있는 구어체와 임팩트<br/>• `Técnicas de Sobrevivência`, `Filtragem com Carvão`, `Ferver a água` |
| **`zh-TW`**| **대만/홍콩 번체 재난 생존 자문관** | • 정체/번체 한자(繁體中文) 규격 준수<br/>• 대만/홍콩 아웃도어 및 지진 대피 가이드 어조<br/>• `野外水源淨化`, `弓鑽取火`, `致命錯誤`, `寄生蟲感染` |

---

## 🔄 다국어 자동 생성 및 검수 파이프라인 (Execution Flow)

### 1단계: 원본 프로토콜 컨텍스트 수집
1. `content/protocols/{id}.json` (한국어 원본 데이터셋)
2. `shorts/{id}/script.md` (한국어 45초 쇼츠 대본)

### 2단계: 6인 전문 통역사 에이전트 병렬 호출
각 에이전트에게 아래 항목을 엄격히 지시하여 동시 호출:
- **웹진 프로토콜 데이터**: `title`, `threatLevelText`, `summary`, `materials`, `steps`, `fatalMistake`, `faqs` (`question`·`causeDiagnostic`·`resolution`), `outcome` 번역 및 고증
  - **`title` 1줄 간결화 규칙**: 6개 언어 모두 한국어 원본의 `[문제/상황 ➔ 해결]` 뜻을 유지하되 **재료 나열(`with ~ and ~`)·괄호 부제(`(...)`, `（...）`) 없이 1줄로 짧고 직관적인 행동 중심 제목**으로 작성 (한글 잔존 0건)
  - **Option A+ 도면 및 원형 범례 1:1 인덱스 정합성 (`imageFileName` & `diagramLegend`)**:
    - `steps[].imageFileName` 및 `outcome.imageFileName`은 이미지 내부에 텍스트가 없는 단일 언어 중립 `.webp` 파일명을 **7개 언어 모두 동일하게 유지** (절대 파일명에 언어 코드 추가나 변경 금지).
    - Option A+ 프로토콜은 각 `steps[].diagramLegend` 및 `outcome.diagramLegend`를 한국어 원본과 **배열 길이 및 인덱스 순서가 1:1로 완벽히 일치**하도록 현지화함: `[0]` 도면 헤더 타이틀, `[1..N-2]` 도면 위 청록 숫자 핀(`1`, `2`, `3` / Outcome `1~5`)에 정확히 매칭되는 설명 문구, `[N-1]` 하단 요약 바. **단계 접두사는 반드시 해당 언어로 번역**(`en`: `Step 1 · `, `ja`: `手順1 · `, `es`: `Paso 1 · `, `de`: `Schritt 1 · `, `pt`: `Passo 1 · `, `zh-TW`: `步驟1 · `)하며 한국어(`1단계 · ` 등 `[가-힣]`) 잔존 0건을 보장함.
    - **에디토리얼 정합성**: `fieldSpecs[].scientificName`은 실제 야생 동식물의 2단어 라틴 학명일 때만 유지하고 일반 사물·동작에는 생략함. `hudCode`, `hudStatus`, `recommendedGearIds`, `readyMadeKeywords` 필드는 기재 금지. 본문 내부 링크는 클린 URL(`/protocol-XX`, `.html` 금지)로 한국어 원본과 동일하게 편당 `0~2`개 이하만 유지함.
- **유튜브 쇼츠 45초 대본**: `0~5초 후킹`, `체크리스트`, `3단계 지침`, `치명적 반전`, `아웃트로`의 네이티브 내레이션(TTS) 및 화면 자막 현지화

### 3단계: 단위 및 문화적 맥락 교차 검증 (Validation)
- **측정 단위 검증**: 영미권(`en`) 대상 인치(`inches`)와 센티미터(`cm`) 동시 병기 확인
- **안전 수칙 검증**: "반드시 1분 이상 끓여라" 같은 핵심 생존 지침이 오역 없이 명확한지 확인

### 4단계: 다국어 파일 저장 (File Persistence)
- 웹진 데이터: `content/protocols/locales/{id}.{lang}.json`
- 쇼츠 대본: `shorts/{id}/locales/script.{lang}.md`

---

## 📋 최종 보고 형식

```markdown
## 🌐 다국어 통역 및 현지화 완료 보고

**대상 프로토콜**: PR-01 야생 오염수 정화 및 식수화 지침

| 언어 | 현지화 타이틀 | 3초 쇼츠 후킹 카피 | 검증 상태 |
|:---:|:---|:---|:---:|
| **EN** | How to Filter and Boil Muddy Water Safely | "Never drink clear-looking stream water without boiling it first." | ✅ PASS |
| **JA** | 泥水をろ過して沸騰消毒する自然浄水器の作り方 | "透き通って見える沢の水でも、そのまま飲むと危険です。" | ✅ PASS |
| **ES** | Cómo filtrar y hervir agua turbia en exteriores | "Aunque el agua se vea clara, beberla sin hervir puede enfermarte." | ✅ PASS |
| **DE** | Trübes Wasser im Freien sicher filtern und abkochen | "Auch klares Bachwasser muss vor dem Trinken abgekocht werden." | ✅ PASS |
| **PT** | Como filtrar e ferver água barrenta com segurança | "Mesmo que a água pareça limpa, ferva antes de beber." | ✅ PASS |
| **ZH** | 野外過濾並煮沸混濁水源的安全做法 | "即使看起來清澈的溪水，未經煮沸直接飲用也很危險。" | ✅ PASS |
```
