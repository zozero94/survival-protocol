# 🤖 [SURVIVAL PROTOCOL // AGENT SYSTEM CONTEXT & NAVIGATION GUIDE]
> 본 프로젝트(`survival-protocol`)에 참여하는 모든 AI 에이전트는 작업 시작 시 본 문서를 우선 참조하여 아키텍처와 제약을 파악하십시오.

---

## 🧭 1. 프로젝트 개요 & 기술 스택
- **사이트명**: 재난에서 살아남기 (`survival-protocol.com`)
- **미션**: 정전·단수·화재·침수·야외 고립 상황에서 주변 생활 도구와 자연물을 활용해 생명을 지키는 실전 재난 안전 가이드를 읽기 쉬운 에디토리얼 웹진 형태로 아카이빙.
- **기술 스택**: TypeScript (ESM, `--experimental-strip-types`), Cloudflare Workers Static Assets (`wrangler.jsonc` + `worker/index.ts`), PWA (완전 오프라인 캐시), Fuse.js (초성 검색), Tailwind CSS + Google Stitch `"Korean Safety Editorial System"` (`projectId: 13694637465817419411`, `designSystemId: assets/17016213740634252121`).
- **글로벌 7대 다국어 (Subdirectory SSG)**: `ko` (SSOT, `/`), `en` (`/en`), `ja` (`/ja`), `es` (`/es`), `de` (`/de`), `pt` (`/pt`), `zh-TW` (`/zh-tw`, `hreflang="zh-Hant"`), 단일 홉 301 정규화. (AdSense 승인 전까지 `FOREIGN_LOCALES_INDEXABLE = false`로 6개 외국어는 `noindex, follow` 및 `sitemap.xml` 제외, 한국어 66개 URL 집중 색인)

---

## 🗺️ 2. 핵심 파일 및 단일 진실 공급원 (SSOT) 맵

| 역할 / 성격 | 파일 경로 | 설명 |
|:---|:---|:---|
| **지식 그래프 트리** | [content/knowledge-tree.json](content/knowledge-tree.json) | 6대 도메인(WATER, FIRE, SHELTER, TOOLS, FOOD, MEDICINE) 및 프로토콜 ID 색인 |
| **전체 기술 명세서** | [PROJECT_SPEC.md](PROJECT_SPEC.md) | 아키텍처, 5대 품질 심사 체계, 5대 카테고리 규격, 코딩 컨벤션 |
| **차기 작업 큐** | [NEXT_TOPIC_PROMPT.md](NEXT_TOPIC_PROMPT.md) | 차기 프로토콜 기획서 및 프롬프트 |
| **전체 배포 인덱스** | [README.md](README.md) | 프로토콜 발행 현황표 및 카테고리 색인 |
| **사이트 메타 & 환경** | [src/site.config.ts](src/site.config.ts) | 도메인, PWA 경로, AdSense, Firebase 설정 |
| **타입 인터페이스** | [src/types/protocol.types.ts](src/types/protocol.types.ts) | `Protocol`, `ProtocolStep`, `MaterialItem` 등 강타입 SSOT |
| **다국어 사전** | [src/i18n/ui-strings.ts](src/i18n/ui-strings.ts) | 7개국어 UI 텍스트 사전 (`UI_STRINGS`) |
| **Cloudflare 라우팅** | [wrangler.jsonc](wrangler.jsonc), [worker/index.ts](worker/index.ts) | Workers Static Assets 설정, 언어별 단일 홉 301 정규화 |
| **이미지 생성 CLI** | [scripts/generate-image.ts](scripts/generate-image.ts) | `.env` `GEMINI_API_KEY` 기반 `gemini-nano-banana-3` 생성 + `cwebp` 압축 (`npm run gen:image`) |

---

## ⚙️ 3. 필수 명령어

```bash
git pull --ff-only origin main   # 작업 시작 전 원격 최신 동기화
npm install                      # 의존성 설치
npm test                         # 전수 단위/통합 테스트
npm run typecheck                # TypeScript 컴파일 검사 (src/, scripts/, worker/)
npm run build                    # 정적 웹진 컴파일 & PWA 오프라인 캐시 빌드 (public/)
npm run sync:timestamps          # 콘텐츠 SHA-256 해시 및 타임스탬프 동기화
npm run audit:svg-design         # 레거시 SVG 정적 감사
npm run gen:image -- --help      # Option A+ 도면/실사 이미지 생성 CLI
```

---

## 🚫 4. 절대 준수 규칙 (Hard Constraints)

1. **작업 시작 전 원격 최신 동기화**: 기능 개발·포스팅 착수 전 반드시 `git pull --ff-only origin main`으로 최신 상태를 반영하십시오.
2. **내부 링크 클린 URL 준수**: 본문 크로스링크는 반드시 `[텍스트](/protocol-XX)` 형식을 사용하고 `.html` 확장자를 붙이지 마십시오.
3. **5대 SSOT 카테고리 강타입 준수**: `FOOD`, `SHELTER`, `TOOLS`, `MATERIALS`, `MEDICINE` 외 임의 카테고리는 허용되지 않습니다.
4. **신규 프로토콜 발행·도면·문체·서브에이전트 절차 분리**: 포스팅 발행(매듭 제외, 초등학생 눈높이·무도구 원칙, 완제품 우선, 방안 A+ 도면/`diagramLegend`, 폴더 네이밍, 7개국어 번역)과 전문 서브에이전트(`.agents/agents/`) 호출 규칙은 [.agents/skills/publish-protocol/SKILL.md](.agents/skills/publish-protocol/SKILL.md) 및 [PROJECT_SPEC.md](PROJECT_SPEC.md)를 따릅니다.
5. **한국어 응답 원칙**: 모든 에이전트 대화, 진행 요약, 검수 보고, 자동화 실행 결과 및 오류 안내는 반드시 자연스러운 한국어로 작성하십시오 (명령어·코드·파일 경로·다국어 번역 산출물 제외).
6. **Stitch MCP 1:1 디자인 원칙**: UI 레이아웃과 스타일은 자의적 코딩 대신 반드시 Google Stitch MCP(`src/config.ts`의 `projectId` / `designSystemId`)에서 화면을 수령·검수한 뒤 컴포넌트에 1:1 반영하십시오.
7. **자연스러운 에디토리얼 문체 & 링크 절제 원칙**: AI 조어(`~ 공학`, `무전력`, `차폐`, `충진`, `적층`, `결속`), 가짜 영문 `scientificName`, `Step N:` 중복 접두사, 선두 `>` 문자, 근거 없는 외부 링크를 금지합니다. 본문 내부 링크는 실제 연속 동작상 꼭 필요한 경우에만 편당 `0~2`개 이하로 제한하며, 쿠팡 제휴는 AdSense 승인 전까지 `AFFILIATE_ENABLED = false`를 유지합니다.
