---
name: sync
description: 구현된 실제 코드베이스와 프로젝트 문서(PROJECT_SPEC.md, README.md, Stitch 도면 설계, implementation_plan.md 등) 간의 4대 전방위 괴리(Drift)를 전수 감사하고, 자동 동기화/최신화를 수행하는 스킬.
---

# 📚 문서-코드 정합성 감사 및 자동 동기화 스킬 (Sync)

코드베이스의 빠른 발전과 기능 추가로 인해 기존 기획/설계 문서(`PROJECT_SPEC.md`, `README.md`, `implementation_plan.md`, Stitch 디자인 명세 등)가 구버전 상태(Drift)로 남는 문제를 방지하기 위해, **실제 코드 실태와 문서를 1:1 전수 대조 감사하고 최신 상태로 동기화**하는 전담 감사 워크플로우입니다.

---

## 🎯 4대 전방위 정합성 검증 기준 (Audit Dimensions)

| 검증 분과 | 검사 대상 및 핵심 체크포인트 |
|:---|:---|
| **1. 기능 & 아키텍처 정합성** | • 신규 추가된 Services, Components, State, Worker 라우팅 누락 여부<br/>• 테스트 스위트 및 단위 테스트 수치 (예: `README.md` / `PROJECT_SPEC.md` 상의 `16개 스위트 / 285+ 테스트` vs 실제 `npm test` 수치)<br/>• 아키텍처 레이어 다이어그램(Mermaid) 및 디렉토리 트리의 최신 반영 상태 |
| **2. 도면 디자인 & Option A+ 정합성** | • **Option A+ 넘버링 `.webp` 도면 전환율(`53/53+`, 100%) 및 에셋 수** (`content/images/pr*-step-*-diagram.webp`, `pr*-outcome-diagram.webp`) 및 레거시 `content/svgs/*.svg` 총 개수 추적<br/>• **주제별 고유 카드 아이콘(`pr*-icon.webp`, 1:1 `256px` WebP) 및 Stitch `"Korean Safety Editorial System"` (`assets/17016213740634252121`)** 동기화<br/>• **도면 하단 7개국어 원형 HTML 범례(`data-svg-legend-*`, `renderDiagramLegendHtml`)** 규격 일치성<br/>• 정적 `/category/*`, `/page/*`, `404.html`, 한국어 전용 `sitemap.xml` 및 비콘텐츠 페이지 `adsbygoogle.js` 0건 여부 |
| **3. 브랜딩 & 명명 규칙 무결성** | • 폐기된 구 명칭(예: `ARCHIVE-0`)이 문서에 잔류하고 있는지 전수 검색<br/>• UI 버튼, 카드 타이틀의 넘버링 규칙(예: `PR-XX` 접두사 노출 금지 등) 준수 여부 |
| **4. 다국어 & 지식 트리 일치성** | • 7대 지원 언어(`ko`, `en`, `ja`, `es`, `de`, `pt`, `zh-TW`) 표기 일치 여부<br/>• `content/knowledge-tree.json`에 등재된 프로토콜 목록 및 분과(Category/Branch) 동기화 |

---

## 🔄 워크플로우 파이프라인 (Execution Flow)

```mermaid
flowchart TD
    A[Phase 1: 코드베이스 실태 수집<br/>Services, Components, Tests, SVGs, Locales] --> B[Phase 2: 대상 문서 전수 스캔<br/>SPEC, README, NEXT_TOPIC, AGENTS]
    B --> C[Phase 3: 4대 정합성 매트릭스 진단<br/>Drift & Gap 분석]
    C --> D[Phase 4: 종합 감사 보고서 출력<br/>문서별 차이점 및 수정 계획 수립]
    D --> E[Phase 5: 문서 자동 동기화 갱신<br/>최신 스펙, 수치, 다이어그램 업데이트]
    E --> F[Phase 6: 빌드 & 테스트 무결성 재검증<br/>npm test & npm run build]
```

### 1단계: 코드베이스 실태 인벤토리 추출 (Reality Extraction)
- **컴포넌트/서비스**: `src/services/`, `src/components/`, `src/state/`, `api/`의 실제 파일 목록 조사
- **테스트 현황**: `npm test` 실행 결과(스위트 수, 테스트 통과 개수) 수치 집계
- **콘텐츠 및 도면 현황**: `content/protocols/` 내 프로토콜 수, `content/images/pr*-diagram.webp` Option A+ 전환 현황(100%), `content/images/pr*-icon.webp` 주제 아이콘 현황, `content/svgs/` 내 레거시 SVG 개수, `content/protocols/locales/` 다국어 파일 개수
- **지식 트리**: `content/knowledge-tree.json` 최신 상태 파악

### 2단계: 대상 문서 스캔 (Documentation Scanning)
- `PROJECT_SPEC.md` (기능 명세, 아키텍처 다이어그램, 지원 언어, 레이어 구조)
- `README.md` (프로젝트 소개, 5대 분과, 테스트 현황, 빠른 시작)
- `AGENTS.md` (핵심 파일 맵 및 에이전트 준수 규격)
- `NEXT_TOPIC_PROMPT.md` (주제 발행 파이프라인, 도면 생성 규격)

### 3단계: 4대 정합성 매트릭스 진단 (Gap Analysis)
- 실제 코드 수치 vs 문서 표기 수치 비교표 작성
- 구 명칭 잔류 여부 탐색 (Grep)
- 누락된 아키텍처 컴포넌트(GlobalNav, Static Category/Pagination, Custom 404, External Runtime Bundles, Cloudflare Worker 등) 목록 도출

### 4단계: 문서 자동 동기화 (Auto-Sync)
- 식별된 모든 불일치 항목을 각 문서 파일에 정확하게 반영(Diff 수정)
- 다이어그램(Mermaid) 및 디렉토리 구조 트리 최신화

### 5단계: 검증 및 배포 확인
- `npm test` 및 `npm run build` 실행하여 문서 수정 중 발생할 수 있는 참조 오류 차단
- `git status`로 변경 사항 최종 검토 (Git 원격 저장소를 단일 진실 공급원으로 유지)

---

## 📋 최종 감사 보고 양식 (Audit Output Format)

감사 완료 후 아래와 같은 규격화된 리포트를 사용자에게 제공합니다.

```markdown
## 📊 [Sync] 문서-코드 정합성 감사 및 동기화 보고서

### 1. 실태 비교 매트릭스 (Reality vs Documentation)
| 검증 항목 | 실제 코드베이스 현황 | 기존 문서 표기 | 판정 | 조치 사항 |
|:---|:---|:---|:---:|:---|
| **테스트 스위트** | 9개 스위트 / 62개 통과 | 5개 스위트 / 26개 | 🔴 DRIFT | README.md 수치 최신화 |
| **발행 프로토콜** | 7편 (PR-01 ~ PR-07) | 1편 또는 6편 | 🔴 DRIFT | 전 문서 발행 목록 동기화 |
| **SVG 도면 수** | 34종 (스텝 27 + 결과 7) | 미표기 / 3단계 고정 | 🔴 DRIFT | Outcome 프리뷰 규격 반영 |
| **브랜딩 일관성** | [생존 교범] 단일 체계 | ARCHIVE-0 혼용 잔류 | 🔴 DRIFT | 구 명칭 전면 치환/제거 |
| **원격 봇/서버리스** | Telegram Bot, AES-256 | 누락 | 🔴 DRIFT | 아키텍처 다이어그램 추가 |

### 2. 문서별 갱신 내역 요약
- `PROJECT_SPEC.md`: 텔레그램 봇, Vercel 서버리스, 16:9 Outcome 도면, 3~8단계 가변 구성 반영
- `README.md`: 최신 테스트 수치(62/62), 브랜딩 단일화, 최신 디렉토리 구조 갱신
- `NEXT_TOPIC_PROMPT.md`: 단일 주제 집중 및 초정밀 벡터 도면 생성 프롬프트 반영
- `implementation_plan.md`: 완료된 마일스톤 및 아키텍처 결정 사항 동기화
```
