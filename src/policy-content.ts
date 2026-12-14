/**
 * [Policy Content Layer]
 * 4대 운영 안내 및 정책 페이지 정적 HTML 본문 (About, Privacy, Terms, Contact).
 */

export const ABOUT_MAIN_CONTENT = `
<main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-10 flex-1 space-y-8 sm:space-y-10">

  <!-- 히어로 헤더 카드 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2d2d2d]">
      <div class="inline-flex items-center gap-2 font-mono text-[11px] bg-[#141414] border border-[#333333] text-[#fde68a] px-2.5 py-1">
        <span aria-hidden="true" class="w-1.5 h-1.5 bg-emerald-400"></span>
        <span>재난 대비 생존 가이드 소개</span>
      </div>
      <span class="font-mono text-[11px] text-neutral-400">
        무료 열람 · 오프라인 지원
      </span>
    </div>

    <div class="space-y-3">
      <h1 class="font-headline text-headline-xl text-white font-bold tracking-tight">
        사이트 소개 및 이용 안내
      </h1>
      <p class="font-body text-body-md text-neutral-300 leading-relaxed max-w-3xl">
        정전·단수·통신 두절 같은 비상 상황에 대비해 생활 속 도구와 자연물 활용 원리를 정리해 둔 개인 운영 재난 대비 가이드입니다.
        회원가입 없이 누구나 무료로 읽고, 필요할 때 인쇄하거나 오프라인으로 저장해 둘 수 있도록 구성했습니다.
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#2a2a2a]">
      <div class="bg-[#131313] border border-[#2d2d2d] p-3.5 space-y-1">
        <div class="font-mono text-[11px] text-neutral-400">운영 성격</div>
        <div class="font-mono text-sm font-bold text-white">개인 독립 운영 사이트</div>
        <p class="text-xs text-neutral-400 leading-relaxed">특정 기관과 무관한 재난 대비 참고 교육 자료</p>
      </div>
      <div class="bg-[#131313] border border-[#2d2d2d] p-3.5 space-y-1">
        <div class="font-mono text-[11px] text-neutral-400">오프라인 열람</div>
        <div class="font-mono text-sm font-bold text-white">브라우저 자동 저장 지원</div>
        <p class="text-xs text-neutral-400 leading-relaxed">한 번 방문하면 통신이 끊겨도 열람·인쇄 가능</p>
      </div>
      <div class="bg-[#131313] border border-[#2d2d2d] p-3.5 space-y-1">
        <div class="font-mono text-[11px] text-neutral-400">오류·안전 제보</div>
        <div class="font-mono text-sm font-bold text-white">이메일·GitHub 상시 접수</div>
        <p class="text-xs text-neutral-400 leading-relaxed">잘못된 설명이나 위험 요소를 알려주시면 확인 후 수정</p>
      </div>
    </div>
  </section>

  <!-- 1. 운영 목적 및 수록 내용 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-5">
    <div class="border-b border-[#2d2d2d] pb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-headline text-headline-md text-white font-bold">1. 사이트 운영 목적</h2>
      <span class="font-mono text-[11px] text-neutral-400">일상 대비 · 실용 원리</span>
    </div>

    <div class="space-y-4 font-body text-body-sm text-neutral-300 leading-relaxed">
      <p>
        평소와 일반적인 재난 상황에서는 검증된 시판 안전 장비와 공식 구조 기관의 안내를 따르는 것이 가장 빠르고 안전합니다.
        따라서 본 사이트는 <strong>비상용 완제품과 공식 대피 수단이 있을 때 그것을 최우선으로 사용할 것</strong>을 전제로 하며,
        장비나 통신이 일시적으로 끊긴 상황을 대비한 기초 원리 참고용으로 작성되었습니다.
      </p>
      <p>
        어려운 전문 용어를 줄이고, 단계별 실행 순서와 도면, 상황별 질의응답, 주의해야 할 실수를 함께 정리해
        누구나 쉽게 이해할 수 있도록 구성했습니다.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <div class="font-mono text-xs font-bold text-[#fde68a]">물·식량·보존 (FOOD)</div>
        <p class="text-xs text-neutral-300 leading-relaxed">
          간이 여과, 끓여 소독하기, 태양열 증류, 비상 식수 위생 등 수인성 감염 예방에 초점을 맞춘 절차입니다.
        </p>
      </div>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <div class="font-mono text-xs font-bold text-[#fde68a]">불·거처·보온 (SHELTER)</div>
        <p class="text-xs text-neutral-300 leading-relaxed">
          저체온증 예방을 위한 보온·단열, 소형 화덕 운용, 일산화탄소 환기 및 화재·산불 예방 수칙을 다룹니다.
        </p>
      </div>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <div class="font-mono text-xs font-bold text-[#fde68a]">도구·의복·공작 (TOOLS)</div>
        <p class="text-xs text-neutral-300 leading-relaxed">
          생활 자재와 자연 소재를 활용한 고정·지지 구조, 비상 수선 및 작업 시 손·눈 보호 수칙을 안내합니다.
        </p>
      </div>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <div class="font-mono text-xs font-bold text-[#fde68a]">소재 · 의약·위생 (MATERIALS · MEDICINE)</div>
        <p class="text-xs text-neutral-300 leading-relaxed">
          기초 생활 위생, 상처 1차 세척, 독성 식물·화학물질 접촉 회피 기준을 안내하며, 실제 중상 시 즉시 의료기관 이송을 권고합니다.
        </p>
      </div>
    </div>
  </section>

  <!-- 2. 실제 위급 시 우선 확인할 공식 안내 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-5">
    <div class="border-b border-[#2d2d2d] pb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-headline text-headline-md text-white font-bold">2. 실제 위급 시 우선 확인할 공식 안전 안내</h2>
      <span class="font-mono text-[11px] text-[#fde68a]">공식 안내 우선</span>
    </div>

    <div class="space-y-4 font-body text-body-sm text-neutral-300 leading-relaxed">
      <p>
        본 사이트는 비상 상황에 대비해 정리한 참고용 가이드이며, 실제 재난이나 사고가 발생했을 때는 아래 공식 기관의 최신 행동요령과 전문가 지침을 가장 먼저 따르셔야 합니다.
      </p>

      <ul class="space-y-2.5 bg-[#141414] border border-[#2d2d2d] p-4 sm:p-5 text-xs sm:text-sm text-neutral-300 list-disc pl-8">
        <li>
          <strong class="text-white">행정안전부 국민재난안전포털</strong> — 태풍·호우·폭염·한파·정전·단수 등 재난 상황별 공식 국민행동요령
        </li>
        <li>
          <strong class="text-white">소방청·산림청·질병관리청</strong> — 화재 및 일산화탄소 중독 예방, 산불 방지, 감염병 및 위생 수칙 안내
        </li>
        <li>
          <strong class="text-white">대한적십자사·세계보건기구(WHO)</strong> — 응급처치 기본 지침 및 재난 시 비상 식수 위생 안내
        </li>
      </ul>

      <div class="bg-[#141414] border-l-2 border-[#f59e0b] p-4 space-y-2">
        <h3 class="font-mono text-xs font-bold text-[#fde68a]">내용 수정 및 비제휴 안내</h3>
        <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed">
          문서 내용 중 잘못된 설명, 수치 오류, 안전상 보완이 필요한 부분을 발견하시면 <a href="/contact" class="text-[#fde68a] underline">문의 페이지</a>나 이메일(<a href="mailto:zozero94@gmail.com" class="text-[#fde68a] underline">zozero94@gmail.com</a>)로 알려주세요. 확인 후 수정 사항을 반영하고 해당 문서의 수정일시를 갱신합니다.
        </p>
        <p class="text-xs text-neutral-400 leading-relaxed">
          ※ 독립 운영 안내: 본 사이트는 개인이 운영하는 독립 교육 자료이며, 위 정부 기관이나 국제기구와 공식 제휴·인증 관계가 아닙니다.
        </p>
      </div>
    </div>
  </section>

  <!-- 3. 오프라인 열람 및 광고 운영 안내 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-5">
    <div class="border-b border-[#2d2d2d] pb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-headline text-headline-md text-white font-bold">3. 오프라인 열람 기능 및 운영 안내</h2>
      <span class="font-mono text-[11px] text-neutral-400">PWA · 무료 열람</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-neutral-300 leading-relaxed">
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <h3 class="font-mono text-xs font-bold text-white">오프라인 저장 및 인쇄 지원 (PWA)</h3>
        <p class="text-neutral-400 text-xs leading-relaxed">
          서비스 워커(Service Worker)를 통해 웹 페이지, 도면 이미지, 검색 데이터를 브라우저에 저장해 비행기 모드나 통신 장애 시에도 열람할 수 있으며, A4/PDF 인쇄를 지원합니다.
        </p>
      </div>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <h3 class="font-mono text-xs font-bold text-white">무료 열람 및 광고 운영 안내</h3>
        <p class="text-neutral-400 text-xs leading-relaxed">
          본 사이트의 모든 가이드는 별도 회원가입이나 유료 결제 없이 무료로 열람할 수 있습니다. 도메인·서버 유지 등 운영 비용을 충당하기 위해 페이지 내에 Google AdSense 광고가 표시될 수 있습니다.
        </p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-3 pt-2 border-t border-[#2a2a2a] text-xs font-mono">
      <a href="/privacy" class="px-3 py-2 border border-[#333333] bg-[#141414] hover:bg-[#222222] text-neutral-200">개인정보처리방침 보기</a>
      <a href="/terms" class="px-3 py-2 border border-[#333333] bg-[#141414] hover:bg-[#222222] text-neutral-200">이용약관 및 안전 면책 보기</a>
      <a href="/contact" class="px-3 py-2 border border-[#4a3b1a] bg-[#221f14] hover:bg-[#302b1b] text-[#fde68a]">문의 및 오류 제보하기</a>
    </div>
  </section>

</main>
`;

export const PRIVACY_MAIN_CONTENT = `
<main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-10 flex-1 space-y-8 sm:space-y-10">

  <!-- 상단 고지 헤더 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2d2d2d]">
      <div class="inline-flex items-center gap-2 font-mono text-[11px] bg-[#141414] border border-[#333333] text-emerald-400 px-2.5 py-1">
        <span class="material-symbols-outlined text-[15px]" aria-hidden="true">verified_user</span>
        <span>개인정보보호 규정 및 광고 쿠키 고지</span>
      </div>
      <span class="font-mono text-[11px] text-neutral-400">최종 개정일: 2026년 12월 14일</span>
    </div>

    <h1 class="font-headline text-headline-xl text-white font-bold tracking-tight">개인정보처리방침 (Privacy Policy)</h1>
    <p class="font-body text-body-md text-neutral-300 leading-relaxed">
      생존 교범(survival-protocol.com, 이하 "본 사이트")은 회원가입이나 로그인을 요구하지 않으며,
      이용자의 성명·주민등록번호·연락처 등 직접적인 개인식별정보(PII)를 수집하거나 판매하지 않습니다.
      다만 무료 공익 서비스 운영 및 광고·통계·댓글 기능 제공을 위해 제3자 광고 쿠키와 익명 기술 지표가 처리되므로, 그 항목과 거부 방법을 투명하게 공개합니다.
    </p>
  </section>

  <!-- 1. Google AdSense & DART 쿠키 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5">
      1. Google AdSense 및 제3자 광고 쿠키(DART 쿠키) 안내
    </h2>
    <div class="space-y-3 font-body text-body-sm text-neutral-300 leading-relaxed">
      <p>
        본 사이트는 무료 콘텐츠 운영과 호스팅 유지를 위해 제3자 광고 사업자인 <strong>Google LLC (Google AdSense)</strong>의 광고를 게재합니다.
        Google을 포함한 제3자 공급업체는 이용자가 본 사이트 및 다른 웹사이트를 이전에 방문한 기록을 기반으로 관심사에 맞는 광고를 게재하기 위해 <strong>쿠키(DART 쿠키 등, 예: <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gads</code>, <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gpi</code>)</strong>를 사용할 수 있습니다.
      </p>
      <ul class="space-y-2 bg-[#141414] border border-[#2d2d2d] p-4 text-xs sm:text-sm text-neutral-300 list-disc pl-6">
        <li>Google의 광고 쿠키 사용으로 인해 Google 및 파트너는 이용자의 본 사이트 또는 인터넷상의 다른 사이트 방문 기록을 바탕으로 맞춤형 광고를 제공할 수 있습니다.</li>
        <li><strong>맞춤형 광고 해제(Opt-Out):</strong> 이용자는 아래 링크를 통해 언제든지 맞춤형 광고 게재를 비활성화할 수 있습니다.</li>
        <li><strong>EEA(유럽경제지역) 및 영국 방문자:</strong> 현지 개인정보 법령(GDPR 등)이 적용되는 지역에서는 Google의 동의 관리 기준에 따라 맞춤형 광고 또는 비맞춤형 광고 선택권이 적용됩니다.</li>
      </ul>

      <div class="flex flex-wrap gap-3 pt-2 font-mono text-xs">
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-[#221f14] border border-[#4a3b1a] text-[#fde68a] hover:bg-[#302b1b]">
          Google 광고 설정에서 맞춤형 광고 해제 ↗
        </a>
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-[#141414] border border-[#333333] text-neutral-200 hover:bg-[#222222]">
          Google 광고 및 쿠키 기술 정책 ↗
        </a>
        <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-[#141414] border border-[#333333] text-neutral-200 hover:bg-[#222222]">
          제3자 맞춤형 광고 일괄 거부 (AboutAds) ↗
        </a>
      </div>
    </div>
  </section>

  <!-- 2. GA4 및 Firebase 익명 통계 / 댓글 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5">
      2. 익명 방문 통계(GA4) 및 실시간 상호작용(Firebase) 처리
    </h2>
    <div class="space-y-3 font-body text-body-sm text-neutral-300 leading-relaxed">
      <p>
        문서 가독성 개선과 인기 가이드 집계, 익명 피드백 기능을 위해 아래와 같이 개인을 직접 식별할 수 없는 최소한의 기술 데이터만 처리합니다.
      </p>
      <div class="overflow-x-auto border border-[#2d2d2d]">
        <table class="w-full text-left text-xs font-mono border-collapse">
          <thead class="bg-[#141414] text-neutral-300 border-b border-[#2d2d2d]">
            <tr>
              <th class="p-3">서비스 / 기능</th>
              <th class="p-3">처리 항목</th>
              <th class="p-3">보관 및 이용 목적</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#262626] text-neutral-300 bg-[#101010]">
            <tr>
              <td class="p-3 font-bold text-white">Google Analytics 4</td>
              <td class="p-3">페이지 열람 경로, 언어 설정, 브라우저/기기 유형, 대략적 지역 통계</td>
              <td class="p-3">IP 마스킹 기반 익명 트래픽 분석 및 콘텐츠 품질 개선</td>
            </tr>
            <tr>
              <td class="p-3 font-bold text-white">Firebase Realtime Database</td>
              <td class="p-3">문서별 누적 조회수·좋아요 카운터, 익명 피드백(닉네임·댓글·4자리 PIN 해시·기기 토큰 해시)</td>
              <td class="p-3">피드 정렬 지표 제공 및 작성자 본인 수정·삭제·신고 검증</td>
            </tr>
            <tr>
              <td class="p-3 font-bold text-white">Google Translate (GTX) / MyMemory</td>
              <td class="p-3">사용자가 "번역 보기"를 클릭한 댓글 원문 텍스트(요청 시에만 1차 Google GTX, 폴백 시 MyMemory로 전송)</td>
              <td class="p-3">7개국어 이용자 간 현장 피드백 번역 표시 및 세션 캐시 저장</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 3. 로컬 스토리지 및 PWA 오프라인 저장소 + 즉시 초기화 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5">
      3. 브라우저 로컬 저장소 및 오프라인 캐시(PWA) 목록
    </h2>
    <p class="font-body text-body-sm text-neutral-300 leading-relaxed">
      본 사이트는 회원가입 정보를 수집하지 않으며, 오프라인 열람과 기본 기능 유지를 위해 브라우저의
      <code class="px-1 bg-[#121212] border border-[#333333]">localStorage</code>,
      <code class="px-1 bg-[#121212] border border-[#333333]">sessionStorage</code> 및
      <code class="px-1 bg-[#121212] border border-[#333333]">Cache Storage</code>를 사용합니다(제3자 광고·통계 쿠키는 위 2항의 동의 설정을 따릅니다).
      실제 저장되는 로컬 데이터 키는 아래와 같습니다.
    </p>
    <div class="overflow-x-auto bg-[#101010] border border-[#2d2d2d] p-4 font-mono text-xs text-neutral-300 space-y-1.5">
      <div>• <strong class="text-white">ps_feed_metrics_v1</strong> : 메인 피드 정렬 성능 향상을 위한 조회·좋아요·댓글 수 단기 캐시 (5분)</div>
      <div>• <strong class="text-white">ps_view_* / ps_liked_*</strong> : 24시간 내 조회수 중복 방지 타임스탬프 및 "생존 확인(좋아요)" 상태 기록</div>
      <div>• <strong class="text-white">ps_comment_device_token / ps_comment_nick / ps_comment_last_post_ts</strong> : 댓글 기기 토큰, 마지막 닉네임, 15초 도배 방지 타임스탬프</div>
      <div>• <strong class="text-white">ps_comments_cache_* / ps_csec_* / ps_cdel_* / ps_creport_* / ps_cpend_*</strong> : 오프라인 댓글 캐시, 4자리 PIN 해시, 삭제·신고 이력 및 재연결 대기열</div>
      <div>• <strong class="text-white">ps_trans_* (sessionStorage) / ps_analytics_consent</strong> : 댓글 번역 결과 임시 캐시 및 방문자의 통계·광고 동의 설정</div>
      <div>• <strong class="text-white">Cache Storage (survival-*)</strong> : 오프라인 열람용 정적 HTML, SVG/WebP 도면, 검색 인덱스, 다국어 UI 사전</div>
    </div>

    <div class="bg-[#141414] border border-[#333333] p-4 space-y-3">
      <div class="text-xs font-mono text-neutral-300">
        원하시는 경우 아래 버튼으로 이 기기의 브라우저에 저장된 로컬 스토리지·세션·오프라인 캐시를 즉시 삭제(거부 동의 상태는 보존)하거나, 통계(GA4) 및 광고 동의를 전환할 수 있습니다.
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <button id="purgeBtn" type="button" onclick="executeHardPurge()" class="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-rose-600 bg-[#1a0d0f] hover:bg-rose-950/50 text-rose-400 font-mono text-xs font-bold cursor-pointer">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete_forever</span>
          <span>로컬 저장 데이터 및 오프라인 캐시 즉시 삭제</span>
        </button>
        <button id="analyticsConsentBtn" type="button" onclick="toggleAnalyticsConsent()" class="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-[#444444] bg-[#1a1a1a] hover:bg-[#242424] text-neutral-200 font-mono text-xs font-bold cursor-pointer">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">tune</span>
          <span>통계(GA4) 및 광고 동의 전환 <span data-consent-state class="text-neutral-400"></span></span>
        </button>
        <div id="purgeStatus" role="status" aria-live="polite" class="hidden font-mono text-xs text-emerald-400">
          이 브라우저의 localStorage, sessionStorage 및 오프라인 Cache Storage가 모두 삭제되었습니다.
        </div>
      </div>
    </div>
  </section>

  <!-- 4. 개인정보의 국외 이전, 이용자 권리 및 보호책임자 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5">
      4. 개인정보의 국외 이전, 권익구제 및 관리책임자
    </h2>
    <div class="space-y-3 font-body text-body-sm text-neutral-300 leading-relaxed text-xs sm:text-sm">
      <p>
        정적 웹 호스팅, 광고 송출, 통계 및 실시간 피드백 처리를 위해 아래와 같이 해외 클라우드 인프라를 경유할 수 있습니다(개인정보보호법 제28조의8 안내).
      </p>
      <div class="overflow-x-auto border border-[#2d2d2d]">
        <table class="w-full text-left text-xs font-mono border-collapse">
          <thead class="bg-[#141414] text-neutral-300 border-b border-[#2d2d2d]">
            <tr>
              <th class="p-3">이전 받는 자 / 국가</th>
              <th class="p-3">이전 항목 및 방법</th>
              <th class="p-3">목적 및 보유기간</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#262626] text-neutral-300 bg-[#101010]">
            <tr>
              <td class="p-3">Google LLC (미국 등 글로벌 리전 · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">개인정보 문의/정책</a>)</td>
              <td class="p-3">방문·광고 쿠키, 익명 트래픽 지표, Firebase 실시간 카운터·댓글, 웹 폰트/번역 요청 원문(Google GTX, HTTPS 전송)</td>
              <td class="p-3">AdSense 광고 게재, GA4 통계, Firebase DB 운영, Google Fonts 제공, 1차 댓글 번역 (동의 시/요청 시 처리, 서비스 종료 또는 삭제 요청 시까지)</td>
            </tr>
            <tr>
              <td class="p-3">Cloudflare, Inc. (미국 등 글로벌 CDN · <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">개인정보 처리방침</a>)</td>
              <td class="p-3">HTTP 접속 IP·요청 헤더 (HTTPS 전송)</td>
              <td class="p-3">정적 페이지 배포 및 DDoS·보안 방어 (서버 액세스 로그 표준 보관주기)</td>
            </tr>
            <tr>
              <td class="p-3">Tailwind Labs CDN (cdn.tailwindcss.com)</td>
              <td class="p-3">정적 스타일 스크립트 요청 시 HTTP 접속 IP·요청 헤더 (HTTPS 전송)</td>
              <td class="p-3">화면 레이아웃 스타일 제공 (요청 즉시 응답, 오프라인 캐시 저장 후 재요청 최소화)</td>
            </tr>
            <tr>
              <td class="p-3">MyMemory / Translated.net (이탈리아 등 EU · <a href="https://mymemory.translated.net/doc/usagelimits.php" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">안내</a>)</td>
              <td class="p-3">이용자가 "번역 보기"를 클릭한 댓글 텍스트</td>
              <td class="p-3">실시간 다국어 2차 폴백 번역 반환 (비회원 즉시 응답)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-1.5 text-xs text-neutral-300">
        <div>• <strong>국외 이전 거부 방법 및 효과:</strong> 위 "통계(GA4) 및 광고 동의 전환" 버튼으로 광고·통계 전송을 거부할 수 있으며, 댓글 번역은 "번역 보기" 버튼을 누르지 않으면 외부로 전송되지 않습니다. 호스팅 CDN 접속(Cloudflare·Tailwind) 자체를 거부하는 경우 브라우저 접속 제한이 적용될 수 있습니다.</div>
        <div>• <strong>운영 및 개인정보 관리책임자:</strong> 사이트 운영자 (<a href="mailto:zozero94@gmail.com" class="text-[#fde68a] underline break-all">zozero94@gmail.com</a>)</div>
        <div>• <strong>댓글 및 데이터 삭제 요청:</strong> 작성한 댓글은 동일한 브라우저·기기 환경(<code class="px-1 bg-[#121212] border border-[#333333]">ps_comment_device_token</code> 유지 시)에서 본인이 설정한 4자리 PIN으로 즉시 삭제할 수 있으며, 브라우저 데이터 초기화 이후나 타 기기에서의 삭제·권리 행사는 위 이메일 또는 <a href="/contact" class="text-[#fde68a] underline">문의 페이지</a>로 접수하시면 확인 후 신속하게 처리합니다.</div>
        <div>• <strong>권익침해 구제기관:</strong> 개인정보분쟁조정위원회 (1833-6972), 개인정보침해신고센터 (privacy.kisa.or.kr / 국번없이 118), 대검찰청·경찰청</div>
      </div>
    </div>
  </section>

</main>
`;

export const TERMS_MAIN_CONTENT = `
<main id="main-content" class="max-w-5xl mx-auto w-full px-4 md:px-margin-desktop py-6 sm:py-10 flex-1 space-y-8 sm:space-y-10">

  <!-- 히어로 카드 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2d2d2d]">
      <span class="font-mono text-[11px] text-[#fde68a] bg-[#221f14] border border-[#4a3b1a] px-2.5 py-1">
        이용약관 및 안전 면책고지
      </span>
      <span class="font-mono text-[11px] text-neutral-400">개정일: 2026년 12월 14일</span>
    </div>

    <h1 class="font-headline text-headline-xl text-white font-bold tracking-tight">
      재난 대비 생존 교육 및 야전 안전 면책 조항
    </h1>
    <p class="font-body text-body-md text-neutral-300 leading-relaxed">
      생존 교범(survival-protocol.com)을 열람하거나 오프라인으로 저장하여 이용하는 경우 아래 약관과 안전 면책 기준에 동의한 것으로 간주합니다.
    </p>
  </section>

  <!-- 1. 공익 교육 목적 및 무료 개방·광고 운영 원칙 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2">
      1. 공익 교육 목적 및 광고 기반 무료 공개 원칙
    </h2>
    <p class="font-body text-body-sm text-neutral-300 leading-relaxed">
      본 사이트의 모든 콘텐츠는 정전·단수·자연재해 등 비상 상황에 대비하기 위한 <strong>공익적 재난 안전 교육 및 학술 참고 목적</strong>으로 제작되었습니다.
      이용자에게 유료 구독료나 콘텐츠 열람료를 부과하지 않으며 누구나 무료로 열람하고 오프라인으로 보관할 수 있습니다.
      다만 도메인·서버·지속적인 콘텐츠 검수 및 다국어 운영 비용을 충당하기 위해 페이지 내에 Google AdSense 등 제3자 광고가 게재될 수 있습니다.
    </p>
  </section>

  <!-- 2. 의료 및 응급처치 면책 / 전문의 대체 불가 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2">
      2. 의학적 진단·전문의 진료 대체 불가 및 응급처치 한계
    </h2>
    <div class="bg-[#141414] border-l-2 border-[#E02424] p-4 space-y-2 text-xs sm:text-sm text-neutral-300 leading-relaxed">
      <p>
        본 사이트의 의약·위생·응급처치 관련 안내는 <strong>전문의의 의학적 진단·처방·수술 또는 119 전문 응급의료 체계를 대체할 수 없습니다.</strong>
      </p>
      <p>
        실제 재난이나 사고로 중상, 출혈, 호흡곤란, 중독, 고열, 감염 징후가 발생한 경우에는 본 문서의 자가 조치를 시도하기 전에
        <strong>즉시 119(해외 911/112) 등 공식 응급의료기관과 구조 당국에 연락</strong>해야 합니다.
      </p>
    </div>
  </section>

  <!-- 3. 실습 안전 수칙 및 현행 법령 준수 의무 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2">
      3. 평시 실습 안전 수칙 및 현행 법령 준수 의무
    </h2>
    <ul class="space-y-2.5 text-xs sm:text-sm text-neutral-300 leading-relaxed list-disc pl-5">
      <li>
        <strong class="text-white">화재·화상·질식 예방:</strong> 불 피우기, 숯·가연물 연소, 밀폐 공간 난방 등은 일산화탄소 중독과 산불·화재 위험이 높으므로 반드시 허가된 야외 공간과 충분한 환기·소화 장비를 확보한 상태에서만 안전하게 이해·실습해야 합니다.
      </li>
      <li>
        <strong class="text-white">야생 식물·버섯·어류 오식 및 수질 주의:</strong> 독성 식물·버섯의 섭취나 오염된 식수의 불충분한 소독은 치명적인 중독과 수인성 질환을 유발할 수 있습니다.
      </li>
      <li>
        <strong class="text-white">현행 법령 준수:</strong> 평시 모든 실습과 야외 활동 시 대한민국 산림보호법(입산 통제 및 화기 소지 금지), 소방법, 자연환경보전법, 야생생물 보호 및 관리에 관한 법률, 내수면어업법 및 거주 국가의 지방 조례를 반드시 준수해야 하며, 위법 행위에 대한 책임은 전적으로 행위자 본인에게 있습니다.
      </li>
    </ul>
  </section>

  <!-- 4. 보증 제한 및 책임 범위 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2">
      4. 결과 보증 제한 및 이용자 책임
    </h2>
    <p class="font-body text-body-sm text-neutral-300 leading-relaxed">
      본 사이트의 모든 가이드는 일반적인 공학적·생활 원리를 바탕으로 "있는 그대로" 제공됩니다.
      현장의 기후, 재료 상태, 사용자 숙련도에 따라 결과가 달라질 수 있으므로 특정 상황에서의 생존이나 성공을 법적으로 보증하지 않으며,
      문서 활용 과정에서 발생한 직·간접적 손해나 안전사고에 대해 운영자는 법적 책임을 지지 않습니다.
    </p>
  </section>

  <!-- 5. 이용 범위 및 내용 수정 안내 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2">
      5. 이용 범위 및 내용 수정 안내
    </h2>
    <p class="font-body text-body-sm text-neutral-300 leading-relaxed">
      본 사이트의 글과 도면은 개인 학습 및 재난 대비 목적의 열람, 오프라인 저장, 가정 내 인쇄에 자유롭게 이용할 수 있습니다.
      상업적 재배포나 복제가 필요한 경우 아래 이메일로 사전에 문의해 주세요. 내용에 오류가 있거나 안전 기준이 변경된 경우 확인 후 수시로 수정합니다.
    </p>
    <p class="font-mono text-xs text-neutral-400 pt-2">
      약관 및 면책 관련 문의: <a href="mailto:zozero94@gmail.com" class="text-[#fde68a] underline break-all">zozero94@gmail.com</a>
    </p>
  </section>

</main>
`;

export const CONTACT_MAIN_CONTENT = `
<main id="main-content" class="max-w-5xl mx-auto w-full px-4 md:px-margin-desktop py-6 sm:py-10 flex-1 space-y-8 sm:space-y-10">

  <!-- 상단 안내 헤더 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2d2d2d]">
      <span class="font-mono text-[11px] text-[#fde68a] bg-[#221f14] border border-[#4a3b1a] px-2.5 py-1">
        문의 및 오류 제보 안내
      </span>
      <span class="font-mono text-[11px] text-neutral-400">이메일 · GitHub 상시 접수</span>
    </div>

    <h1 class="font-headline text-headline-xl text-white font-bold tracking-tight">
      문의 및 오류·안전 제보 채널
    </h1>
    <p class="font-body text-body-md text-neutral-300 leading-relaxed">
      생존 가이드 본문의 오탈자, 과학적·기술적 오류 정정 요청, 안전 주의사항 보강 제안, 저작권·개인정보 관련 문의를 접수하는 창구입니다.
    </p>

    <!-- YMYL 119 긴급 안내 배너 -->
    <div class="bg-[#141414] border-l-2 border-[#E02424] p-4 space-y-1">
      <div class="font-mono text-xs font-bold text-[#ff8888]">
        실제 재난·응급 환자 발생 시 이용 안내
      </div>
      <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed">
        본 연락처는 사이트 운영 문의 전용이며 실시간 구조 핫라인이 아닙니다.
        실제 위급 상황이나 인명 피해 발생 시 즉시 <strong>119(화재·구조·구급)</strong>, <strong>112(범죄·긴급신고)</strong> 또는 현지 공식 긴급구조 기관에 연락하십시오.
      </p>
    </div>
  </section>

  <!-- 연락 채널 2종 -->
  <section class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <!-- 채널 1: 이메일 -->
    <div class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-7 flex flex-col justify-between space-y-5">
      <div class="space-y-3">
        <div class="flex items-center justify-between border-b border-[#2d2d2d] pb-2.5">
          <span class="font-mono text-xs font-bold text-[#fde68a]">이메일 문의</span>
          <span class="material-symbols-outlined text-neutral-400" aria-hidden="true">mail</span>
        </div>
        <h2 class="font-headline text-headline-md text-white font-bold">전자우편 문의 및 수정 요청</h2>
        <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed">
          오류 수정 요청, 안전 주의사항 보강 제안, 개인정보 삭제 요청, 광고 및 운영 문의를 이메일로 직접 접수합니다.
        </p>
        <div class="bg-[#121212] border border-[#2d2d2d] p-3 font-mono text-xs text-neutral-200 break-all">
          zozero94@gmail.com
        </div>
      </div>
      <a
        href="mailto:zozero94@gmail.com?subject=%5B%EC%83%9D%EC%A1%B4%20%EA%B5%90%EB%B2%94%5D%20%EC%98%A4%EB%A5%98%20%EC%A0%9C%EB%B3%B4%20%EB%B0%8F%20%EB%AC%B8%EC%9D%98"
        class="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#221f14] hover:bg-[#302b1b] border border-[#4a3b1a] text-[#fde68a] font-mono text-xs font-bold text-center"
      >
        <span>이메일 앱으로 바로 문의 보내기 ↗</span>
      </a>
    </div>

    <!-- 채널 2: GitHub 저장소 -->
    <div class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-7 flex flex-col justify-between space-y-5">
      <div class="space-y-3">
        <div class="flex items-center justify-between border-b border-[#2d2d2d] pb-2.5">
          <span class="font-mono text-xs font-bold text-emerald-400">GITHUB ISSUES</span>
          <span class="material-symbols-outlined text-neutral-400" aria-hidden="true">terminal</span>
        </div>
        <h2 class="font-headline text-headline-md text-white font-bold">공개 이슈 &amp; 기술·도면 피드백</h2>
        <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed">
          프로토콜 본문 수치 검증, 도면 개선 제안, 다국어 번역 교정, PWA 오프라인 버그 제보는 GitHub Issues를 통해 제출하고 처리 현황을 확인할 수 있습니다.
        </p>
        <div class="bg-[#121212] border border-[#2d2d2d] p-3 font-mono text-xs text-neutral-200 break-all">
          https://github.com/zozero94/survival-protocol/issues
        </div>
      </div>
      <a
        href="https://github.com/zozero94/survival-protocol/issues"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#141414] hover:bg-[#222222] border border-[#333333] text-white font-mono text-xs font-bold text-center"
      >
        <span>GitHub Issues에서 새 제보 등록하기 ↗</span>
      </a>
    </div>
  </section>

  <!-- 제보 시 포함 권장 항목 및 처리 안내 -->
  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5">
      제보 접수 시 포함 권장 사항 및 처리 안내
    </h2>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-neutral-300 leading-relaxed">
      <ul class="space-y-2 bg-[#141414] border border-[#2d2d2d] p-4 list-disc pl-6">
        <li><strong class="text-white">대상 문서 주소 또는 제목:</strong> 예) /protocol-01 또는 문서명</li>
        <li><strong class="text-white">수정·보강이 필요한 내용:</strong> 안전상 위험 요소, 수치 오류, 번역 오역 등 구체적 설명</li>
        <li><strong class="text-white">참고 자료 (선택):</strong> 공인 기관 안내 URL 또는 참고 출처</li>
      </ul>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <div class="font-mono text-xs font-bold text-[#fde68a]">처리 및 회신 안내</div>
        <p class="text-xs text-neutral-300 leading-relaxed">
          보내주신 오류·안전 제보는 확인하는 대로 문서 수정에 반영하며, 답변이 필요한 문의는 이메일로 순차 회신드립니다.
        </p>
      </div>
    </div>
  </section>

</main>
`;
