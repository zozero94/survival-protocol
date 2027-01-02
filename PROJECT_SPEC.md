# 재난에서 살아남기 (SURVIVAL PROTOCOL) : 실전 재난 안전 가이드 웹진 & 유튜브 쇼츠 파이프라인

## 1. 프로젝트 개요
- **목적**: 정전·단수·화재·침수·지진·야외 고립 등 갑작스러운 재난 상황에서 가정 내 완제품 비상장비 우선 활용 안내는 물론, 완제품이나 연료가 없을 때 주변 생활 도구와 자연물을 활용해 안전하게 버티고 대처하는 실전 안전 가이드를 읽기 쉬운 에디토리얼 웹진으로 아카이빙하고, 45초 유튜브 쇼츠 대본으로 확장
- **글로벌 다국어 Subdirectory SSG (7대 언어) & 한국어 집중 색인 정책**:
  - `/` (`ko`, 한국어), `/en` (영어), `/ja` (일본어), `/es` (스페인어), `/de` (독일어), `/pt` (포르투갈어), `/zh-tw` (중국어 번체, `hreflang="zh-Hant"`) — 인덱스·63편 가이드·4대 정책 페이지 + 커스텀 `404.html`(`68 × 7 + 1 = 477`종) + 한국어 정적 카테고리 아카이브(`/category/{food,shelter,tools,materials,medicine}`) + 정적 페이지네이션(`/page/2..7`, `/category/{slug}/page/2`) 생성
  - AdSense 승인 전까지 `FOREIGN_LOCALES_INDEXABLE = false` (`src/services/seo.service.ts`)로 6개 외국어 페이지에 `<meta name="robots" content="noindex, follow">`를 적용하고, `sitemap.xml`에는 한국어 73개 URL(홈 1 + 5대 정적 카테고리 5 + 63편 가이드 + 4대 정책)만 제출해 품질 평가에 집중
- **디자인 철학 (Google Stitch `"Korean Safety Editorial System"`, `assets/17016213740634252121`)**:
  - 웜 다크 슬레이트(`#111315` / `#181b20` / `#262b33`) + 앰버(`#f59e0b`) 포인트, 읽기 편한 산세리프 타이포그래피(`line-height: 1.8`, 코딩용 `font-mono` 남용 배제)
  - 상단 글로벌 정적 내비게이션(`GlobalNav.ts`: 5대 카테고리 정적 링크 + 소개 + 문의 + 검색 + 언어 전환) 및 5대 분과별 정적 아카이브·분할 페이지네이션
  - 상세 페이지 하단 액션 바(`StickyActionBar.ts` `#article-action-bar`)는 본문 `<main>` 안쪽 인플로우(in-flow) 배치로 도면 가림 및 앵커 광고 충돌 원천 차단
  - 직관적 가이드 구성 (완성 모습 한눈에 보기 16:9 도면 ➔ 미리 챙겨둘 준비물 ➔ 3~6단계 순서대로 따라 하기 ➔ 반드시 피해야 할 행동 ➔ 자주 묻는 질문)
  - 비번호 독립 문서 체계 (화면 UI 상 `PR-XX` 일련번호 및 영문 HUD 스탬프 전면 배제)
  - 피드 카드 주제별 고유 WebP 아이콘(`pr01~65-icon.webp`) 및 `src/components/icons.ts` Stitch 벡터 아이코노그래피 유지
  - 글로벌 통합 푸터 (`Footer.ts`): 5대 분과 정적 `/category/{slug}` 링크, 운영 안내 4대 링크(비콘텐츠 `/sitemap.xml`·`/manifest.webmanifest`·`/#cat=` 해시 링크 제거)
- **사이트 운영 및 AdSense 규정 4대 페이지 + 커스텀 404 (클린 URL, 광고 스크립트 0건)**:
  - `/about`, `/privacy`, `/terms`, `/contact`, `/404.html`에는 `adsbygoogle.js`를 일절 삽입하지 않음 (`src/render-policy.ts`, `src/render-not-found.ts`)
  - `/about`: 사이트 운영 목적, 개인 독립 운영 안내, 실제 위급 시 우선 확인할 공식 안전 기관 안내(국민재난안전포털·소방청·산림청·질병관리청·대한적십자사·WHO), 비제휴 안내, PWA 오프라인 보존 및 무료 열람·광고 운영 안내
  - `/privacy`: 개인식별정보 최소 수집 원칙, Google AdSense DART 쿠키(`_gads`/`_gpi`) 및 맞춤형 광고 해제, Consent Mode v2 거부 보존/전환, GA4/Firebase 익명 지표, 로컬·세션 스토리지 키·국외 이전 안내, 즉시 삭제(`executeHardPurge()`) 및 운영자 이메일(`zozero94@gmail.com`)
  - `/terms`: 공익 교육 목적 및 광고 기반 무료 공개 원칙, 전문의 진료·119 응급의료 대체 불가 면책, 화재·식물·산림/소방법 준수 의무, 결과 보증 제한("있는 그대로") 및 이용 범위 안내
  - `/contact`: 이메일(`mailto:zozero94@gmail.com`), GitHub Issues 피드백 채널 및 실제 응급 상황 119/112 안내
  - `/404.html`: `wrangler.jsonc` `not_found_handling: "404-page"` 연동, `noindex, follow`, 홈 및 5대 카테고리 복귀 링크 제공
- **제휴 및 내부 링크 절제 정책**:
  - `src/services/affiliate.service.ts`에 `AFFILIATE_ENABLED = false` 마스터 스위치 적용(AdSense 승인 전까지 쿠팡 고지·상품 카드 전면 비노출) 및 키워드 자동 억지 매칭 로직 영구 삭제(향후 수동 `recommendedGearIds`만 허용)
  - 본문 내부 링크는 실제 연속 동작상 꼭 필요한 경우에만 편당 `0~2`개 이하 클린 URL(`/protocol-XX`)로 제한
- **클라이언트 인메모리 초고속 검색 & 런타임 번들 외장화**:
  - `Fuse.js` 및 순수 유니코드 연산 초성 분해 엔진(`hangul.util.ts`) 탑재로 0ms 초고속 반응 속도 구현
  - 외장 번들(`public/assets/search-index.js`, `ui-strings.js`, `protocol-runtime.js`, `feed-runtime.js`, `policy-runtime.js`) 분리로 상세 페이지 인라인 `<script>` ~1.4KB 수준 경량화 및 PWA SW 프리캐시
- **아키텍처**: Content-Driven Layered Component Architecture (22개 테스트 파일 / 16개 스위트 / 300개 단위 테스트 무결성 100% 통과)
- **커뮤니티 & Firebase RTDB 댓글 시스템 (`CommentSection.ts`, `comment.state.ts`, `database.rules.json`)**:
  - 2FA SHA-256 PIN + 기기 시크릿 토큰(`ps_comment_device_token`) 기반 익명 댓글 작성/수정/삭제 및 1회용 `verifiedHash` 원자적 소각
  - 1단계 대댓글 트리, 더보기(`⋯`) 드롭다운 메뉴, 3회 신고 자동 블라인드, 오프라인 대기열(`pendingCreates`) 동기화
  - 클라이언트 및 `database.rules.json` 서버 2중 스팸/URL/광고 차단, 정규식 ID 검증(`c_[0-9]+_[a-z0-9]+`), 7개국어 1-클릭 인라인 번역(Google GTX + MyMemory 폴백)
- **주제 검증 및 문체 감수 철학**:
  - 듀얼 트랙 생존 고증 + 완제품 대체 호환(Ready-Made Alternative) 원칙 (Track A: 순수 자연물 원시 공학 / Track B: 도시 생활 폐자재 업사이클링 공학 + 가정 내 완제품 장비 우선 활용 안내 및 고갈 시 DIY 대체 제작)
  - 초등학생(11~13세) 눈높이 직관성 & 가독성 100% 보장 (`plain-korean-editor` 에이전트 & `PlainKoreanEditorService` 파이프라인 탑재)
    - 직관적 1줄 제목 규격(`[문제/상황] + [해결 행동] ~법`, 15~28자 권장 / 최대 35자, 재료 나열·괄호 부제·장식어 금지, 7개국어 일괄 동기화)
    - 난해한 학술·전문 용어(다공성, 흡착, 비등 멸균, 플러싱 등) 전면 배제 및 일상 친화 구어체 표준화
    - 숫자에 신체 감각 비유 병기(콩알 크기, 손가락 두~네 마디 높이 등) 및 직관적 이유 즉시 제시
  - **5대 심층 포스팅 품질 리뷰 (`PostingReviewService` & `posting-quality-auditor`)**:
    - ① 야전 안전 & 오남용 Red-Team 심사, ② 자·저울·타이머 없는 무도구 신체·오감 재현성 검증, ③ 구글 검색엔진 E-E-A-T · SSOT 5대 카테고리(`PROTOCOL_CATEGORIES`) · HowTo 구조화 데이터 정합성, ④ 6대 언어 생태계 대응 현지화 검수, ⑤ 법무 및 Google Publisher/AdSense 유해물·유독가스 경고 정책 감사
  - 매듭(Knot) 주제 영구 배제 (정적 도면의 야전 혼선 방지 및 직관적 물리 공학 중심 편성)
  - 가변 3~6단계 세부 공학 체계 및 16:9 와이드 완성 결과도(Outcome) 기본 탑재
  - **방안 A+ 넘버링 테크니컬 WebP 도면 + 7개국어 HTML 원형 범례 표준** (`StepCard.ts` / `OutcomePreview.ts` `renderDiagramLegendHtml`, `locale.state.ts` `data-svg-legend-*`, 이미지 내 텍스트 0자 원칙) + 3D 실물 식별 에셋(`id-*.jpg`) + 레거시 SVG 폴백 하위 호환
  - 실질 콘텐츠 SHA-256 지문 기반 타임스탬프 영속화 엔진 (`npm run sync:timestamps`)

## 2. 연동 아키텍처 & 데이터 흐름
```mermaid
flowchart TD
    subgraph Tier1["1. 두뇌 & 기획 (AGY Argon + Image Generator Option A+ + Plain Korean Editor)"]
        A[Antigravity 메인 에이전트<br/>Argon 심층 추론 고증 기획] --> IMG[npm run gen:image · Nano Banana 3 + cwebp<br/>Option A+ 넘버링 .webp 도면 & 3D 실물 에셋]
        A --> EDT[plain-korean-editor & posting-quality-auditor<br/>테크니컬 라이팅 + 5대 포스팅 품질 심사]
        A -. 보조/폴백 .-> B[Antigravity image-generator / Stitch SVG<br/>단발 시안 · 레거시 폴백]
        IMG --> QA[read_file 전수 시각 QA<br/>Zero-Words · 번호 핀 1:1 · 고증 검수]
        QA & B & EDT --> D[Content Layer 저장<br/>JSON + WebP/Images + SVGs + 지식 트리]
        D --> E[Stitch MCP edit_screens<br/>UI 변경 시 화면 1:1 양방향 동기화]
    end

    subgraph Tier2["2. 컴파일 & 검색 인덱싱 (Gemini Model Resolver + Fuse.js)"]
        D --> F[GeminiModelResolverService<br/>최신 Flash 무과금 6개국 병렬 번역]
        F --> G[7대 다국어 데이터셋<br/>content/protocols/locales/]
        G --> H[renderCanonicalProtocolPage & renderIndexPage<br/>7개국어 Subdirectory SSG 컴파일]
        G --> I[ShortsService<br/>45초 글로벌 쇼츠 대본]
        G --> SRCH[SearchService.buildSlimIndex<br/>7개국어 슬림 인덱스 압축]
        SRCH --> SIDX[public/assets/search-index.js & fuse.basic.min.js]
        H --> J[public/*.html + public/category/* + public/page/* + public/404.html<br/>핵심 477종 SSG · 전체 582종 정적 아카이브/페이지네이션]
        H & SIDX --> K[public/sw.js 91개 스마트 프리캐시 & 한국어 73 URL sitemap.xml]
    end

    subgraph Tier3["3. 자동 배포 & 엣지 라우팅 (Cloudflare Workers Static Assets)"]
        J & K --> O[Git Commit & Push<br/>origin/main]
        O --> WB[Cloudflare Workers Builds<br/>npm run build & npx wrangler deploy]
        WB --> P[Cloudflare Edge + worker/index.ts<br/>survival-protocol.com · ?lang=→/lang · /zh-TW→/zh-tw · www/07·08 301]
    end
```

## 3. 핵심 디렉토리 구조
```text
primitive-survival/
├── content/                     # [Content Layer] 순수 데이터
│   ├── protocols/               # 개별 생존 교범 마스터 JSON (PR-01 ~ PR-65 중 63편, PR-07·PR-08 제외)
│   │   └── locales/             # 6대 타겟 언어 번역 JSON (en, ja, es, de, pt, zh-TW)
│   ├── images/                  # Option A+ 넘버링 .webp 도면(pr01~06·09~65-*-diagram.webp 315종 등 PR-01~06·09~65 전편 63/63 100% 전환), 주제별 고유 카드 아이콘(pr01~06·09~65-icon.webp 전편 63/63 100% 전환) & 3D 실물/식생 식별 에셋(총 590종, og-default.jpg 포함)
│   ├── assets/                  # PWA 래스터 아이콘 (icon-192.png, icon-512.png)
│   ├── affiliates/              # 한국어(`ko`) 전용 비상용품 제휴 카탈로그 (`coupang-ko.json` 16종 + 다이나믹 배너 설정)
│   ├── svgs/                    # 레거시/폴백 공용 벡터 기술 도면 (344개 SVG 도면, 활성 감사 315종: 스텝 252 + 결과 63, 보존 29종)
│   └── knowledge-tree.json      # 문명 복원 지식 그래프 (6대 핵심 분과/도메인/티어)
├── src/
│   ├── types/                   # [Type Layer] TypeScript 엄격 규격 단일 SSOT
│   ├── site.config.ts           # 사이트 메타데이터, AdSense, PWA, Firebase 경로 설정
│   ├── i18n/                    # [i18n Layer] 7대 언어 사전 및 무상태 판별 엔진
│   ├── components/              # [Presentational Layer] 순수 UI 컴포넌트
│   │   ├── icons.ts             # Stitch 브랜드 엠블럼 & 5대 카테고리 SVG 아이코노그래피 SSOT
│   │   ├── layout/              # GlobalNav, Header, LanguageSwitcher, StickyActionBar(in-flow), SearchModal, CrosslinkPopover, Footer
│   │   ├── feed/                # FeedHeader, QuickScenarioHub, ProtocolCard, Pagination, SortControl
│   │   └── protocol/            # HeroSection, OutcomePreview, Checklist, StepCard, FatalWarning, FaqSection, KoreanAffiliateGear, ReferenceSafetySection, RelatedProtocols, CommentSection
│   ├── content/                 # category-meta.ts (5대 정적 카테고리 메타), protocol-faqs.ts (전편 FAQ)
│   ├── state/                   # [State Layer] 외장 런타임 번들(`runtime-bundles.ts`) + 상태 모듈
│   │   ├── search.state.ts      # Fuse.js 인스턴스 싱글톤 캐시, 카테고리 필터 칩, IME 방어, 키보드 단축키 런타임
│   │   ├── feed.state.ts        # 정적 아카이브 5종 정렬 컨트롤(Popover/focusgroup) 및 feed-catalog-*.json 지연 로드·페이징 상태 관리
│   │   ├── locale.state.ts      # 7개국어 Subdirectory 경로 라우팅 및 언어 드롭다운 상태 관리 엔진
│   │   ├── crosslink.state.ts   # a[data-proto="crosslink"] 호버 프리뷰 싱글톤 HUD 팝오버 런타임
│   │   ├── comment.state.ts     # Firebase RTDB 2FA 댓글·1단 대댓글·스팸 차단·1-클릭 번역 런타임
│   │   ├── theme.state.ts       # 다크/라이트 테마 토글 및 로컬 스토리지 동기화
│   │   ├── checklist.state.ts   # 체크리스트 카운터 및 진행률 실시간 연산
│   │   ├── pwa.state.ts         # Service Worker 등록 및 오프라인 배너 런타임
│   │   └── firebase.state.ts    # Firebase Realtime Database 조회수/확인 텔레메트리 점진적 향상 스크립트
│   ├── services/                # [Service Layer] 
│   │   ├── search.service.ts    # 슬림 인덱스 빌드, Fuse 퍼지 검색, 택티컬 하이라이팅
│   │   ├── affiliate.service.ts # 한국어(`ko`) 전용 비상용품 자동 매칭, 제휴 URL/배너 검증 및 비한국어 격리 엔진
│   │   ├── posting-review.service.ts # 5대 심층 포스팅 품질 감수 엔진 (안전, 무도구 재현성, SEO, 글로벌 현지화, 법무/정책)
│   │   ├── content-enrichment.service.ts # 문맥 하이퍼텍스트 크로스링커 & 콘텐츠/벡터/실사 보강 감수 엔진
│   │   ├── gemini-model-resolver.service.ts # Gemini 최신 텍스트·이미지(Nano Banana 3)·TTS 동적 리졸버 (pageSize=1000/nextPageToken, 키별 12h 캐시)
│   │   ├── image-generator.service.ts # Gemini/Imagen 이미지 생성 서비스 (레퍼런스 첨부, imageSize, Retry-After/데드라인 재시도, 안전 차단 검증)
│   │   ├── pwa.service.ts       # 결정론적 Service Worker 캐시 해시 생성
│   │   ├── svg-audit.service.ts # 5중 루프 가드 & 바운딩박스/텍스트 충돌 감사기
│   │   ├── svg-design-auditor.service.ts # 기계공학 유클리드 좌표 공차 & 멀티모달 비전 감수기
│   │   ├── svg-generator.service.ts # Gemini SVG 합성 및 폴백 생성기
│   │   ├── protocol-generator.service.ts # 3-Wave 병렬 발행, 고증 검증 및 눈높이 감수 연동
│   │   ├── plain-korean-editor.service.ts # 초등학생 눈높이 문체 감수 및 난해어 자동 교정기
│   │   ├── shorts.service.ts    # 45초 글로벌 유튜브 쇼츠 대본 및 SRT 생성기
│   │   ├── tts.service.ts       # 쇼츠용 다국어 TTS 음성 합성 및 캐시 서비스
│   │   ├── deploy.service.ts    # Git 커밋 & 푸시 자동화
│   │   ├── seo.service.ts       # 사이트맵, 7개국어 RSS 2.0, robots.txt, Schema.org, 네이버·구글 인증 메타
│   │   └── topic-curator.service.ts # 차기 유망 주제 큐레이터
│   ├── utils/
│   │   ├── hangul.util.ts       # 유니코드 초성 분해(0.0001ms), NFD 호환 정규화 유틸
│   │   ├── sanitize.util.ts     # HTML XSS 이스케이프 및 문자열 정제 유틸
│   │   ├── svg-renderer.ts      # 고해상도 SVG-to-PNG 렌더링 유틸
│   │   └── protocol-timestamp.ts # Git 커밋 및 실질 콘텐츠 SHA-256 해시 기반 타임스탬프 동기화 유틸
│   ├── policy-content.ts        # 다크 브루탈리즘 4대 정책 페이지 원시 본문 마크업
│   ├── render-policy.ts         # Google AdSense 4대 규정 페이지(About, Privacy, Terms, Contact, 광고 스크립트 0건) 정적 컴파일러
│   ├── render-not-found.ts      # 커스텀 404.html 정적 컴파일러 (noindex, follow, 카테고리 복귀 링크)
│   ├── render.ts                # 상세 교범 정규 웹 페이지 컴파일러
│   ├── render-index.ts          # 정적 분할 홈 피드(/page/2..7) 및 5대 카테고리 아카이브(/category/*) 컴파일러
│   └── pipeline.ts              # 전체 빌드 파이프라인
├── database.rules.json          # Firebase RTDB 보안 규칙 (조회수/좋아요, 댓글 2FA PIN 검증·검증 토큰 소각, 스팸 차단)
├── wrangler.jsonc               # Cloudflare Workers Static Assets 설정 (drop-trailing-slash, not_found_handling: 404-page, run_worker_first)
├── worker/                      # [Edge Layer] Cloudflare Worker 진입점
│   └── index.ts                 # www→apex 301, PR-07/08 전 언어 301, /?cat=·/?page=·?lang= 정규화, 보안/PWA/RSS 헤더
├── public/                # [Build Artifacts] 최종 배포 번들 (핵심 HTML 477종 · 전체 582종: 정적 /category/*·/page/*, rss.xml 7종, assets/{tailwind.min.css,search-index.js,ui-strings.js,protocol-runtime.js,feed-runtime.js,policy-runtime.js}, sw.js)
├── tests/                 # [Quality Audit] 22개 테스트 파일 / 16개 스위트 / 300개 테스트 (전수 PASS)
├── scripts/               # [CLI Scripts] generate-image.ts, sync-timestamps.ts, audit-svg-design.ts, submit-indexnow.ts, sync-coupang.ts, serve.ts
└── shorts/                # 생성된 45초 쇼츠 대본
```

## 4. 품질 및 검수 규격
1. **Option A+ 도면 시각 QA 및 레거시 정적 에셋 검수 (`read_file` · `SvgAuditService` · `06_feed_pagination.test.ts`)**:
   - **Option A+ 시각 QA (신규/전환 표준)**: `npm run gen:image` (`gemini-nano-banana-3` + 자동 `cwebp` 800px/1024px 압축, 보조 폴백 `image-generator`)로 생성된 모든 `.jpg`/`.webp` 도면에 대해 `read_file` 직접 시각 검수 필수 (이미지 내 텍스트·단위 0자, 청록 원형 숫자 핀 `1..N` ↔ 하단 `diagramLegend` / `svgLabels` 1:1 매칭, Track A/B 고증 위반 0건).
   - **7개국어 HTML 범례 핫스왑 바인딩**: `StepCard.ts` · `OutcomePreview.ts` (`renderDiagramLegendHtml`)와 `locale.state.ts` 간 `data-svg-legend-*` 1:1 일치 및 `tests/06_feed_pagination.test.ts` 미바인딩 한글 0건 검증.
   - **레거시 SVG 하위 호환 검수**: 보존/폴백 SVG 도면(344종, 활성 감사 315종)에 대해 `BOUNDARY_CLIP`/`TEXT_OVERLAP`/`TEXT_CORRUPTION` 100점 통과 및 7개국어 `<text>` 개수 일치 유지.
2. **수석 기계공학 벡터 축 및 비전 감수 (SvgDesignAuditorService & `svg-design-auditor`)**:
   - 기계공학 유클리드 기하학 공차 검증: 상단 힌지 결합 이격 거리 $\le 2.0\text{px}$, 하단 걸림턱 결합 이격 거리 $\le 2.0\text{px}$, 빗장대 지지각 $45^\circ \pm 5^\circ$.
   - 고해상도(1000px) SVG-to-PNG 렌더링 기반 제미나이 멀티모달 비전 정밀 감수 및 자가 치유(Self-Healing) 좌표 교정.
   - 전용 독립 실행 CLI 제공: `npm run audit:svg-design [protocolId]`.
3. **전문 테크니컬 라이팅, 인라인 크로스링킹 & 콘텐츠 심층 보강 감수 (`PlainKoreanEditorService`, `PostingReviewService`, `CrossLinkerService`, `ContentEnrichmentService`)**:
   - 유아어/동화풍 표현(Fluff) 및 난해한 학술 용어(Jargon) 동시 100% 배제.
   - 1문장 1행동 번호형 액션 체크리스트(`01`, `02`) 및 핵심 수치 하이라이팅(`#fde68a`, `#ffffff`) 규격화.
   - **문맥 하이퍼텍스트 상호 링킹 (`protocol-cross-linker` / `CrossLinkerService`)**: 본문, 준비물, 요약문(`summary`) 및 야전 FAQ(`FaqSection.ts`, `locale.state.ts`) 설명 도중 연관된 다른 프로토콜(예: 송진 채취 시 `[돌칼이나 돌도끼](/protocol-04)`, 경화제 `[참나무 숯가루](/protocol-09)`, 돌도끼 결속 시 `[야생 칡덩굴 밧줄](/protocol-05)`, 부목 완충재 `[부드러운 천연 가죽](/protocol-17)`)을 찾아 인라인 하이퍼텍스트 배지(`↗`)로 즉시 이동 가능하게 연결.
   - **콘텐츠 깊이·벡터 밀도·실사 도감 보강 감수 (`content-enrichment-auditor` / `ContentEnrichmentService`)**: 내용의 의미성과 쉬운 인과 설명 여부 검수, 스텝별 벡터 도면 밀도 가감(`NEEDS_EXTRA_VECTOR` 추가 요청 vs `OVERDONE_PRUNE_CANDIDATE` 과잉 감축), 그리고 헷갈리는 수종/자재에 대한 실사 도감(`FieldIdentificationSpec`) 보강 판정.
   - **5대 심층 포스팅 리뷰 통과 (`posting-quality-auditor`)**: ① 야전 안전 Red-Team 심사, ② 무도구 신체·오감 재현성 검증, ③ 구글 검색엔진 E-E-A-T · SSOT 5대 카테고리(`PROTOCOL_CATEGORIES`) · HowTo 구조화 데이터 정합성, ④ 6대 언어 생태계 현지화 검수, ⑤ 법무 및 AdSense 정책 감사 (`tests/16_posting_review_engine.test.ts`).
4. **타임스탬프 및 콘텐츠 해시 정밀 동기화 (`protocol-timestamp.ts`)**:
   - 실질 콘텐츠 SHA-256 지문 기반으로 SVG/이미지/텍스트 변경 시에만 `updatedAt`이 갱신되는 멱등성 보장 (`npm run sync:timestamps`).
5. **클라이언트 인메모리 검색 엔진 무결성 (`search.service.ts`, `search.state.ts`)**:
   - 50회 연속 검색 시 평균 5ms 이내의 서브 밀리초 고속 탐색 및 0건 누락 보장.
   - 한글 음절(NFC) 및 자소 분리(NFD) 입력에 대한 초성 분해/판별 100% 호환.
   - XSS 방어(HTML 태그 이스케이프) 및 외장 인덱스 번들(`search-index.js`) SW 사전 캐시 정합성.
6. **PWA 오프라인 생존성 (`SW_TEMPLATE_REVISION = 14`)**:
   - 한국어 기본 정적 HTML 68종(`/`, `/protocol-XX`, 정책 4종), 5대 카테고리 아카이브(`/category/*`), 6개 외국어 루트(`/en`, `/ja`, `/es`, `/de`, `/pt`, `/zh-tw`), 자체 호스팅 스타일시트(`tailwind.min.css`), 외장 런타임 번들 3종(`protocol-runtime.js`, `feed-runtime.js`, `policy-runtime.js`), 검색 인덱스(`search-index.js`), UI 사전(`ui-strings.js`), `fuse.basic.min.js` 및 PWA 아이콘 등 **91개 경로**를 사전 캐시하고, 방문한 외국어 페이지와 `.webp`·`id-*.jpg`·SVG 도면은 런타임 Cache-First 온디맨드 캐시로 영구 보존합니다(`survival-{hash}`).
7. **고효율 하이브리드 경제성**:
   - Cloudflare Workers Static Assets 무료 플랜(정적 에셋 요청 무과금 CDN) + AGY 스튜디오 + `.env` `GEMINI_API_KEY` Nano Banana 3 저비용 종량제(~$0.034/장)로 운영비 최소화.

## 5. 전담 자동화 스킬 (Antigravity Skills)
1. **`publish-protocol` (방안 A+ 넘버링 도면 기반 신규 포스팅 자율 발행 통합 스킬)**:
   - 기획 ➔ 원시/폐자재 고증 ➔ 읽기 쉬운 자연스러운 한국어 3~6단계 본문 작성(AI 조어·가짜 영문 학명·`Step N:`·`>` 0건, 내부 링크 최대 2개) ➔ 방안 A+ 다크 테크니컬 넘버링 `.webp` 도면(`npm run gen:image` · Nano Banana 3 + `cwebp` 및 `read_file` 시각 QA) 및 3D 실물 식별 에셋 ➔ 7개국어 원형 HTML 범례(`diagramLegend` · `data-svg-legend-*`) & 6대 글로벌 언어 현지화 ➔ 5대 품질 심사 ➔ 7개국어 Subdirectory SSG 정적 빌드/PWA 캐시 & 300개 테스트 검증 ➔ **마지막 `sync` 스킬 연계**까지 원스톱 완결 (레거시 SVG 폴백 하위 호환).
2. **`survival-multilingual-translator` (6대 글로벌 언어 병렬 현지화 스킬)**:
   - `en`, `ja`, `es`, `de`, `pt`, `zh-TW` 전문 통역 에이전트 병렬 가동, 단일 언어 중립 `imageFileName` 유지 및 `diagramLegend` 1:1 넘버링 인덱스 동기화, 유튜브 쇼츠 45초 대본 현지화.
3. **`sync` (프로젝트 문서 정합성 동기화 스킬)**:
   - 실제 코드베이스(Option A+ 도면 전환율, 테스트 수치 포함)와 프로젝트 문서(`PROJECT_SPEC.md`, `README.md`, `AGENTS.md`, `NEXT_TOPIC_PROMPT.md`) 간 괴리 전수 감사 및 Git 단일 진실 공급원 정합성 유지.

