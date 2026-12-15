# Antigravity Remote Automation 설정 가이드 (매일 자동 발행 · Reuse Conversation)

이 문서는 로컬 맥북 전원 여부와 무관하게 **Antigravity Remote(웹/클라우드) Automation**에서 `zozero94/survival-protocol` 저장소의 일일 생존 프로토콜을 자동 발행·검수·빌드·푸시(`origin/main` ➔ Cloudflare Workers 자동 배포)하기 위한 표준 구성 명세입니다.

---

## 1. Remote Automation 등록 제원 (`antigravity.google.com`)

| 항목 | 설정 값 |
|---|---|
| **대상 저장소** | `zozero94/survival-protocol` (`main` 브랜치, Push 권한 연결 필수) |
| **환경 셋업** | `.agents/environment.json` 자동 인식 (`npm ci` + `webp` 설치 시도 + `sharp` 내장 WebP 폴백) |
| **환경 변수 (Secret)** | `GEMINI_API_KEY` (Antigravity Remote Settings → Environment / Network Secrets에 등록) |
| **실행 주기** | 매일 1회 — `CRON_TZ=Asia/Seoul 0 9 * * *` (원하는 한국 시각으로 변경 가능) |
| **대화 방식** | **Reuse conversation** (`--reuse-conversation`, 같은 대화에 매일 실행 로그·이력을 누적) |

---

## 2. Automation Instructions (복사해 붙여넣을 Self-Contained 프롬프트)

```text
Execute today's autonomous daily protocol publication for `zozero94/survival-protocol` and deploy cleanly to `origin/main` (which triggers Cloudflare Workers Builds).

1. Sync cleanly with `origin/main` first (critical because this automation uses Reuse conversation across daily runs):
   - Run `git status --short` and confirm there are no stale uncommitted edits from an interrupted run (if unexpected dirty files remain from a failed prior run, reset/clean or report clearly and stop without overwriting unrelated history).
   - Run `git fetch origin && git checkout main && git pull --ff-only origin main`.

2. Read the workflow specs and next queued topic inside the repo:
   - `.agents/skills/publish-protocol/SKILL.md`
   - `.agents/skills/survival-multilingual-translator/SKILL.md`
   - `.agents/skills/sync/SKILL.md`
   - `NEXT_TOPIC_PROMPT.md`

3. Idempotency check before generating paid images or files:
   - Parse the target `PR-XX` number from `NEXT_TOPIC_PROMPT.md`.
   - Check `content/protocols/` to confirm `{XX}-*.json` does NOT already exist. If it already exists (e.g., duplicate trigger on the same day), do NOT regenerate or overwrite—summarize the status and finish cleanly.

4. Execute the full `publish-protocol` pipeline for that single protocol (`PR-XX`):
   - Generate all 10 visual assets via `npm run gen:image` (`gemini-nano-banana-3`, `--yes --allow-external`):
     - `content/images/pr{XX}-icon.webp` (`1:1`, `resize: 256`, `quality: 86`, `--ref content/images/pr41-icon.webp`)
     - `content/images/pr{XX}-step-01~0N-diagram.webp` (`1:1`, `resize: 800`, `quality: 84`, `--ref content/images/pr01-step-02-diagram.webp`)
     - `content/images/pr{XX}-outcome-diagram.webp` (`16:9`, `resize: 1024`, `quality: 84`, `--ref content/images/pr01-outcome-diagram.webp`)
     - 4 field spec macro photos `content/images/id-*.jpg` (`4:3`, `resize: 800`, `quality: 85`)
   - Perform mandatory `read_file` visual QA on ALL 10 generated images (Zero-Words on diagrams/icon, exact cyan badge numbering `1..N`, accurate physical/anatomical safety posture, Track A/B authenticity). Selectively overwrite only defective cuts and re-inspect with `read_file`.
   - Create 5 fallback SVGs (`content/svgs/pr{XX}-step-01~0N.svg` + `pr{XX}-outcome.svg`) free of `FORBIDDEN_TERMS`.
   - Write Korean master `content/protocols/{XX}-{slug}.json` (plain Korean, body scales + sensory milestones, Ready-Made Alternative first, inline clean crosslinks).
   - Write all 6 localized JSONs (`en`, `ja`, `es`, `de`, `pt`, `zh-TW`) under `content/protocols/locales/` with 1:1 `diagramLegend`, concise `svgLabels`, identical `iconFileName`/`imageFileName`, 0 Hangul, and zero `FORBIDDEN_TERMS`.
   - Run programmatic audits (`PlainKoreanEditorService`, `PostingReviewService.auditPostingFull`, `ContentEnrichmentService.auditProtocolEnrichment`, `SvgAuditService.auditSvgStatic` + `auditMultilingualLabels`) and fix until 100/100 across all audits.

5. Update indexes, tests, and docs (`sync` skill chaining):
   - Update `content/knowledge-tree.json`.
   - Update count assertions and add Option A+ / SVG checks for `PR-XX` in `tests/04_html_render_integrity.test.ts`, `tests/06_feed_pagination.test.ts`, `tests/10_svg_audit_loop.test.ts`, `tests/19_policy_pages_compliance.test.ts`.
   - Run `npm run sync:timestamps && npm run build && npm run typecheck && npm test`.
   - Update `README.md` and `PROJECT_SPEC.md` with the exact verified build/test counts and new protocol table row, and advance `NEXT_TOPIC_PROMPT.md` cleanly to `PR-(XX+1)` following the 2:1 Track B / Track A rotation.

6. Final verification gate & auto-deploy push:
   - Re-run `npm run sync:timestamps && npm run build && npm run typecheck && npm test`.
   - ONLY IF build succeeds, `tsc --noEmit` reports 0 errors, and 100% of tests pass (`0 fail`):
     - Stage the changed files, commit with `feat(protocol): publish PR-{XX} ... and sync docs`, and push `git push origin main`.
   - If ANY build, audit, or test step fails, do NOT push; leave details clearly in this reused conversation thread so the next inspection can resume cleanly.
```
