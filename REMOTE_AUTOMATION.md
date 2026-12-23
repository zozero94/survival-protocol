# Antigravity Remote Automation 설정 가이드 (1일 2회 자동 발행)

이 문서는 로컬 맥북 전원 여부와 무관하게 **Antigravity Remote(웹/클라우드) Automation**에서 `zozero94/survival-protocol` 저장소의 재난 안전 가이드를 **하루 2회(오전 9시 · 오후 9시 KST)** 자동 발행·검수·빌드·검증(`feat/publish-pr-{XX}` PR 생성 ➔ GitHub Actions 자동 검증·머지 ➔ `origin/main` ➔ Cloudflare Workers 자동 배포)하기 위한 표준 구성 명세입니다.

---

## 1. Remote Automation 등록 제원 (`antigravity.google.com`)

| 항목 | 설정 값 |
|---|---|
| **이름** | 단일 크론 지원 시 `재난 안전 가이드 자동 발행 (1일 2회)` / 1일 1회 트리거 방식일 경우 `재난 안전 가이드 자동 발행 (오전 9시)` + `재난 안전 가이드 자동 발행 (오후 9시)` 2개 병렬 등록 |
| **대상 저장소 / 프로젝트** | `survival-protocol` (`zozero94/survival-protocol`, `main` 브랜치) |
| **실행 모델** | `Gemini Pro` |
| **환경 셋업** | `.agents/environment.json` 기반 (`npm ci` + `cwebp` 설치 및 `sharp` 내장 WebP 폴백) |
| **네트워크 시크릿 (Global)** | `GEMINI_API_KEY` (`Settings → Environment → Network secrets` · `generativelanguage.googleapis.com` · Custom Header `x-goog-api-key`, 프로젝트 자동 상속) |
| **실행 주기** | `Scheduled` · **1일 2회 — 매일 오전 9:00 및 오후 9:00 (`GMT+9` / `Asia/Seoul`, 12시간 간격)** |
| **대화 방식** | Remote Automation 기본 실행 (회차마다 새 Remote 대화/실행 이력이 `Automations`에 생성됨) |

---

## 2. Automation Instructions (복사해 붙여넣을 Self-Contained 한국어 프롬프트)

```text
이번 회차(1일 2회 정기 발행)의 `zozero94/survival-protocol` 재난 안전 가이드 자율 발행을 수행하고, 모든 검증을 통과하면 `feat/publish-pr-{XX}` 브랜치에 푸시하고 PR을 생성해 GitHub Actions 자동 검증·머지 및 Cloudflare Workers 프로덕션 배포까지 무인으로 완료하라.

[응답 언어 필수 규칙]
- 모든 진행 상황, 실행 요약, 검수 결과, 오류 안내는 반드시 자연스러운 한국어로 보고하라 (명령어·파일 경로·외국어 번역 데이터 제외).

1. `origin/main` 최신 상태 동기화:
   - 먼저 `git status --short`를 실행해 이전 실행에서 남은 예상치 못한 미커밋 변경이 없는지 확인하라 (오염된 작업 파일이 남아 있으면 임의로 덮어쓰지 말고 한국어로 원인을 보고한 뒤 즉시 중단하라).
   - `git fetch origin && git checkout main && git pull --ff-only origin main`으로 원격 최신 상태를 반영하라.

2. 저장소 내 발행 스킬·규칙·차기 주제 큐 문서 확인:
   - `AGENTS.md`
   - `.agents/skills/publish-protocol/SKILL.md`
   - `.agents/skills/survival-multilingual-translator/SKILL.md`
   - `.agents/skills/sync/SKILL.md`
   - `NEXT_TOPIC_PROMPT.md`

3. 유료 이미지 생성·파일 수정 전 멱등성 확인 (날짜가 아닌 `PR-XX` 번호 기준):
   - `NEXT_TOPIC_PROMPT.md`에서 이번 회차에 발행할 대상 `PR-XX` 번호를 확인하라.
   - `content/protocols/` 디렉터리에 `{XX}-*.json` 파일이 이미 존재하는지 확인하라. 이미 존재하면(이전 회차와 중복 실행 등) 재생성하거나 덮어쓰지 말고 현재 상태를 한국어로 요약한 뒤 정상 종료하라. (같은 날짜라도 `NEXT_TOPIC_PROMPT.md`가 다음 번호 `PR-(XX+1)`로 넘어가 있으면 정상 발행한다.)
   - `gh pr list --state open --head feat/publish-pr-{XX}`로 동일 프로토콜의 열린 PR이 이미 존재하는지도 확인하라. 이미 열린 PR이 있으면 새 PR을 중복 생성하지 말고 현재 PR 상태와 링크를 한국어로 요약한 뒤 정상 종료하라.

4. 단일 프로토콜(`PR-XX`) 전체 `publish-protocol` 파이프라인 실행 (AdSense 에디토리얼 규칙 필수 준수):
   - `npm run gen:image` (`gemini-nano-banana-3`, `--yes --allow-external`)로 10종 시각 에셋을 생성하라:
     - `content/images/pr{XX}-icon.webp` (`1:1`, `resize: 256`, `quality: 86`, `--ref content/images/pr41-icon.webp`)
     - `content/images/pr{XX}-step-01~0N-diagram.webp` (`1:1`, `resize: 800`, `quality: 84`, `--ref content/images/pr01-step-02-diagram.webp`)
     - `content/images/pr{XX}-outcome-diagram.webp` (`16:9`, `resize: 1024`, `quality: 84`, `--ref content/images/pr01-outcome-diagram.webp`)
     - 현장 식별 실사 에셋 4종 `content/images/id-*.jpg` (`4:3`, `resize: 800`, `quality: 85`)
   - 생성된 10장 전체에 대해 반드시 `read_file` 직접 시각 QA를 수행하라 (도면·아이콘 내 텍스트 0자, 청록 원형 번호 핀 `1..N` 1:1 일치, 물리·인체 안전 자세 고증, Track A/B 자재 진정성). 불량 컷만 선택적으로 재생성 후 다시 `read_file`로 검수하라.
   - 폴백 SVG 5종(`content/svgs/pr{XX}-step-01~0N.svg`, `pr{XX}-outcome.svg`)을 `FORBIDDEN_TERMS` 없이 작성하라.
   - 한국어 마스터 `content/protocols/{XX}-{slug}.json` 작성 시 아래 에디토리얼 금지 규칙을 반드시 지켜라:
     - AI 억지 조어(`~ 공학`, `무전력`, `열용량 덩어리화`, `차폐`, `충진`, `적층`, `결속`) 및 영문 대문자 HUD 스탬프(`FIELD SCIENCE`, `MACRO OPTIC`, `TECHNICAL DIAGRAM`, `FATAL //`) 0건.
     - `hudCode`, `hudStatus`, `recommendedGearIds`, `readyMadeKeywords` 필드는 넣지 말 것.
     - `steps[].title`에 `Step 1:` / `1단계:` 접두사 금지, `steps[].actionNote`에 선두 `>` 및 반복 자문자답(`잠깐 ~해도 될까요?`) 금지, `summary`는 자연스러운 2문단(`\n\n`) 줄글로 작성하고 `successRate`에는 임의 `%` 대신 실전 유지 조건 문장을 기재할 것.
     - `fieldSpecs[].scientificName`은 야생 동식물의 실제 2단어 라틴 학명일 때만 기재하고 일반 사물·동작에는 필드 자체를 생략할 것(영어 동작 문장 절대 금지).
     - 본문 내부 링크는 실제 연속 동작상 꼭 필요한 경우에만 편당 `0~2`개 이하 클린 URL(`[텍스트](/protocol-YY)`, `.html` 금지, `materials[].name` 내부 링크 금지)만 사용할 것.
     - `faqs`는 반드시 `{ "question", "causeDiagnostic", "resolution" }` 3키 구조로 2~3개 작성할 것.
   - `content/protocols/locales/` 아래 6개국어 번역 JSON(`en`, `ja`, `es`, `de`, `pt`, `zh-TW`)을 작성하라:
     - `diagramLegend` 1:1 일치, 간결한 `svgLabels`, 동일한 `iconFileName`/`imageFileName`, `FORBIDDEN_TERMS` 0건.
     - `diagramLegend` 단계 표기는 반드시 각 언어로 번역(`en`: `Step 1 · `, `ja`: `手順1 · `, `es`: `Paso 1 · `, `de`: `Schritt 1 · `, `pt`: `Passo 1 · `, `zh-TW`: `步驟1 · `)하여 비한국어 JSON 내 미번역 한글(`[가-힣]`) 0건을 보장하라.
   - 프로그램 자동 감사(`PlainKoreanEditorService`, `PostingReviewService.auditPostingFull`, `ContentEnrichmentService.auditProtocolEnrichment`, `CrossLinkerService.auditCrossLinks`, `SvgAuditService.auditSvgStatic` + `auditMultilingualLabels`)를 실행해 모든 항목을 100% 통과할 때까지 교정하라.

5. 색인·테스트·프로젝트 문서 동기화 (`sync` 연계):
   - `content/knowledge-tree.json`에 신규 `PR-XX`를 반영하라.
   - `tests/04`, `06`, `09`, `10`, `19`, `24`는 `content/protocols/*.json` 개수에 맞춰 프로토콜·HTML·사이트맵·SVG 감사를 동적으로 수행하므로 불필요한 숫자 하드코딩을 넣지 말고, `npm run sync:timestamps && npm run build && npm run typecheck && npm test`로 전수 통과를 확인하라.
   - 검증된 빌드·테스트 수치를 바탕으로 `README.md`와 `PROJECT_SPEC.md`의 현황표·테스트 개수를 최신화하고, Track B 2회 : Track A 1회 주기에 맞춰 `NEXT_TOPIC_PROMPT.md`를 `PR-(XX+1)`로 갱신하라 (`NEXT_TOPIC_PROMPT.md`에도 `~ 공학`, `Step N:` 접두사 금지, 내부 링크 최대 2개 규칙 준수).

6. 최종 검증 게이트 및 PR 기반 무인 자동 배포:
   - `npm run sync:timestamps && npm run build && npm run typecheck && npm test`를 최종 재실행하라.
   - 빌드가 성공하고 `tsc --noEmit` 오류 0건이며 전체 테스트가 100% 통과(`0 fail`)한 경우에만 다음을 실행하라:
     - `.github/` 하위 파일이 수정되지 않았는지 확인하라.
     - `git checkout -b feat/publish-pr-{XX}` 브랜치를 생성하고 변경 파일을 스테이징해 `feat(protocol): publish PR-{XX} ... and sync docs` 형식으로 커밋한 뒤 `git push -u origin feat/publish-pr-{XX}`를 실행하라.
     - `gh pr create --base main --head feat/publish-pr-{XX} --title "feat(protocol): publish PR-{XX} ..." --body "..."`로 non-draft PR을 생성하라.
     - PR이 생성되면 `.github/workflows/auto-merge-protocol.yml`이 독립적으로 `npm run build && npm run typecheck && npm test` 및 Cloudflare `Workers Builds: survival-protocol` 프리뷰 `SUCCESS`를 검증한 뒤 자동으로 `main`에 스쿼시 머지하고 브랜치를 삭제하며, 프로덕션(`survival-protocol.com`) 배포까지 자동 진행됨을 안내하고 생성된 PR URL과 검증 결과를 한국어로 보고하라.
   - 빌드·감사·테스트 중 하나라도 실패하면 절대 푸시하거나 PR을 생성하지 말고, 실패한 명령어와 로그를 한국어로 명확히 요약해 보고하라.
```
