import type { SupportedLocale } from './i18n/locales.ts';
import { getLocalizedPath } from './i18n/locales.ts';
import { escapeHtml } from './utils/sanitize.util.ts';

export type PolicyPageKey = 'about' | 'privacy' | 'terms' | 'contact';

export interface PolicyPageMetaEntry {
  title: string;
  description: string;
  categoryLabel: string;
  shortTitle: string;
}

export interface PolicyShellText {
  siteName: string;
  topAriaLabel: string;
  topBadge: string;
  topFreeTag: string;
  topBackAll: string;
  headerMobileBrand: string;
  headerDesktopBrand: string;
  headerBackList: string;
  consentDenied: string;
  consentGranted: string;
  purgeStatusDenied: string;
  purgeStatusAll: string;
  purgeBtnDone: string;
  consentToastDenied: string;
  consentToastGranted: string;
}

interface PolicyLocaleContent {
  meta: Record<PolicyPageKey, PolicyPageMetaEntry>;
  shell: PolicyShellText;
  about: {
    badge: string;
    freeTag: string;
    h1: string;
    intro: string;
    cards: Array<{ label: string; title: string; desc: string }>;
    sec1Title: string;
    sec1Sub: string;
    sec1P1Html: string;
    sec1P2: string;
    topics: Array<{ title: string; desc: string }>;
    sec2Title: string;
    sec2Sub: string;
    sec2Intro: string;
    officialLinks: Array<{ org: string; desc: string }>;
    noticeTitle: string;
    noticeBodyHtml: (contactHref: string) => string;
    nonAffiliation: string;
    sec3Title: string;
    sec3Sub: string;
    pwaTitle: string;
    pwaBody: string;
    adsTitle: string;
    adsBody: string;
    linkPrivacy: string;
    linkTerms: string;
    linkContact: string;
  };
  privacy: {
    badge: string;
    updated: string;
    h1: string;
    intro: string;
    sec1Title: string;
    sec1P1Html: string;
    sec1BulletsHtml: string[];
    btnAdsSettings: string;
    btnAdsPolicy: string;
    btnAboutAds: string;
    sec2Title: string;
    sec2Intro: string;
    sec2Headers: [string, string, string];
    sec2Rows: Array<[string, string, string]>;
    sec3Title: string;
    sec3IntroHtml: string;
    localKeysHtml: string[];
    purgePrompt: string;
    purgeBtnLabel: string;
    consentBtnLabel: string;
    purgeStatusDefault: string;
    sec4Title: string;
    sec4Intro: string;
    sec4Headers: [string, string, string];
    sec4RowsHtml: Array<[string, string, string]>;
    sec4FooterHtml: (contactHref: string) => string[];
  };
  terms: {
    badge: string;
    updated: string;
    h1: string;
    intro: string;
    sec1Title: string;
    sec1BodyHtml: string;
    sec2Title: string;
    sec2P1Html: string;
    sec2P2Html: string;
    sec3Title: string;
    sec3BulletsHtml: string[];
    sec4Title: string;
    sec4Body: string;
    sec5Title: string;
    sec5Body: string;
    sec5ContactPrefix: string;
  };
  contact: {
    badge: string;
    slaTag: string;
    h1: string;
    intro: string;
    emergencyTitle: string;
    emergencyBodyHtml: string;
    emailTag: string;
    emailTitle: string;
    emailDesc: string;
    emailSubjectEncoded: string;
    emailBtn: string;
    githubTag: string;
    githubTitle: string;
    githubDesc: string;
    githubBtn: string;
    guideTitle: string;
    guideBulletsHtml: string[];
    processTitle: string;
    processBody: string;
  };
}

const CONTACT_EMAIL = 'zozero94@gmail.com';
const GITHUB_ISSUES_URL = 'https://github.com/zozero94/survival-protocol/issues';

const POLICY_I18N: Record<SupportedLocale, PolicyLocaleContent> = {
  ko: {
    meta: {
      about: {
        title: '사이트 소개 및 이용 안내 (About)',
        description:
          '정전·단수·통신 두절 상황에 대비하는 재난 생존 가이드 소개. 사이트 운영 목적, 비상 시 우선 확인할 공식 안전 안내, 오프라인 열람(PWA) 및 오류 제보 안내.',
        categoryLabel: '운영 안내',
        shortTitle: '사이트 소개',
      },
      privacy: {
        title: '개인정보처리방침 (Privacy Policy)',
        description:
          '개인 식별 정보 최소 수집 원칙, Google AdSense DART 쿠키 및 맞춤형 광고 해제 안내, GA4 익명 통계, Firebase 실시간 지표, 국외 이전 및 PWA 로컬 저장소 규정.',
        categoryLabel: '운영 정책',
        shortTitle: '개인정보처리방침',
      },
      terms: {
        title: '이용약관 및 안전 면책고지 (Terms of Service)',
        description:
          '재난 대비 교육 및 광고 기반 무료 공개 안내, 전문의 진료·119 응급의료 대체 불가 면책, 화재·산림 현행 법령 준수 의무 및 이용 범위 안내.',
        categoryLabel: '운영 정책',
        shortTitle: '이용약관 및 안전 면책',
      },
      contact: {
        title: '문의 및 오류 제보 (Contact)',
        description:
          '생존 가이드 오탈자 및 안전 주의사항 수정 제보, 이메일(zozero94@gmail.com) 및 GitHub Issues 문의 채널, 실제 응급 상황 시 119/112 신고 안내.',
        categoryLabel: '문의 및 제보',
        shortTitle: '오류 제보 및 문의',
      },
    },
    shell: {
      siteName: '재난에서 살아남기 (SURVIVAL PROTOCOL)',
      topAriaLabel: '페이지 안내',
      topBadge: '오프라인 열람 지원 · 재난 대비 공익 생존 가이드',
      topFreeTag: '무료 교육 자료',
      topBackAll: '← 전체 가이드 목록',
      headerMobileBrand: '생존 교범',
      headerDesktopBrand: '생존 교범 · 재난 대비 가이드',
      headerBackList: '← 목록으로',
      consentDenied: '(현재: 거부)',
      consentGranted: '(현재: 허용)',
      purgeStatusDenied:
        '로컬 스토리지·세션·오프라인 캐시가 삭제되었습니다. (광고·통계 거부 설정은 유지됩니다)',
      purgeStatusAll:
        '이 브라우저의 localStorage, sessionStorage 및 오프라인 Cache Storage가 모두 삭제되었습니다.',
      purgeBtnDone: '로컬 데이터 초기화 완료',
      consentToastDenied: '방문 통계(GA4) 및 개인화 광고 수집이 거부(Denied)되었습니다.',
      consentToastGranted: '방문 통계(GA4) 및 광고 설정이 허용(Granted)되었습니다.',
    },
    about: {
      badge: '재난 대비 생존 가이드 소개',
      freeTag: '무료 열람 · 오프라인 지원',
      h1: '사이트 소개 및 이용 안내',
      intro:
        '정전·단수·통신 두절 같은 비상 상황에 대비해 생활 속 도구와 자연물 활용 원리를 정리해 둔 개인 운영 재난 대비 가이드입니다. 회원가입 없이 누구나 무료로 읽고, 필요할 때 인쇄하거나 오프라인으로 저장해 둘 수 있도록 구성했습니다.',
      cards: [
        { label: '운영 성격', title: '개인 독립 운영 사이트', desc: '특정 기관과 무관한 재난 대비 참고 교육 자료' },
        { label: '오프라인 열람', title: '브라우저 자동 저장 지원', desc: '한 번 방문하면 통신이 끊겨도 열람·인쇄 가능' },
        { label: '오류·안전 제보', title: '이메일·GitHub 상시 접수', desc: '잘못된 설명이나 위험 요소를 알려주시면 확인 후 수정' },
      ],
      sec1Title: '1. 사이트 운영 목적',
      sec1Sub: '일상 대비 · 실용 원리',
      sec1P1Html:
        '평소와 일반적인 재난 상황에서는 검증된 시판 안전 장비와 공식 구조 기관의 안내를 따르는 것이 가장 빠르고 안전합니다. 따라서 본 사이트는 <strong>비상용 완제품과 공식 대피 수단이 있을 때 그것을 최우선으로 사용할 것</strong>을 전제로 하며, 장비나 통신이 일시적으로 끊긴 상황을 대비한 기초 원리 참고용으로 작성되었습니다.',
      sec1P2:
        '어려운 전문 용어를 줄이고, 단계별 실행 순서와 도면, 상황별 질의응답, 주의해야 할 실수를 함께 정리해 누구나 쉽게 이해할 수 있도록 구성했습니다.',
      topics: [
        { title: '물·식량·보존 (FOOD)', desc: '간이 여과, 끓여 소독하기, 태양열 증류, 비상 식수 위생 등 수인성 감염 예방에 초점을 맞춘 절차입니다.' },
        { title: '불·거처·보온 (SHELTER)', desc: '저체온증 예방을 위한 보온·단열, 소형 화덕 운용, 일산화탄소 환기 및 화재·산불 예방 수칙을 다룹니다.' },
        { title: '도구·의복·공작 (TOOLS)', desc: '생활 자재와 자연 소재를 활용한 고정·지지 구조, 비상 수선 및 작업 시 손·눈 보호 수칙을 안내합니다.' },
        { title: '소재 · 의약·위생 (MATERIALS · MEDICINE)', desc: '기초 생활 위생, 상처 1차 세척, 독성 식물·화학물질 접촉 회피 기준을 안내하며, 실제 중상 시 즉시 의료기관 이송을 권고합니다.' },
      ],
      sec2Title: '2. 실제 위급 시 우선 확인할 공식 안전 안내',
      sec2Sub: '공식 안내 우선',
      sec2Intro:
        '본 사이트는 비상 상황에 대비해 정리한 참고용 가이드이며, 실제 재난이나 사고가 발생했을 때는 거주 지역의 공식 기관이 발표하는 최신 행동요령과 전문가 지침을 가장 먼저 따르셔야 합니다.',
      officialLinks: [
        { org: '행정안전부 국민재난안전포털', desc: '태풍·호우·폭염·한파·정전·단수 등 재난 상황별 공식 국민행동요령' },
        { org: '소방청·산림청·질병관리청', desc: '화재 및 일산화탄소 중독 예방, 산불 방지, 감염병 및 위생 수칙 안내' },
        { org: '대한적십자사·세계보건기구(WHO)', desc: '응급처치 기본 지침 및 재난 시 비상 식수 위생 안내' },
      ],
      noticeTitle: '내용 수정 및 비제휴 안내',
      noticeBodyHtml: (contactHref) =>
        `문서 내용 중 잘못된 설명, 수치 오류, 안전상 보완이 필요한 부분을 발견하시면 <a href="${contactHref}" class="text-[#fde68a] underline">문의 페이지</a>나 이메일(<a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline">${CONTACT_EMAIL}</a>)로 알려주세요. 확인 후 수정 사항을 반영하고 해당 문서의 수정일시를 갱신합니다.`,
      nonAffiliation:
        '※ 독립 운영 안내: 본 사이트는 개인이 운영하는 독립 교육 자료이며, 위 정부 기관이나 국제기구와 공식 제휴·인증 관계가 아닙니다.',
      sec3Title: '3. 오프라인 열람 기능 및 운영 안내',
      sec3Sub: 'PWA · 무료 열람',
      pwaTitle: '오프라인 저장 및 인쇄 지원 (PWA)',
      pwaBody:
        '서비스 워커(Service Worker)를 통해 웹 페이지, 도면 이미지, 검색 데이터를 브라우저에 저장해 비행기 모드나 통신 장애 시에도 열람할 수 있으며, A4/PDF 인쇄를 지원합니다.',
      adsTitle: '무료 열람 및 광고 운영 안내',
      adsBody:
        '본 사이트의 모든 가이드는 별도 회원가입이나 유료 결제 없이 무료로 열람할 수 있습니다. 도메인·서버 유지 등 운영 비용을 충당하기 위해 페이지 내에 Google AdSense 광고가 표시될 수 있습니다.',
      linkPrivacy: '개인정보처리방침 보기',
      linkTerms: '이용약관 및 안전 면책 보기',
      linkContact: '문의 및 오류 제보하기',
    },
    privacy: {
      badge: '개인정보보호 규정 및 광고 쿠키 고지',
      updated: '최종 개정일: 2026년 12월 14일',
      h1: '개인정보처리방침 (Privacy Policy)',
      intro:
        '생존 교범(survival-protocol.com, 이하 "본 사이트")은 회원가입이나 로그인을 요구하지 않으며, 이용자의 성명·주민등록번호·연락처 등 직접적인 개인식별정보(PII)를 수집하거나 판매하지 않습니다. 다만 무료 공익 서비스 운영 및 광고·통계·댓글 기능 제공을 위해 제3자 광고 쿠키와 익명 기술 지표가 처리되므로, 그 항목과 거부 방법을 투명하게 공개합니다.',
      sec1Title: '1. Google AdSense 및 제3자 광고 쿠키(DART 쿠키) 안내',
      sec1P1Html:
        '본 사이트는 무료 콘텐츠 운영과 호스팅 유지를 위해 제3자 광고 사업자인 <strong>Google LLC (Google AdSense)</strong>의 광고를 게재합니다. Google을 포함한 제3자 공급업체는 이용자가 본 사이트 및 다른 웹사이트를 이전에 방문한 기록을 기반으로 관심사에 맞는 광고를 게재하기 위해 <strong>쿠키(DART 쿠키 등, 예: <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gads</code>, <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gpi</code>)</strong>를 사용할 수 있습니다.',
      sec1BulletsHtml: [
        'Google의 광고 쿠키 사용으로 인해 Google 및 파트너는 이용자의 본 사이트 또는 인터넷상의 다른 사이트 방문 기록을 바탕으로 맞춤형 광고를 제공할 수 있습니다.',
        '<strong>맞춤형 광고 해제(Opt-Out):</strong> 이용자는 아래 링크를 통해 언제든지 맞춤형 광고 게재를 비활성화할 수 있습니다.',
        '<strong>EEA(유럽경제지역) 및 영국 방문자:</strong> 현지 개인정보 법령(GDPR 등)이 적용되는 지역에서는 Google의 동의 관리 기준에 따라 맞춤형 광고 또는 비맞춤형 광고 선택권이 적용됩니다.',
      ],
      btnAdsSettings: 'Google 광고 설정에서 맞춤형 광고 해제 ↗',
      btnAdsPolicy: 'Google 광고 및 쿠키 기술 정책 ↗',
      btnAboutAds: '제3자 맞춤형 광고 일괄 거부 (AboutAds) ↗',
      sec2Title: '2. 익명 방문 통계(GA4) 및 실시간 상호작용(Firebase) 처리',
      sec2Intro:
        '문서 가독성 개선과 인기 가이드 집계, 익명 피드백 기능을 위해 아래와 같이 개인을 직접 식별할 수 없는 최소한의 기술 데이터만 처리합니다.',
      sec2Headers: ['서비스 / 기능', '처리 항목', '보관 및 이용 목적'],
      sec2Rows: [
        ['Google Analytics 4', '페이지 열람 경로, 언어 설정, 브라우저/기기 유형, 대략적 지역 통계', 'IP 마스킹 기반 익명 트래픽 분석 및 콘텐츠 품질 개선'],
        ['Firebase Realtime Database', '문서별 누적 조회수·좋아요 카운터, 익명 피드백(닉네임·댓글·4자리 PIN 해시·기기 토큰 해시)', '피드 정렬 지표 제공 및 작성자 본인 수정·삭제·신고 검증'],
        ['Google Translate (GTX) / MyMemory', '사용자가 "번역 보기"를 클릭한 댓글 원문 텍스트(요청 시에만 1차 Google GTX, 폴백 시 MyMemory로 전송)', '7개국어 이용자 간 현장 피드백 번역 표시 및 세션 캐시 저장'],
      ],
      sec3Title: '3. 브라우저 로컬 저장소 및 오프라인 캐시(PWA) 목록',
      sec3IntroHtml:
        '본 사이트는 회원가입 정보를 수집하지 않으며, 오프라인 열람과 기본 기능 유지를 위해 브라우저의 <code class="px-1 bg-[#121212] border border-[#333333]">localStorage</code>, <code class="px-1 bg-[#121212] border border-[#333333]">sessionStorage</code> 및 <code class="px-1 bg-[#121212] border border-[#333333]">Cache Storage</code>를 사용합니다(제3자 광고·통계 쿠키는 위 1항 및 아래 3항의 동의 설정을 따릅니다). 실제 저장되는 로컬 데이터 키는 아래와 같습니다.',
      localKeysHtml: [
        '• <strong class="text-white">ps_feed_metrics_v1</strong> : 메인 피드 정렬 성능 향상을 위한 조회·좋아요·댓글 수 단기 캐시 (5분)',
        '• <strong class="text-white">ps_view_* / ps_liked_*</strong> : 24시간 내 조회수 중복 방지 타임스탬프 및 "생존 확인(좋아요)" 상태 기록',
        '• <strong class="text-white">ps_comment_device_token / ps_comment_nick / ps_comment_last_post_ts</strong> : 댓글 기기 토큰, 마지막 닉네임, 15초 도배 방지 타임스탬프',
        '• <strong class="text-white">ps_comments_cache_* / ps_csec_* / ps_cdel_* / ps_creport_* / ps_cpend_*</strong> : 오프라인 댓글 캐시, 4자리 PIN 해시, 삭제·신고 이력 및 재연결 대기열',
        '• <strong class="text-white">ps_trans_* (sessionStorage) / ps_analytics_consent</strong> : 댓글 번역 결과 임시 캐시 및 방문자의 통계·광고 동의 설정',
        '• <strong class="text-white">Cache Storage (survival-*)</strong> : 오프라인 열람용 정적 HTML, SVG/WebP 도면, 검색 인덱스, 다국어 UI 사전',
      ],
      purgePrompt:
        '원하시는 경우 아래 버튼으로 이 기기의 브라우저에 저장된 로컬 스토리지·세션·오프라인 캐시를 즉시 삭제(거부 동의 상태는 보존)하거나, 통계(GA4) 및 광고 동의를 전환할 수 있습니다.',
      purgeBtnLabel: '로컬 저장 데이터 및 오프라인 캐시 즉시 삭제',
      consentBtnLabel: '통계(GA4) 및 광고 동의 전환',
      purgeStatusDefault: '이 브라우저의 localStorage, sessionStorage 및 오프라인 Cache Storage가 모두 삭제되었습니다.',
      sec4Title: '4. 개인정보의 국외 이전, 권익구제 및 관리책임자',
      sec4Intro:
        '정적 웹 호스팅, 광고 송출, 통계 및 실시간 피드백 처리를 위해 아래와 같이 해외 클라우드 인프라를 경유할 수 있습니다(개인정보보호법 제28조의8 안내).',
      sec4Headers: ['이전 받는 자 / 국가', '이전 항목 및 방법', '목적 및 보유기간'],
      sec4RowsHtml: [
        [
          'Google LLC (미국 등 글로벌 리전 · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">개인정보 문의/정책</a>)',
          '방문·광고 쿠키, 익명 트래픽 지표, Firebase 실시간 카운터·댓글, 웹 폰트/번역 요청 원문(Google GTX, HTTPS 전송)',
          'AdSense 광고 게재, GA4 통계, Firebase DB 운영, Google Fonts 제공, 1차 댓글 번역 (동의 시/요청 시 처리, 서비스 종료 또는 삭제 요청 시까지)',
        ],
        [
          'Cloudflare, Inc. (미국 등 글로벌 CDN · <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">개인정보 처리방침</a>)',
          'HTTP 접속 IP·요청 헤더 (HTTPS 전송)',
          '정적 페이지 배포 및 DDoS·보안 방어 (서버 액세스 로그 표준 보관주기)',
        ],
        [
          'Tailwind Labs CDN (cdn.tailwindcss.com)',
          '정적 스타일 스크립트 요청 시 HTTP 접속 IP·요청 헤더 (HTTPS 전송)',
          '화면 레이아웃 스타일 제공 (요청 즉시 응답, 오프라인 캐시 저장 후 재요청 최소화)',
        ],
        [
          'MyMemory / Translated.net (이탈리아 등 EU · <a href="https://mymemory.translated.net/doc/usagelimits.php" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">안내</a>)',
          '이용자가 "번역 보기"를 클릭한 댓글 텍스트',
          '실시간 다국어 2차 폴백 번역 반환 (비회원 즉시 응답)',
        ],
      ],
      sec4FooterHtml: (contactHref) => [
        '• <strong>국외 이전 거부 방법 및 효과:</strong> 위 "통계(GA4) 및 광고 동의 전환" 버튼으로 광고·통계 전송을 거부할 수 있으며, 댓글 번역은 "번역 보기" 버튼을 누르지 않으면 외부로 전송되지 않습니다. 호스팅 CDN 접속(Cloudflare·Tailwind) 자체를 거부하는 경우 브라우저 접속 제한이 적용될 수 있습니다.',
        `• <strong>운영 및 개인정보 관리책임자:</strong> 사이트 운영자 (<a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline break-all">${CONTACT_EMAIL}</a>)`,
        `• <strong>댓글 및 데이터 삭제 요청:</strong> 작성한 댓글은 동일한 브라우저·기기 환경(<code class="px-1 bg-[#121212] border border-[#333333]">ps_comment_device_token</code> 유지 시)에서 본인이 설정한 4자리 PIN으로 즉시 삭제할 수 있으며, 브라우저 데이터 초기화 이후나 타 기기에서의 삭제·권리 행사는 위 이메일 또는 <a href="${contactHref}" class="text-[#fde68a] underline">문의 페이지</a>로 접수하시면 확인 후 신속하게 처리합니다.`,
        '• <strong>권익침해 구제기관:</strong> 개인정보분쟁조정위원회 (1833-6972), 개인정보침해신고센터 (privacy.kisa.or.kr / 국번없이 118), 대검찰청·경찰청',
      ],
    },
    terms: {
      badge: '이용약관 및 안전 면책고지',
      updated: '개정일: 2026년 12월 14일',
      h1: '재난 대비 생존 교육 및 야전 안전 면책 조항',
      intro:
        '생존 교범(survival-protocol.com)을 열람하거나 오프라인으로 저장하여 이용하는 경우 아래 약관과 안전 면책 기준에 동의한 것으로 간주합니다.',
      sec1Title: '1. 공익 교육 목적 및 광고 기반 무료 공개 원칙',
      sec1BodyHtml:
        '본 사이트의 모든 콘텐츠는 정전·단수·자연재해 등 비상 상황에 대비하기 위한 <strong>공익적 재난 안전 교육 및 학술 참고 목적</strong>으로 제작되었습니다. 이용자에게 유료 구독료나 콘텐츠 열람료를 부과하지 않으며 누구나 무료로 열람하고 오프라인으로 보관할 수 있습니다. 다만 도메인·서버 등 운영 비용을 충당하기 위해 페이지 내에 Google AdSense 등 제3자 광고가 게재될 수 있습니다.',
      sec2Title: '2. 의학적 진단·전문의 진료 대체 불가 및 응급처치 한계',
      sec2P1Html:
        '본 사이트의 의약·위생·응급처치 관련 안내는 <strong>전문의의 의학적 진단·처방·수술 또는 119 전문 응급의료 체계를 대체할 수 없습니다.</strong>',
      sec2P2Html:
        '실제 재난이나 사고로 중상, 출혈, 호흡곤란, 중독, 고열, 감염 징후가 발생한 경우에는 본 문서의 자가 조치를 시도하기 전에 <strong>즉시 119(해외 911/112) 등 공식 응급의료기관과 구조 당국에 연락</strong>해야 합니다.',
      sec3Title: '3. 평시 실습 안전 수칙 및 현행 법령 준수 의무',
      sec3BulletsHtml: [
        '<strong class="text-white">화재·화상·질식 예방:</strong> 불 피우기, 숯·가연물 연소, 밀폐 공간 난방 등은 일산화탄소 중독과 산불·화재 위험이 높으므로 반드시 허가된 야외 공간과 충분한 환기·소화 장비를 확보한 상태에서만 안전하게 이해·실습해야 합니다.',
        '<strong class="text-white">야생 식물·버섯·어류 오식 및 수질 주의:</strong> 독성 식물·버섯의 섭취나 오염된 식수의 불충분한 소독은 치명적인 중독과 수인성 질환을 유발할 수 있습니다.',
        '<strong class="text-white">현행 법령 준수:</strong> 평시 모든 실습과 야외 활동 시 대한민국 산림보호법(입산 통제 및 화기 소지 금지), 소방법, 자연환경보전법, 야생생물 보호 및 관리에 관한 법률, 내수면어업법 및 거주 국가의 지방 조례를 반드시 준수해야 하며, 위법 행위에 대한 책임은 전적으로 행위자 본인에게 있습니다.',
      ],
      sec4Title: '4. 결과 보증 제한 및 이용자 책임',
      sec4Body:
        '본 사이트의 모든 가이드는 일반적인 공학적·생활 원리를 바탕으로 "있는 그대로" 제공됩니다. 현장의 기후, 재료 상태, 사용자 숙련도에 따라 결과가 달라질 수 있으므로 특정 상황에서의 생존이나 성공을 법적으로 보증하지 않으며, 문서 활용 과정에서 발생한 직·간접적 손해나 안전사고에 대해 운영자는 법적 책임을 지지 않습니다.',
      sec5Title: '5. 이용 범위 및 내용 수정 안내',
      sec5Body:
        '본 사이트의 글과 도면은 개인 학습 및 재난 대비 목적의 열람, 오프라인 저장, 가정 내 인쇄에 자유롭게 이용할 수 있습니다. 상업적 재배포나 복제가 필요한 경우 아래 이메일로 사전에 문의해 주세요. 내용에 오류가 있거나 안전 기준이 변경된 경우 확인 후 수시로 수정합니다.',
      sec5ContactPrefix: '약관 및 면책 관련 문의:',
    },
    contact: {
      badge: '문의 및 오류 제보 안내',
      slaTag: '이메일 · GitHub 상시 접수',
      h1: '문의 및 오류·안전 제보 채널',
      intro:
        '생존 가이드 본문의 오탈자, 과학적·기술적 오류 정정 요청, 안전 주의사항 보강 제안, 저작권·개인정보 관련 문의를 접수하는 창구입니다.',
      emergencyTitle: '실제 재난·응급 환자 발생 시 이용 안내',
      emergencyBodyHtml:
        '본 연락처는 사이트 운영 문의 전용이며 실시간 구조 핫라인이 아닙니다. 실제 위급 상황이나 인명 피해 발생 시 즉시 <strong>119(화재·구조·구급)</strong>, <strong>112(범죄·긴급신고)</strong> 또는 현지 공식 긴급구조 기관에 연락하십시오.',
      emailTag: '이메일 문의',
      emailTitle: '전자우편 문의 및 수정 요청',
      emailDesc:
        '오류 수정 요청, 안전 주의사항 보강 제안, 개인정보 삭제 요청, 광고 및 운영 문의를 이메일로 직접 접수합니다.',
      emailSubjectEncoded: encodeURIComponent('[생존 교범] 오류 제보 및 문의'),
      emailBtn: '이메일 앱으로 바로 문의 보내기 ↗',
      githubTag: 'GITHUB ISSUES',
      githubTitle: '공개 이슈 & 기술·도면 피드백',
      githubDesc:
        '프로토콜 본문 수치 검증, 도면 개선 제안, 다국어 번역 교정, PWA 오프라인 버그 제보는 GitHub Issues를 통해 제출하고 처리 현황을 확인할 수 있습니다.',
      githubBtn: 'GitHub Issues에서 새 제보 등록하기 ↗',
      guideTitle: '제보 접수 시 포함 권장 사항 및 처리 안내',
      guideBulletsHtml: [
        '<strong class="text-white">대상 문서 주소 또는 제목:</strong> 예) /protocol-01 또는 문서명',
        '<strong class="text-white">수정·보강이 필요한 내용:</strong> 안전상 위험 요소, 수치 오류, 번역 오역 등 구체적 설명',
        '<strong class="text-white">참고 자료 (선택):</strong> 공인 기관 안내 URL 또는 참고 출처',
      ],
      processTitle: '처리 및 회신 안내',
      processBody:
        '보내주신 오류·안전 제보는 확인하는 대로 문서 수정에 반영하며, 답변이 필요한 문의는 이메일로 순차 회신드립니다.',
    },
  },
  en: {
    meta: {
      about: {
        title: 'About This Site & Usage Guide',
        description:
          'Overview of Survival Protocol: purpose of this emergency preparedness guide, official emergency agencies to consult first, offline PWA support, and feedback contact.',
        categoryLabel: 'Site Info',
        shortTitle: 'About',
      },
      privacy: {
        title: 'Privacy Policy',
        description:
          'Minimal data collection policy, Google AdSense DART cookies and opt-out controls, anonymized GA4/Firebase metrics, browser local storage keys, and international transfers.',
        categoryLabel: 'Policies',
        shortTitle: 'Privacy Policy',
      },
      terms: {
        title: 'Terms of Service & Safety Disclaimer',
        description:
          'Free ad-supported educational access, non-replacement of professional medical care or 911/112 emergency services, fire and local law compliance, and usage scope.',
        categoryLabel: 'Policies',
        shortTitle: 'Terms & Disclaimer',
      },
      contact: {
        title: 'Contact & Corrections',
        description:
          'Report typos, technical errors, or safety notes via email (zozero94@gmail.com) or GitHub Issues. Emergency dispatch notice for 911/112.',
        categoryLabel: 'Contact',
        shortTitle: 'Contact',
      },
    },
    shell: {
      siteName: 'Survival Protocol',
      topAriaLabel: 'Page info',
      topBadge: 'Offline Reading Ready · Emergency Preparedness Guide',
      topFreeTag: 'Free Educational Guide',
      topBackAll: '← All Guides',
      headerMobileBrand: 'PROTOCOL',
      headerDesktopBrand: 'SURVIVAL PROTOCOL // FIELD GUIDE',
      headerBackList: '← Back to Index',
      consentDenied: '(Current: Denied)',
      consentGranted: '(Current: Granted)',
      purgeStatusDenied:
        'localStorage, sessionStorage, and offline Cache Storage cleared. (Your opt-out preference is preserved.)',
      purgeStatusAll:
        'All localStorage, sessionStorage, and offline Cache Storage entries for this site have been deleted.',
      purgeBtnDone: 'Local Data Cleared',
      consentToastDenied: 'Analytics (GA4) and personalized ads have been set to Denied.',
      consentToastGranted: 'Analytics (GA4) and ad consent have been set to Granted.',
    },
    about: {
      badge: 'Emergency Preparedness Guide',
      freeTag: 'Free Access · Offline Support',
      h1: 'About This Site & Usage Guide',
      intro:
        'Survival Protocol is an independently maintained disaster-preparedness reference covering practical water purification, heating, tools, and basic first-aid principles using household and natural materials. Everything is free to read without sign-up and can be printed or cached for offline use.',
      cards: [
        { label: 'Operation', title: 'Independent Personal Site', desc: 'Educational reference not affiliated with any agency' },
        { label: 'Offline Access', title: 'Browser Cache Supported', desc: 'Save pages once to read or print without internet' },
        { label: 'Corrections', title: 'Email & GitHub Open', desc: 'Send error reports or safety notes anytime' },
      ],
      sec1Title: '1. Purpose & Content Scope',
      sec1Sub: 'Preparedness · Practical Principles',
      sec1P1Html:
        'During normal conditions and standard emergencies, commercial safety gear and official rescue instructions are always the fastest and safest choice. This site assumes you should <strong>use commercial emergency kits and follow official evacuation orders first</strong>, and serves as a reference when supplies or networks are temporarily unavailable.',
      sec1P2:
        'Technical jargon is minimized in favor of step-by-step instructions, numbered diagrams, troubleshooting Q&As, and fatal-mistake warnings.',
      topics: [
        { title: 'Water, Food & Storage (FOOD)', desc: 'Simple filtration, emergency boiling disinfection, solar distillation, and water hygiene to reduce waterborne risks.' },
        { title: 'Fire, Shelter & Warmth (SHELTER)', desc: 'Insulation against hypothermia, small improvised stoves, carbon monoxide ventilation, and wildfire prevention.' },
        { title: 'Tools, Gear & Craft (TOOLS)', desc: 'Improvised lashing, structural support, emergency repairs, and hand/eye protection during field work.' },
        { title: 'Materials & First Aid (MATERIALS · MEDICINE)', desc: 'Basic hygiene, initial wound rinsing, avoiding toxic plants/chemicals, and seeking immediate hospital care for severe injuries.' },
      ],
      sec2Title: '2. Official Emergency Resources to Consult First',
      sec2Sub: 'Official Guidance First',
      sec2Intro:
        'This site is a general educational reference for emergency preparedness. In a real disaster, severe weather event, or medical emergency, always follow official advisories from authorities in your country or region first.',
      officialLinks: [
        { org: 'National Emergency Management Portals (e.g., FEMA / Ready.gov, Civil Defense)', desc: 'Official evacuation orders, storm/power outage advisories, and regional disaster shelter locations' },
        { org: 'Fire, Forestry & Public Health Agencies (e.g., CDC, NHS, local fire services)', desc: 'Fire safety, carbon monoxide prevention, wildfire restrictions, and infectious disease advisories' },
        { org: 'Red Cross / IFRC & World Health Organization (WHO)', desc: 'Standard first-aid instructions and emergency drinking-water sanitation guidance' },
      ],
      noticeTitle: 'Corrections & Non-Affiliation Notice',
      noticeBodyHtml: (contactHref) =>
        `If you spot inaccurate measurements, broken instructions, or missing safety precautions, please contact us via the <a href="${contactHref}" class="text-[#fde68a] underline">Contact page</a> or email <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline">${CONTACT_EMAIL}</a>. Verified fixes are applied to the pages and reflected in the document update timestamp.`,
      nonAffiliation:
        'Notice: This website is an independent educational resource and is not affiliated with, endorsed by, or officially connected to any government, military, or humanitarian agency listed above.',
      sec3Title: '3. Offline Viewing & Ad Support',
      sec3Sub: 'PWA · Free Reading',
      pwaTitle: 'Offline Storage & Print Support (PWA)',
      pwaBody:
        'A Service Worker caches visited pages, diagrams, and the offline search index in your browser so guides remain readable in airplane mode or network outages, with A4/PDF print styling built in.',
      adsTitle: 'Free Access & Advertising',
      adsBody:
        'All guides are accessible free of charge without registration or subscriptions. Google AdSense advertisements may appear on pages to help cover domain and hosting costs.',
      linkPrivacy: 'View Privacy Policy',
      linkTerms: 'View Terms & Disclaimer',
      linkContact: 'Contact & Report Errors',
    },
    privacy: {
      badge: 'Privacy Policy & Ad Cookie Notice',
      updated: 'Last Updated: December 14, 2026',
      h1: 'Privacy Policy',
      intro:
        'Survival Protocol (survival-protocol.com) does not require user accounts or logins and does not collect or sell direct personally identifiable information (PII) such as names, national IDs, or phone numbers. To keep the site free and support advertising, analytics, and comments, third-party cookies and anonymized technical metrics are processed as described below.',
      sec1Title: '1. Google AdSense & Third-Party Advertising Cookies (DART)',
      sec1P1Html:
        'We display ads served by <strong>Google LLC (Google AdSense)</strong> to support hosting and maintenance costs. Third-party vendors, including Google, use <strong>cookies (including DART cookies such as <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gads</code> and <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gpi</code>)</strong> to serve ads based on a user\'s prior visits to this site or other websites.',
      sec1BulletsHtml: [
        'Google\'s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet.',
        '<strong>Opting Out of Personalized Ads:</strong> Users may opt out of personalized advertising at any time using the settings links below.',
        '<strong>EEA, UK &amp; Regional Visitors:</strong> Where GDPR or similar consent laws apply, non-personalized defaults and Google consent controls are honored.',
      ],
      btnAdsSettings: 'Manage Google Ad Personalization ↗',
      btnAdsPolicy: 'Google Advertising & Cookie Policy ↗',
      btnAboutAds: 'Opt Out via AboutAds ↗',
      sec2Title: '2. Anonymized Analytics (GA4) & Realtime Interactions (Firebase)',
      sec2Intro:
        'To measure guide popularity and support anonymous reader comments, only minimal non-identifying technical data is processed:',
      sec2Headers: ['Service / Feature', 'Data Processed', 'Purpose & Retention'],
      sec2Rows: [
        ['Google Analytics 4', 'Page paths, language preference, browser/device category, coarse region', 'IP-masked traffic measurement and content quality improvement'],
        ['Firebase Realtime Database', 'Per-guide view/like counters, anonymous feedback (nickname, comment, 4-digit PIN hash, device token hash)', 'Sorting metrics and author verification for edit/delete/report actions'],
        ['Google Translate (GTX) / MyMemory', 'Comment text only when a reader clicks "Translate" (sent to Google GTX first, MyMemory fallback)', 'On-demand 7-language comment translation and session cache'],
      ],
      sec3Title: '3. Browser Local Storage & Offline Cache (PWA) Keys',
      sec3IntroHtml:
        'Without user accounts, your browser stores settings and offline pages locally via <code class="px-1 bg-[#121212] border border-[#333333]">localStorage</code>, <code class="px-1 bg-[#121212] border border-[#333333]">sessionStorage</code>, and <code class="px-1 bg-[#121212] border border-[#333333]">Cache Storage</code>:',
      localKeysHtml: [
        '• <strong class="text-white">ps_feed_metrics_v1</strong> : Short-term cache (5 min) for feed view/like/comment counts',
        '• <strong class="text-white">ps_view_* / ps_liked_*</strong> : 24-hour duplicate-view prevention timestamp and like state',
        '• <strong class="text-white">ps_comment_device_token / ps_comment_nick / ps_comment_last_post_ts</strong> : Anonymous device token, last nickname, and 15-second rate-limit timestamp',
        '• <strong class="text-white">ps_comments_cache_* / ps_csec_* / ps_cdel_* / ps_creport_* / ps_cpend_*</strong> : Offline comment cache, 4-digit PIN hash, delete/report state, and offline sync queue',
        '• <strong class="text-white">ps_trans_* (sessionStorage) / ps_analytics_consent</strong> : Session translation cache and user analytics/ad consent choice',
        '• <strong class="text-white">Cache Storage (survival-*)</strong> : Offline HTML pages, SVG/WebP diagrams, search index, and UI localization bundles',
      ],
      purgePrompt:
        'Use the controls below to immediately clear locally stored browser data and offline caches (preserving your opt-out preference) or toggle GA4/ad consent.',
      purgeBtnLabel: 'Clear Local Data & Offline Cache Now',
      consentBtnLabel: 'Toggle Analytics (GA4) & Ad Consent',
      purgeStatusDefault: 'localStorage, sessionStorage, and offline Cache Storage cleared for this browser.',
      sec4Title: '4. International Transfers, User Rights & Contact',
      sec4Intro:
        'Static CDN delivery, ads, analytics, and comment translation involve the following infrastructure providers (including transfers outside your country under applicable laws such as GDPR/CCPA):',
      sec4Headers: ['Provider / Region', 'Data & Method', 'Purpose & Retention'],
      sec4RowsHtml: [
        [
          'Google LLC (US &amp; Global · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Privacy Policy</a>)',
          'Ad/analytics cookies, anonymized traffic signals, Firebase counters/comments, font &amp; on-demand translation requests (HTTPS)',
          'AdSense ads, GA4 analytics, Firebase RTDB, Google Fonts, primary comment translation until deletion or termination',
        ],
        [
          'Cloudflare, Inc. (Global CDN · <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Privacy Policy</a>)',
          'HTTP connection IP and request headers (HTTPS)',
          'Static hosting and DDoS/security mitigation per standard CDN log retention',
        ],
        [
          'Tailwind Labs CDN (cdn.tailwindcss.com)',
          'HTTP IP and request headers when loading stylesheet runtime (HTTPS)',
          'Styling runtime delivery (cached locally after initial visit)',
        ],
        [
          'MyMemory / Translated.net (EU · <a href="https://mymemory.translated.net/doc/usagelimits.php" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Info</a>)',
          'Comment text only when user clicks "Translate"',
          'Fallback anonymous comment translation',
        ],
      ],
      sec4FooterHtml: (contactHref) => [
        '• <strong>Controlling Transfers &amp; Tracking:</strong> Click "Toggle Analytics (GA4) &amp; Ad Consent" above to opt out of analytics/personalized ads. Comment translation is only transmitted when you click "Translate".',
        `• <strong>Site Operator Contact:</strong> <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline break-all">${CONTACT_EMAIL}</a>`,
        `• <strong>Comment &amp; Data Deletion Requests:</strong> Comments can be deleted directly on the authoring device using your 4-digit PIN, or you may request removal by emailing above or visiting the <a href="${contactHref}" class="text-[#fde68a] underline">Contact page</a>.`,
      ],
    },
    terms: {
      badge: 'Terms of Service & Safety Disclaimer',
      updated: 'Updated: December 14, 2026',
      h1: 'Disaster Preparedness Education & Field Safety Disclaimer',
      intro:
        'By reading or saving content from Survival Protocol (survival-protocol.com) offline, you agree to the following terms and safety disclaimers.',
      sec1Title: '1. Educational Purpose & Free Ad-Supported Access',
      sec1BodyHtml:
        'All guides on this site are provided for <strong>emergency preparedness education and general reference</strong>. No paid subscription or account is required to read or save guides offline. Third-party advertisements (such as Google AdSense) may appear to help cover domain and hosting costs.',
      sec2Title: '2. Not Medical Advice or a Substitute for Emergency Services',
      sec2P1Html:
        'Health, hygiene, and first-aid instructions on this site <strong>cannot replace licensed medical diagnosis, treatment, or professional emergency medical services</strong>.',
      sec2P2Html:
        'In real emergencies involving severe trauma, bleeding, breathing difficulty, poisoning, high fever, or infection, <strong>call 911, 112, 999, 119, or your local emergency dispatch immediately</strong> before attempting self-care.',
      sec3Title: '3. Practice Safety & Legal Compliance',
      sec3BulletsHtml: [
        '<strong class="text-white">Fire, Burns &amp; Carbon Monoxide:</strong> Open flames, charcoal kilns, and improvised stoves carry serious fire and suffocation risks. Practice only in permitted outdoor areas with ventilation and extinguishing gear ready.',
        '<strong class="text-white">Wild Plants, Mushrooms &amp; Water Safety:</strong> Misidentifying toxic plants or improperly disinfecting water can cause severe poisoning or waterborne illness.',
        '<strong class="text-white">Compliance with Local Laws:</strong> Users must follow all local forestry, open-fire, wildlife, fishing, and public safety statutes during any outdoor practice and bear sole legal responsibility for their actions.',
      ],
      sec4Title: '4. No Warranty & Limitation of Liability',
      sec4Body:
        'All materials are provided "as is" based on general engineering and survival principles without warranties of any kind. Field outcomes vary widely depending on weather, materials, and user skill; the site operator assumes no liability for injuries or damages arising from using or practicing these guides.',
      sec5Title: '5. Permitted Use & Updates',
      sec5Body:
        'Guides and diagrams may be freely read, cached offline, and printed for personal preparedness and non-commercial study. For commercial redistribution, please email in advance. Content is updated whenever errors or safety standards require correction.',
      sec5ContactPrefix: 'Terms & disclaimer inquiries:',
    },
    contact: {
      badge: 'Contact & Error Reports',
      slaTag: 'Email · GitHub Open',
      h1: 'Contact & Safety Feedback Channels',
      intro:
        'Report typos, technical or measurement inaccuracies, missing safety warnings, copyright questions, or privacy requests here.',
      emergencyTitle: 'For Real Life-Threatening Emergencies',
      emergencyBodyHtml:
        'This contact channel is for website feedback only and is NOT an emergency hotline. In a real crisis or medical emergency, immediately contact <strong>911 / 112 / 999 / 119</strong> or your local rescue authorities.',
      emailTag: 'EMAIL',
      emailTitle: 'Email Inquiries & Removal Requests',
      emailDesc:
        'Send content corrections, safety suggestions, privacy/deletion requests, or general inquiries directly via email.',
      emailSubjectEncoded: encodeURIComponent('[Survival Protocol] Feedback & Correction'),
      emailBtn: 'Send Email Now ↗',
      githubTag: 'GITHUB ISSUES',
      githubTitle: 'Public Issues & Technical Feedback',
      githubDesc:
        'Submit numerical checks, diagram improvements, translation fixes, or PWA offline bug reports publicly on GitHub Issues.',
      githubBtn: 'Open Issue on GitHub ↗',
      guideTitle: 'Helpful Details to Include',
      guideBulletsHtml: [
        '<strong class="text-white">Target URL or Title:</strong> e.g. /en/protocol-01 or guide title',
        '<strong class="text-white">What Needs Fixing:</strong> Safety concern, measurement error, or translation mistake',
        '<strong class="text-white">Supporting Link (Optional):</strong> Official agency guideline or reference source',
      ],
      processTitle: 'Handling & Replies',
      processBody:
        'Submitted error and safety reports are reviewed and applied to the guides once verified, and inquiries requiring a reply are answered by email.',
    },
  },
  ja: {
    meta: {
      about: {
        title: 'サイトについて・利用案内 (About)',
        description:
          '停電・断水・通信途絶に備えるサバイバルガイドの紹介。運営目的、災害時にまず確認すべき公的防災機関、オフライン保存(PWA)、誤記連絡先のご案内。',
        categoryLabel: '運営案内',
        shortTitle: 'サイトについて',
      },
      privacy: {
        title: 'プライバシーポリシー (Privacy Policy)',
        description:
          '個人識別情報の非収集方針、Google AdSense DART Cookieとパーソナライズ広告の無効化、GA4匿名統計、Firebase指標、ローカルストレージ一覧。',
        categoryLabel: '運営ポリシー',
        shortTitle: 'プライバシーポリシー',
      },
      terms: {
        title: '利用規約・安全免責事項 (Terms of Service)',
        description:
          '無料教育公開と広告運営方針、専門医療・119救急の代替不可免責、消防法・森林法などの現地法令遵守義務、利用範囲のご案内。',
        categoryLabel: '運営ポリシー',
        shortTitle: '利用規約・免責事項',
      },
      contact: {
        title: 'お問い合わせ・誤記報告 (Contact)',
        description:
          'ガイドの誤字・安全上の追記提案、メール(zozero94@gmail.com)およびGitHub Issues窓口、実際の緊急時の119/110通報案内。',
        categoryLabel: 'お問い合わせ',
        shortTitle: 'お問い合わせ',
      },
    },
    shell: {
      siteName: 'Survival Protocol（生存教本）',
      topAriaLabel: 'ページ案内',
      topBadge: 'オフライン閲覧対応・防災サバイバルガイド',
      topFreeTag: '無料教育資料',
      topBackAll: '← 全ガイド一覧',
      headerMobileBrand: '生存教本',
      headerDesktopBrand: '生存教本・防災サバイバルガイド',
      headerBackList: '← 一覧へ',
      consentDenied: '(現在: 拒否)',
      consentGranted: '(現在: 許可)',
      purgeStatusDenied:
        'ローカルストレージ・セッション・オフラインキャッシュを削除しました（広告・統計の拒否設定は保持されます）。',
      purgeStatusAll:
        'このブラウザの localStorage、sessionStorage、オフライン Cache Storage をすべて削除しました。',
      purgeBtnDone: 'ローカルデータ削除完了',
      consentToastDenied: 'アクセス統計(GA4)とパーソナライズ広告を拒否(Denied)に設定しました。',
      consentToastGranted: 'アクセス統計(GA4)と広告設定を許可(Granted)に設定しました。',
    },
    about: {
      badge: '防災サバイバルガイド紹介',
      freeTag: '無料閲覧・オフライン対応',
      h1: 'サイトについて・利用案内',
      intro:
        '停電・断水・通信途絶などの非常事態に備え、身近な資材や自然物の活用原理をまとめた個人運営の防災サバイバルガイドです。会員登録不要でどなたでも無料で閲覧でき、印刷やオフライン保存にも対応しています。',
      cards: [
        { label: '運営形態', title: '個人による独立運営サイト', desc: '特定機関と無関係の防災・教育参考資料' },
        { label: 'オフライン閲覧', title: 'ブラウザ自動保存に対応', desc: '一度開けば圏外でも閲覧・印刷可能' },
        { label: '誤記・安全報告', title: 'メール・GitHubで随時受付', desc: '誤りや危険箇所をご連絡いただければ確認後修正' },
      ],
      sec1Title: '1. サイトの目的と掲載内容',
      sec1Sub: '日常の備え・基礎原理',
      sec1P1Html:
        '平時および通常の災害時には、市販の防災用品と公的機関の避難指示に従うことが最も安全で確実です。本サイトは<strong>市販の防災グッズや公的支援が利用できる場合はそれを最優先する</strong>ことを前提とし、物資や通信が一時的に途絶えた状況に備える基礎知識の参考用として作成されています。',
      sec1P2:
        '難解な専門用語を避け、手順・図解・トラブル対応Q&A・致命的なミスの注意点をセットで掲載しています。',
      topics: [
        { title: '水・食料・保存 (FOOD)', desc: '簡易ろ過、煮沸消毒、太陽熱蒸留、飲料水の衛生管理など水系感染症予防を中心とします。' },
        { title: '火・シェルター・保温 (SHELTER)', desc: '低体温症を防ぐ断熱構造、小型炉の運用、一酸化炭素換気、火災・山林火災防止を扱います。' },
        { title: '道具・衣服・工作 (TOOLS)', desc: '身近な資材や自然素材を用いた固定・補修技術と、作業時の手・目の保護ルールを解説します。' },
        { title: '素材・医薬・衛生 (MATERIALS · MEDICINE)', desc: '基本衛生管理、傷口の洗浄、有毒植物や化学物質の回避基準を示し、重傷時は直ちに医療機関への搬送を推奨します。' },
      ],
      sec2Title: '2. 実際の緊急時にまず確認すべき公的機関',
      sec2Sub: '公的指示を最優先',
      sec2Intro:
        '本サイトは非常時に備える参考教育資料です。実際に災害や事故が発生した場合は、お住まいの地域の公的機関・専門機関が発表する最新情報を最優先してください。',
      officialLinks: [
        { org: '内閣府防災情報・気象庁・各自治体の防災ポータル', desc: '地震・台風・大雨・停電・断水時の公式避難情報および防災行動要領' },
        { org: '消防庁・林野庁・厚生労働省など関係行政機関', desc: '火災・一酸化炭素中毒の予防、山林火災防止、感染症・衛生対策の指針' },
        { org: '日本赤十字社・世界保健機関(WHO)', desc: '応急手当の基本手順および非常時の飲料水衛生ガイドライン' },
      ],
      noticeTitle: '内容修正および非提携のご案内',
      noticeBodyHtml: (contactHref) =>
        `記事内に誤った数値や説明、安全上追記すべき注意点を見つけた場合は、<a href="${contactHref}" class="text-[#fde68a] underline">お問い合わせページ</a>またはメール(<a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline">${CONTACT_EMAIL}</a>)よりお知らせください。確認のうえ修正し、更新日時を反映します。`,
      nonAffiliation:
        '※ 独立運営に関する注記: 本サイトは個人が運営する独立した教育参考サイトであり、上記の政府機関・国際機関との公式提携や認定関係はありません。',
      sec3Title: '3. オフライン閲覧機能および広告運営について',
      sec3Sub: 'PWA・無料公開',
      pwaTitle: 'オフライン保存・印刷対応 (PWA)',
      pwaBody:
        'Service WorkerによりHTMLページ・図面・検索インデックスをブラウザに保存するため、機内モードや通信障害時でも閲覧でき、A4/PDF印刷にも対応しています。',
      adsTitle: '無料閲覧と広告掲載について',
      adsBody:
        '本サイトの全ガイドは登録不要・無料で閲覧できます。ドメインやサーバー等の維持費を賄うため、ページ内にGoogle AdSense広告が表示される場合があります。',
      linkPrivacy: 'プライバシーポリシーを見る',
      linkTerms: '利用規約・安全免責を見る',
      linkContact: 'お問い合わせ・誤記報告',
    },
    privacy: {
      badge: 'プライバシーポリシー・広告Cookie通知',
      updated: '最終改定日: 2026年12月14日',
      h1: 'プライバシーポリシー',
      intro:
        'Survival Protocol（survival-protocol.com）は会員登録やログインを必要とせず、氏名・住所・電話番号などの直接的な個人識別情報(PII)を収集・販売しません。無料公開の維持および統計・コメント機能提供のため、第三者広告Cookieと匿名技術データを取り扱う内容を以下に開示します。',
      sec1Title: '1. Google AdSense および第三者広告Cookie（DART Cookie）について',
      sec1P1Html:
        '本サイトは運営・ホスティング費用を賄うため、第三者配信事業者である <strong>Google LLC (Google AdSense)</strong> の広告を掲載しています。Googleを含む第三者配信事業者は、利用者の過去の本サイトまたは他サイトへのアクセス履歴に基づき適切な広告を配信するため <strong>Cookie（DART Cookie等、例: <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gads</code>, <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gpi</code>）</strong> を使用する場合があります。',
      sec1BulletsHtml: [
        '広告Cookieの使用により、Googleおよびそのパートナーは本サイトや他のサイトへのアクセス情報に基づいたパーソナライズ広告を表示できます。',
        '<strong>パーソナライズ広告の無効化(オプトアウト):</strong> 利用者は下記リンクからいつでも広告のカスタマイズを無効にできます。',
        '<strong>EEA・英国等の訪問者:</strong> GDPR等の同意規制が適用される地域では、Googleの同意管理基準に従って非パーソナライズ広告等の選択が尊重されます。',
      ],
      btnAdsSettings: 'Google広告設定で無効化する ↗',
      btnAdsPolicy: 'Google広告とCookieポリシー ↗',
      btnAboutAds: '第三者広告の一括無効化 (AboutAds) ↗',
      sec2Title: '2. 匿名アクセス統計 (GA4) およびリアルタイム機能 (Firebase)',
      sec2Intro:
        'コンテンツ改善と匿名フィードバック機能のため、個人を特定しない最小限の技術データのみを処理します。',
      sec2Headers: ['サービス / 機能', '処理項目', '目的・保持'],
      sec2Rows: [
        ['Google Analytics 4', '閲覧パス、言語設定、端末種別、大まかな地域統計', 'IP匿名化に基づくトラフィック計測および品質改善'],
        ['Firebase Realtime Database', '記事別閲覧数・いいね数、匿名コメント（ニックネーム、本文、4桁PINハッシュ、端末トークンハッシュ）', '並び替え指標の提供および投稿者本人の編集・削除検証'],
        ['Google Translate (GTX) / MyMemory', '利用者が「翻訳を見る」を押したコメント本文のみ送信', '7言語でのコメント翻訳表示およびセッションキャッシュ'],
      ],
      sec3Title: '3. ブラウザローカル保存・オフラインキャッシュ (PWA) キー一覧',
      sec3IntroHtml:
        '設定保持およびオフライン閲覧のため、ブラウザの <code class="px-1 bg-[#121212] border border-[#333333]">localStorage</code>、<code class="px-1 bg-[#121212] border border-[#333333]">sessionStorage</code>、<code class="px-1 bg-[#121212] border border-[#333333]">Cache Storage</code> に以下のデータが保存されます。',
      localKeysHtml: [
        '• <strong class="text-white">ps_feed_metrics_v1</strong> : 閲覧・いいね・コメント数の短期キャッシュ (5分間)',
        '• <strong class="text-white">ps_view_* / ps_liked_*</strong> : 24時間重複カウント防止タイムスタンプおよびいいね状態',
        '• <strong class="text-white">ps_comment_device_token / ps_comment_nick / ps_comment_last_post_ts</strong> : 端末トークン、最終ニックネーム、15秒連投制限',
        '• <strong class="text-white">ps_comments_cache_* / ps_csec_* / ps_cdel_* / ps_creport_* / ps_cpend_*</strong> : オフラインコメントキャッシュ、4桁PINハッシュ、削除・通報履歴',
        '• <strong class="text-white">ps_trans_* (sessionStorage) / ps_analytics_consent</strong> : 翻訳一時キャッシュおよび統計・広告同意設定',
        '• <strong class="text-white">Cache Storage (survival-*)</strong> : オフライン閲覧用HTML、図面、検索インデックス、UI辞書',
      ],
      purgePrompt:
        '下のボタンから、このブラウザに保存されたローカルデータとオフラインキャッシュを即時に削除（拒否設定は保持）したり、統計・広告同意を切り替えたりできます。',
      purgeBtnLabel: 'ローカルデータとオフラインキャッシュを今すぐ削除',
      consentBtnLabel: '統計(GA4)と広告の同意を切り替え',
      purgeStatusDefault: 'このブラウザの localStorage、sessionStorage、Cache Storage をすべて削除しました。',
      sec4Title: '4. 外部クラウド送信・利用者の権利・お問い合わせ窓口',
      sec4Intro:
        '静的配信・広告・統計・コメント翻訳のために以下の外部サービスを経由する場合があります（各国・地域の法令に準拠）。',
      sec4Headers: ['事業者 / 地域', '送信項目・方法', '目的・期間'],
      sec4RowsHtml: [
        [
          'Google LLC (米国・グローバル · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">プライバシーポリシー</a>)',
          '広告・統計Cookie、匿名指標、Firebaseデータ、フォント/翻訳リクエスト (HTTPS)',
          'AdSense配信、GA4計測、Firebase DB、Google Fonts、コメント一次翻訳',
        ],
        [
          'Cloudflare, Inc. (グローバルCDN · <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">プライバシーポリシー</a>)',
          'HTTP接続IP・リクエストヘッダ (HTTPS)',
          '静的ページ配信およびDDoS・セキュリティ保護',
        ],
        [
          'Tailwind Labs CDN (cdn.tailwindcss.com)',
          'スタイル取得時のHTTP接続IP・ヘッダ (HTTPS)',
          'レイアウトスタイルの提供',
        ],
        [
          'MyMemory / Translated.net (EU · <a href="https://mymemory.translated.net/doc/usagelimits.php" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">案内</a>)',
          '「翻訳を見る」押下時のコメント本文のみ',
          'フォールバック匿名翻訳の返却',
        ],
      ],
      sec4FooterHtml: (contactHref) => [
        '• <strong>送信の制限方法:</strong> 上の同意切替ボタンで統計・パーソナライズ広告を拒否できます。コメント翻訳はクリックしない限り外部送信されません。',
        `• <strong>運営者連絡先:</strong> <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline break-all">${CONTACT_EMAIL}</a>`,
        `• <strong>データ削除請求:</strong> 投稿したコメントは投稿端末の4桁PINで即時削除できるほか、メールまたは<a href="${contactHref}" class="text-[#fde68a] underline">お問い合わせページ</a>からもご依頼いただけます。`,
      ],
    },
    terms: {
      badge: '利用規約・安全免責事項',
      updated: '改定日: 2026年12月14日',
      h1: '防災教育および安全免責事項',
      intro:
        'Survival Protocol（survival-protocol.com）を閲覧またはオフライン保存して利用される場合、以下の規約および免責基準に同意したものとみなします。',
      sec1Title: '1. 教育目的および広告による無料公開方針',
      sec1BodyHtml:
        '本サイトの全コンテンツは停電・断水・自然災害等の非常時に備える<strong>公益的教育・参考目的</strong>で作成されています。閲覧やオフライン保存に料金はかかりませんが、サーバー・ドメイン維持費を賄うためGoogle AdSense等の第三者広告が表示される場合があります。',
      sec2Title: '2. 医療診断・救急機関の代替不可について',
      sec2P1Html:
        '本サイトの医薬・衛生・応急手当に関する案内は、<strong>医師の診断・治療または119番等の専門救急医療体制を代替するものではありません。</strong>',
      sec2P2Html:
        '実際の災害や事故で重傷・出血・呼吸困難・中毒・高熱などが生じた場合は、自己処置を試みる前に<strong>直ちに119（警察は110、海外は911/112）などの公的緊急機関へ通報</strong>してください。',
      sec3Title: '3. 平時の実習安全ルールおよび法令遵守義務',
      sec3BulletsHtml: [
        '<strong class="text-white">火災・火傷・一酸化炭素中毒の防止:</strong> 着火や燃焼器具の扱いは火災・酸欠の危険を伴うため、許可された屋外空間と十分な換気・消火準備のもとで安全にご確認ください。',
        '<strong class="text-white">野生植物・キノコ・水質の注意:</strong> 有毒植物の誤食や不十分な消毒は重大な中毒・感染症を招く恐れがあります。',
        '<strong class="text-white">現地法令の遵守:</strong> 消防法、森林法、自然公園法、各自治体の条例およびお住まいの国の法令を必ず遵守し、法令違反に関する責任は利用者ご本人が負うものとします。',
      ],
      sec4Title: '4. 無保証原則および責任の制限',
      sec4Body:
        '本サイトの情報は一般的な工学・生活原理に基づき「現状のまま」提供されます。気象条件・資材状態・技能により結果は異なるため特定の生存や成功を法的に保証するものではなく、利用により生じた損害・事故について運営者は一切の責任を負いません。',
      sec5Title: '5. 利用範囲および内容の改定',
      sec5Body:
        '掲載テキスト・図面は個人学習および防災準備のための閲覧・オフライン保存・家庭内印刷に自由にご利用いただけます。商用再配布については事前に下記メールへご相談ください。誤りや安全基準の変更があれば確認次第随時修正します。',
      sec5ContactPrefix: '規約・免責に関するお問い合わせ:',
    },
    contact: {
      badge: 'お問い合わせ・誤記報告',
      slaTag: 'メール・GitHub 随時受付',
      h1: 'お問い合わせ・誤記・安全情報窓口',
      intro:
        '記事の誤字脱字、数値や手順の誤り、安全上の注意事項の追記提案、著作権・プライバシーに関するお問い合わせ窓口です。',
      emergencyTitle: '実際の災害・救急発生時のお願い',
      emergencyBodyHtml:
        '本窓口はサイト編集・運営用であり、リアルタイムの救助ホットラインではありません。命に関わる緊急時は直ちに<strong>119（火災・救急）</strong>、<strong>110（警察）</strong>または現地の緊急通報窓口へご連絡ください。',
      emailTag: 'メール窓口',
      emailTitle: '電子メールでのご連絡',
      emailDesc:
        '誤記修正のご連絡、安全注記の提案、データ削除依頼、サイト運営に関するお問い合わせを受け付けています。',
      emailSubjectEncoded: encodeURIComponent('[Survival Protocol] お問い合わせ・誤記報告'),
      emailBtn: 'メールアプリを開く ↗',
      githubTag: 'GITHUB ISSUES',
      githubTitle: '公開Issue・技術フィードバック',
      githubDesc:
        '手順・数値の検証、図面の改善提案、翻訳修正、PWAオフライン不具合はGitHub Issuesからもご報告いただけます。',
      githubBtn: 'GitHub Issuesで報告する ↗',
      guideTitle: 'ご連絡時に添えていただくと助かる情報',
      guideBulletsHtml: [
        '<strong class="text-white">対象ページのURLまたはタイトル:</strong> 例） /ja/protocol-01',
        '<strong class="text-white">修正・補足が必要な箇所:</strong> 安全リスク、数値誤り、誤訳など',
        '<strong class="text-white">参考情報（任意）:</strong> 公的機関の案内URLや出典情報',
      ],
      processTitle: '対応について',
      processBody:
        'お寄せいただいた誤記・安全情報は確認でき次第記事に反映し、返信が必要なお問い合わせにはメールにて順次お返事いたします。',
    },
  },
  es: {
    meta: {
      about: {
        title: 'Acerca del sitio y Guía de Uso',
        description:
          'Propósito de Survival Protocol, organismos oficiales de emergencia a consultar primero, lectura offline (PWA) y canales de corrección.',
        categoryLabel: 'Información',
        shortTitle: 'Acerca de',
      },
      privacy: {
        title: 'Política de Privacidad',
        description:
          'Recopilación mínima de datos, cookies DART de Google AdSense y exclusión voluntaria, métricas anónimas GA4/Firebase y almacenamiento local.',
        categoryLabel: 'Políticas',
        shortTitle: 'Privacidad',
      },
      terms: {
        title: 'Términos de Uso y Descargo de Seguridad',
        description:
          'Acceso educativo gratuito con anuncios, no sustitución de atención médica ni servicios 911/112, cumplimiento legal y alcance de uso.',
        categoryLabel: 'Políticas',
        shortTitle: 'Términos y Descargo',
      },
      contact: {
        title: 'Contacto y Reportes',
        description:
          'Envíe correcciones, avisos de seguridad o consultas por correo (zozero94@gmail.com) o GitHub Issues. Aviso de emergencias 911/112.',
        categoryLabel: 'Contacto',
        shortTitle: 'Contacto',
      },
    },
    shell: {
      siteName: 'Survival Protocol',
      topAriaLabel: 'Información',
      topBadge: 'Lectura sin conexión · Guía de preparación ante desastres',
      topFreeTag: 'Material educativo gratuito',
      topBackAll: '← Todas las guías',
      headerMobileBrand: 'PROTOCOLO',
      headerDesktopBrand: 'PROTOCOLO DE SUPERVIVENCIA // GUÍA',
      headerBackList: '← Volver al índice',
      consentDenied: '(Actual: Rechazado)',
      consentGranted: '(Actual: Permitido)',
      purgeStatusDenied:
        'Se eliminaron localStorage, sessionStorage y Cache Storage offline (se mantiene su rechazo).',
      purgeStatusAll:
        'Se han eliminado todos los datos en localStorage, sessionStorage y Cache Storage offline.',
      purgeBtnDone: 'Datos locales eliminados',
      consentToastDenied: 'Estadísticas (GA4) y anuncios personalizados configurados en Rechazado.',
      consentToastGranted: 'Estadísticas (GA4) y consentimiento de anuncios configurados en Permitido.',
    },
    about: {
      badge: 'Guía de Preparación ante Desastres',
      freeTag: 'Acceso gratuito · Offline',
      h1: 'Acerca del sitio y Guía de Uso',
      intro:
        'Survival Protocol es una guía educativa independiente pensada para cortes de luz, agua o comunicaciones, explicando principios básicos con materiales cotidianos y naturales. Es gratuita, sin registro, imprimible y compatible con lectura sin conexión.',
      cards: [
        { label: 'Operación', title: 'Sitio independiente', desc: 'Material educativo sin afiliación oficial' },
        { label: 'Modo Offline', title: 'Guardado automático PWA', desc: 'Consulte o imprima sin conexión tras la primera visita' },
        { label: 'Correcciones', title: 'Correo y GitHub activos', desc: 'Envíe errores o avisos de seguridad en cualquier momento' },
      ],
      sec1Title: '1. Propósito del sitio',
      sec1Sub: 'Preparación · Principios prácticos',
      sec1P1Html:
        'En condiciones normales, el equipo comercial certificado y las instrucciones de rescate oficiales son siempre la opción más rápida y segura. Este sitio parte de <strong>priorizar siempre equipos comerciales e indicaciones oficiales</strong> y sirve solo como referencia si los suministros fallan temporalmente.',
      sec1P2:
        'Evitamos tecnicismos innecesarios para ofrecer pasos claros, diagramas numerados, preguntas frecuentes y advertencias de errores críticos.',
      topics: [
        { title: 'Agua, Alimentos y Conservación (FOOD)', desc: 'Filtrado básico, desinfección por ebullición, destilación solar e higiene hídrica.' },
        { title: 'Fuego, Refugio y Calor (SHELTER)', desc: 'Aislamiento térmico, ventilación contra monóxido de carbono y prevención de incendios.' },
        { title: 'Herramientas y Oficios (TOOLS)', desc: 'Uniones improvisadas, reparaciones de emergencia y protección visual/manual.' },
        { title: 'Materiales e Higiene Médica (MATERIALS · MEDICINE)', desc: 'Higiene básica, lavado inicial de heridas, evitación de plantas tóxicas y atención médica urgente ante lesiones graves.' },
      ],
      sec2Title: '2. Canales oficiales a consultar primero en emergencias',
      sec2Sub: 'Prioridad oficial',
      sec2Intro:
        'Esta web es una referencia educativa general. Ante una emergencia real, siga siempre en primer lugar las indicaciones de protección civil y servicios sanitarios de su país o localidad.',
      officialLinks: [
        { org: 'Portales oficiales de Protección Civil y Gestión de Desastres locales', desc: 'Alertas meteorológicas, órdenes de evacuación y albergues oficiales' },
        { org: 'Cuerpos de Bomberos, Autoridades Forestales y Salud Pública', desc: 'Prevención de incendios, intoxicación por CO y alertas sanitarias oficiales' },
        { org: 'Cruz Roja / IFRC y Organización Mundial de la Salud (OMS)', desc: 'Primeros auxilios básicos y guías de salubridad del agua en emergencias' },
      ],
      noticeTitle: 'Correcciones y aviso de no afiliación',
      noticeBodyHtml: (contactHref) =>
        `Si detecta errores de medida, instrucciones imprecisas o avisos de seguridad pendientes, escríbanos desde <a href="${contactHref}" class="text-[#fde68a] underline">Contacto</a> o a <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline">${CONTACT_EMAIL}</a>.`,
      nonAffiliation:
        'Aviso: Este sitio es un proyecto educativo independiente y no mantiene afiliación ni respaldo oficial de ningún organismo gubernamental o internacional.',
      sec3Title: '3. Lectura offline y publicidad',
      sec3Sub: 'PWA · Acceso libre',
      pwaTitle: 'Guardado sin conexión e impresión (PWA)',
      pwaBody:
        'Mediante Service Worker se almacenan páginas, diagramas e índice de búsqueda localmente para funcionar sin internet e imprimir en A4/PDF.',
      adsTitle: 'Gratuidad y anuncios Google AdSense',
      adsBody:
        'Todas las guías son gratuitas y sin registro. Pueden mostrarse anuncios de Google AdSense para cubrir costos de dominio y alojamiento.',
      linkPrivacy: 'Ver Política de Privacidad',
      linkTerms: 'Ver Términos y Descargo',
      linkContact: 'Contacto y Reportes',
    },
    privacy: {
      badge: 'Política de Privacidad y Cookies',
      updated: 'Actualización: 14 de diciembre de 2026',
      h1: 'Política de Privacidad',
      intro:
        'Survival Protocol (survival-protocol.com) no solicita cuentas ni recopila ni vende datos identificativos directos (nombre, teléfono o documento). Para financiar el acceso gratuito y ofrecer estadísticas y comentarios, se utilizan cookies publicitarias de terceros y datos técnicos anónimos.',
      sec1Title: '1. Google AdSense y cookies publicitarias (DART)',
      sec1P1Html:
        'Mostramos anuncios de <strong>Google LLC (Google AdSense)</strong> para cubrir hosting y mantenimiento. Proveedores terceros, incluido Google, usan <strong>cookies (como DART, <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gads</code> y <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gpi</code>)</strong> según sus visitas previas a este u otros sitios.',
      sec1BulletsHtml: [
        'Las cookies de publicidad permiten a Google y sus socios mostrar anuncios basados en visitas anteriores.',
        '<strong>Desactivar publicidad personalizada:</strong> Puede inhabilitarla en cualquier momento con los enlaces inferiores.',
        '<strong>Visitantes en el EEE y Reino Unido:</strong> Se respetan las normas de consentimiento vigentes (RGPD) y la elección entre anuncios personalizados o no personalizados.',
      ],
      btnAdsSettings: 'Configuración de Anuncios Google ↗',
      btnAdsPolicy: 'Política de Anuncios y Cookies de Google ↗',
      btnAboutAds: 'Excluir publicidad de terceros (AboutAds) ↗',
      sec2Title: '2. Estadísticas anónimas (GA4) y funciones en tiempo real (Firebase)',
      sec2Intro: 'Solo procesamos datos técnicos mínimos sin identificación directa:',
      sec2Headers: ['Servicio', 'Datos procesados', 'Finalidad'],
      sec2Rows: [
        ['Google Analytics 4', 'Rutas visitadas, idioma, tipo de dispositivo, región aproximada', 'Medición anónima con IP enmascarada'],
        ['Firebase Realtime Database', 'Contadores de vistas/likes y comentarios anónimos (apodo, texto, hash PIN de 4 dígitos, hash de dispositivo)', 'Ordenamiento de guías y verificación de edición/eliminación por el autor'],
        ['Google Translate (GTX) / MyMemory', 'Texto del comentario solo al pulsar "Traducir"', 'Traducción bajo demanda en 7 idiomas y caché de sesión'],
      ],
      sec3Title: '3. Almacenamiento local y caché offline (PWA)',
      sec3IntroHtml:
        'El navegador guarda preferencias y páginas offline mediante <code class="px-1 bg-[#121212] border border-[#333333]">localStorage</code>, <code class="px-1 bg-[#121212] border border-[#333333]">sessionStorage</code> y <code class="px-1 bg-[#121212] border border-[#333333]">Cache Storage</code>:',
      localKeysHtml: [
        '• <strong class="text-white">ps_feed_metrics_v1</strong> : Caché breve (5 min) de métricas del índice',
        '• <strong class="text-white">ps_view_* / ps_liked_*</strong> : Control anti-duplicado de vistas (24 h) y estado de me gusta',
        '• <strong class="text-white">ps_comment_device_token / ps_comment_nick / ps_comment_last_post_ts</strong> : Token de dispositivo, último apodo y pausa de 15 s',
        '• <strong class="text-white">ps_comments_cache_* / ps_csec_* / ps_cdel_* / ps_creport_* / ps_cpend_*</strong> : Caché offline de comentarios, hash PIN y cola pendiente',
        '• <strong class="text-white">ps_trans_* (sessionStorage) / ps_analytics_consent</strong> : Caché de traducción y preferencia de consentimiento',
        '• <strong class="text-white">Cache Storage (survival-*)</strong> : HTML offline, diagramas SVG/WebP, índice de búsqueda e interfaz',
      ],
      purgePrompt:
        'Puede borrar al instante los datos locales y caché offline (manteniendo su rechazo de consentimiento) o cambiar su consentimiento de estadísticas y anuncios:',
      purgeBtnLabel: 'Eliminar datos locales y caché offline',
      consentBtnLabel: 'Cambiar consentimiento GA4 y Anuncios',
      purgeStatusDefault: 'localStorage, sessionStorage y Cache Storage offline eliminados.',
      sec4Title: '4. Transferencias internacionales, derechos y responsable',
      sec4Intro:
        'El alojamiento CDN, anuncios, analítica y traducción operan mediante los siguientes proveedores:',
      sec4Headers: ['Proveedor', 'Datos y método', 'Uso y conservación'],
      sec4RowsHtml: [
        [
          'Google LLC (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Política de privacidad</a>)',
          'Cookies publicitarias/GA4, métricas anónimas, datos Firebase, fuentes y traducción (HTTPS)',
          'AdSense, GA4, Firebase RTDB, Google Fonts y traducción primaria',
        ],
        [
          'Cloudflare, Inc. (<a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Política</a>)',
          'IP y cabeceras HTTP de conexión (HTTPS)',
          'Distribución estática y protección DDoS',
        ],
        [
          'Tailwind Labs CDN (cdn.tailwindcss.com)',
          'IP y cabeceras HTTP al cargar estilos (HTTPS)',
          'Estilos de diseño',
        ],
        [
          'MyMemory / Translated.net (<a href="https://mymemory.translated.net/doc/usagelimits.php" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Info</a>)',
          'Texto del comentario solo si pulsa "Traducir"',
          'Traducción secundaria de respaldo',
        ],
      ],
      sec4FooterHtml: (contactHref) => [
        '• <strong>Control de datos:</strong> Use el botón superior para rechazar analítica y anuncios personalizados.',
        `• <strong>Contacto del responsable:</strong> <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline break-all">${CONTACT_EMAIL}</a>`,
        `• <strong>Eliminación de comentarios:</strong> Puede borrar sus comentarios con su PIN de 4 dígitos o escribirnos mediante el correo o <a href="${contactHref}" class="text-[#fde68a] underline">Contacto</a>.`,
      ],
    },
    terms: {
      badge: 'Términos de Uso y Descargo',
      updated: 'Actualizado: 14 de diciembre de 2026',
      h1: 'Términos de Educación Preventiva y Descargo de Seguridad',
      intro:
        'Al consultar o guardar sin conexión Survival Protocol (survival-protocol.com), acepta las siguientes condiciones y advertencias.',
      sec1Title: '1. Fines educativos y gratuidad con anuncios',
      sec1BodyHtml:
        'El contenido tiene fines exclusivamente <strong>educativos y de preparación ante emergencias</strong>. El acceso y guardado offline son gratuitos; pueden mostrarse anuncios de Google AdSense para sostener dominio y servidor.',
      sec2Title: '2. No sustituye atención médica ni servicios de emergencia',
      sec2P1Html:
        'Estas guías de higiene o primeros auxilios <strong>no sustituyen diagnósticos médicos ni servicios profesionales de emergencia</strong>.',
      sec2P2Html:
        'Ante traumatismos graves, hemorragias, dificultad respiratoria o intoxicación, <strong>llame de inmediato al 911 / 112</strong> o al número local de emergencia.',
      sec3Title: '3. Práctica segura y cumplimiento legal',
      sec3BulletsHtml: [
        '<strong class="text-white">Prevención de incendios y CO:</strong> Practique solo en espacios autorizados y bien ventilados con medios de extinción.',
        '<strong class="text-white">Plantas silvestres y agua:</strong> La identificación errónea o desinfección incompleta puede ser mortal.',
        '<strong class="text-white">Cumplimiento legal:</strong> Respete todas las leyes locales forestales, contra incendios y ambientales; cada usuario es responsable de sus actos.',
      ],
      sec4Title: '4. Sin garantía y limitación de responsabilidad',
      sec4Body:
        'El material se ofrece tal cual ("como está") según principios generales, sin garantía legal de resultado ni responsabilidad del operador por lesiones o daños derivados de su uso.',
      sec5Title: '5. Alcance de uso y actualizaciones',
      sec5Body:
        'Permitido para lectura personal, guardado offline e impresión doméstica. Para uso comercial contacte primero por correo. Corregimos errores conforme se detectan.',
      sec5ContactPrefix: 'Consultas legales o de términos:',
    },
    contact: {
      badge: 'Contacto y Reportes',
      slaTag: 'Correo · GitHub abiertos',
      h1: 'Contacto y Avisos de Seguridad',
      intro:
        'Canal para reportar erratas, correcciones técnicas, mejoras de seguridad, solicitudes de privacidad o dudas generales.',
      emergencyTitle: 'En caso de emergencia real',
      emergencyBodyHtml:
        'Este contacto es solo para mantenimiento web, NO es un servicio de rescate. En emergencias reales llame al <strong>911 / 112</strong> o al número de emergencia local.',
      emailTag: 'CORREO',
      emailTitle: 'Contacto por correo electrónico',
      emailDesc: 'Envíe correcciones, sugerencias de seguridad o solicitudes de eliminación directamente por email.',
      emailSubjectEncoded: encodeURIComponent('[Survival Protocol] Contacto y corrección'),
      emailBtn: 'Enviar correo ahora ↗',
      githubTag: 'GITHUB ISSUES',
      githubTitle: 'Incidencias públicas y feedback técnico',
      githubDesc: 'Reporte mejoras de diagramas, traducciones o fallos PWA offline mediante GitHub Issues.',
      githubBtn: 'Abrir incidencia en GitHub ↗',
      guideTitle: 'Datos útiles al enviar un reporte',
      guideBulletsHtml: [
        '<strong class="text-white">URL o título de la guía:</strong> ej. /es/protocol-01',
        '<strong class="text-white">Detalle a corregir:</strong> Riesgo de seguridad, cifra o error de traducción',
        '<strong class="text-white">Fuente de referencia (opcional):</strong> Enlace oficial o guía técnica',
      ],
      processTitle: 'Gestión y respuestas',
      processBody:
        'Los avisos confirmados se incorporan en las guías lo antes posible y las consultas que requieran respuesta se contestan por correo.',
    },
  },
  de: {
    meta: {
      about: {
        title: 'Über diese Seite & Nutzungshinweise (About)',
        description:
          'Zweck von Survival Protocol, offizielle Notfallstellen als oberste Priorität, Offline-Nutzung (PWA) und Kontakt für Korrekturen.',
        categoryLabel: 'Info',
        shortTitle: 'Über diese Seite',
      },
      privacy: {
        title: 'Datenschutzerklärung (Privacy Policy)',
        description:
          'Minimale Datenerhebung, Google AdSense DART-Cookies & Opt-out, anonyme GA4/Firebase-Statistik, lokaler Browserspeicher und DSGVO-Hinweise.',
        categoryLabel: 'Richtlinien',
        shortTitle: 'Datenschutz',
      },
      terms: {
        title: 'Nutzungsbedingungen & Haftungsausschluss',
        description:
          'Kostenloser werbefinanzierter Bildungszugang, kein Ersatz für ärztliche Hilfe oder Notruf 112/110, Einhaltung lokaler Gesetze und Nutzungsumfang.',
        categoryLabel: 'Richtlinien',
        shortTitle: 'Nutzungsbedingungen',
      },
      contact: {
        title: 'Kontakt & Fehlerberichte',
        description:
          'Fehler, Sicherheitshinweise oder Löschanfragen per E-Mail (zozero94@gmail.com) oder GitHub Issues melden. Notrufhinweis 112/110.',
        categoryLabel: 'Kontakt',
        shortTitle: 'Kontakt',
      },
    },
    shell: {
      siteName: 'Survival Protocol',
      topAriaLabel: 'Seitenhinweis',
      topBadge: 'Offline nutzbar · Ratgeber zur Krisenvorsorge',
      topFreeTag: 'Kostenloses Bildungsangebot',
      topBackAll: '← Alle Leitfäden',
      headerMobileBrand: 'PROTOKOLL',
      headerDesktopBrand: 'ÜBERLEBENSPROTOKOLL // RATGEBER',
      headerBackList: '← Zur Übersicht',
      consentDenied: '(Aktuell: Abgelehnt)',
      consentGranted: '(Aktuell: Erteilt)',
      purgeStatusDenied:
        'localStorage, sessionStorage und Offline-Cache gelöscht (Ihre Ablehnung bleibt gespeichert).',
      purgeStatusAll:
        'Alle Einträge in localStorage, sessionStorage und Offline-Cache wurden für diese Seite gelöscht.',
      purgeBtnDone: 'Lokale Daten gelöscht',
      consentToastDenied: 'Statistik (GA4) und personalisierte Werbung auf Abgelehnt gesetzt.',
      consentToastGranted: 'Statistik (GA4) und Werbeeinwilligung auf Erteilt gesetzt.',
    },
    about: {
      badge: 'Ratgeber zur Krisenvorsorge',
      freeTag: 'Kostenlos · Offline-fähig',
      h1: 'Über diese Seite & Nutzungshinweise',
      intro:
        'Survival Protocol ist ein privat betriebener Bildungsratgeber für Strom-, Wasser- und Netzausfälle. Er erklärt praxisnahe Grundlagen mit Alltags- und Naturmaterialien — kostenlos, ohne Registrierung, druckbar und offline speicherbar.',
      cards: [
        { label: 'Betrieb', title: 'Unabhängiges Einzelprojekt', desc: 'Private Bildungssammlung ohne Behördenbindung' },
        { label: 'Offline-Modus', title: 'Automatische Speicherung', desc: 'Einmal aufrufen, auch ohne Netz lesen & drucken' },
        { label: 'Korrekturen', title: 'E-Mail & GitHub offen', desc: 'Fehler oder Sicherheitslücken jederzeit melden' },
      ],
      sec1Title: '1. Zweck & Inhalte',
      sec1Sub: 'Krisenvorsorge · Grundlagen',
      sec1P1Html:
        'Im Alltag und bei normalen Notfällen sind geprüfte Handelsausrüstung und behördliche Anweisungen stets die sicherste Wahl. Diese Seite geht davon aus, dass <strong>geprüfte Notfallausrüstung und offizielle Warnungen Vorrang haben</strong>, und dient nur als Referenz bei vorübergehendem Ausfall.',
      sec1P2:
        'Statt komplizierter Fachsprache bieten wir Schritt-für-Schritt-Abläufe, nummerierte Diagramme, Praxis-FAQs und Warnungen vor schweren Fehlern.',
      topics: [
        { title: 'Wasser, Nahrung & Vorrat (FOOD)', desc: 'Einfache Filtration, Abkochen, Sonnendestillation und Trinkwasserhygiene.' },
        { title: 'Feuer, Schutz & Wärme (SHELTER)', desc: 'Kälteschutz-Isolierung, kleine Notkocher, CO-Belüftung und Brandschutz.' },
        { title: 'Werkzeug & Handwerk (TOOLS)', desc: 'Behelfsverbindungen, Notfallreparaturen sowie Hand- und Augenschutz.' },
        { title: 'Rohstoffe & Erste Hilfe (MATERIALS · MEDICINE)', desc: 'Basishygiene, Erstversorgung, Meiden giftiger Pflanzen/Chemikalien und sofortige Arztbehandlung bei schweren Verletzungen.' },
      ],
      sec2Title: '2. Offizielle Notfallstellen haben im Ernstfall Vorrang',
      sec2Sub: 'Behördenhinweise zuerst',
      sec2Intro:
        'Diese Website ist ein allgemeines Bildungsangebot. Befolgen Sie in einer realen Katastrophe oder einem medizinischen Notfall stets zuerst die aktuellen Anweisungen der Behörden Ihres Landes.',
      officialLinks: [
        { org: 'Bundesamt für Bevölkerungsschutz und Katastrophenhilfe (BBK) & regionale Portale', desc: 'Offizielle Unwetter-, Stromausfall- und Evakuierungshinweise' },
        { org: 'Feuerwehr, Forst- und Gesundheitsbehörden', desc: 'Vorgaben zu Brandschutz, Kohlenmonoxid, Waldbrand und Infektionsschutz' },
        { org: 'Rotes Kreuz / IFRC & Weltgesundheitsorganisation (WHO)', desc: 'Erste-Hilfe-Grundlagen und Notfall-Trinkwasserhygiene' },
      ],
      noticeTitle: 'Korrekturen & Unabhängigkeitshinweis',
      noticeBodyHtml: (contactHref) =>
        `Sollten Sie ungenaue Angaben oder fehlende Sicherheitshinweise entdecken, melden Sie dies über <a href="${contactHref}" class="text-[#fde68a] underline">Kontakt</a> oder per E-Mail an <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline">${CONTACT_EMAIL}</a>.`,
      nonAffiliation:
        'Hinweis: Dies ist ein unabhängiges Bildungsprojekt ohne offizielle Partnerschaft oder Zertifizierung durch staatliche oder internationale Stellen.',
      sec3Title: '3. Offline-Lesefunktion & Finanzierung',
      sec3Sub: 'PWA · Kostenloser Zugang',
      pwaTitle: 'Offline-Speicherung & Druck (PWA)',
      pwaBody:
        'Ein Service Worker speichert Seiten, Diagramme und Suchindex lokal für den Flugmodus sowie den A4/PDF-Druck.',
      adsTitle: 'Kostenloser Zugang & Google AdSense',
      adsBody:
        'Alle Anleitungen sind kostenlos und ohne Konto lesbar. Zur Deckung von Domain- und Hostingkosten können Google-AdSense-Anzeigen erscheinen.',
      linkPrivacy: 'Datenschutzerklärung ansehen',
      linkTerms: 'Nutzungsbedingungen & Haftung',
      linkContact: 'Kontakt & Fehler melden',
    },
    privacy: {
      badge: 'Datenschutz & Cookie-Hinweis',
      updated: 'Stand: 14. Dezember 2026',
      h1: 'Datenschutzerklärung',
      intro:
        'Survival Protocol (survival-protocol.com) erfordert keine Registrierung und erhebt oder verkauft keine direkten personenbezogenen Daten (Name, Adresse, Telefon). Für werbefinanzierten kostenlosen Betrieb, Statistik und Kommentare werden Drittanbieter-Cookies und technische Daten wie folgt verarbeitet.',
      sec1Title: '1. Google AdSense & Drittanbieter-Werbecookies (DART)',
      sec1P1Html:
        'Wir binden Anzeigen von <strong>Google LLC (Google AdSense)</strong> zur Kostendeckung ein. Drittanbieter einschließlich Google verwenden <strong>Cookies (z. B. DART-Cookies <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gads</code>, <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gpi</code>)</strong> zur Anzeigenschaltung anhand früherer Besuche auf dieser Website oder anderen Websites im Internet.',
      sec1BulletsHtml: [
        'Mithilfe dieser Cookies können Google und Partner interessenbezogene Anzeigen auf Basis Ihrer Besuche auf dieser Website und anderen Websites im Internet schalten.',
        '<strong>Personalisierte Werbung deaktivieren (Opt-out):</strong> Über die folgenden Links können Sie dies jederzeit abschalten.',
        '<strong>Besucher aus dem EWR &amp; Großbritannien:</strong> Nach DSGVO-Vorgaben gelten standardmäßig Consent-Kontrollen für personalisierte oder nicht-personalisierte Werbung.',
      ],
      btnAdsSettings: 'Google-Anzeigeneinstellungen öffnen ↗',
      btnAdsPolicy: 'Google-Werbe- & Cookie-Richtlinie ↗',
      btnAboutAds: 'Drittanbieter-Cookies ablehnen (AboutAds) ↗',
      sec2Title: '2. Anonyme Statistik (GA4) & Echtzeit-Interaktionen (Firebase)',
      sec2Intro: 'Es werden nur minimale, nicht direkt identifizierende technische Daten verarbeitet:',
      sec2Headers: ['Dienst / Funktion', 'Verarbeitete Daten', 'Zweck'],
      sec2Rows: [
        ['Google Analytics 4', 'Aufgerufene Pfade, Sprache, Gerätetyp, grobe Region', 'IP-maskierte Reichweitenmessung zur Qualitätsverbesserung'],
        ['Firebase Realtime Database', 'Seitenaufrufe, Likes, anonyme Kommentare (Spitzname, Text, 4-stelliger PIN-Hash, Geräte-Hash)', 'Sortierung und Autorenprüfung für Bearbeiten/Löschen'],
        ['Google Translate (GTX) / MyMemory', 'Kommentartext nur bei Klick auf „Übersetzen“', 'Bedarfsgerechte 7-Sprachen-Übersetzung'],
      ],
      sec3Title: '3. Lokaler Browserspeicher & Offline-Cache (PWA)',
      sec3IntroHtml:
        'Für Einstellungen und Offline-Seiten nutzt Ihr Browser <code class="px-1 bg-[#121212] border border-[#333333]">localStorage</code>, <code class="px-1 bg-[#121212] border border-[#333333]">sessionStorage</code> und <code class="px-1 bg-[#121212] border border-[#333333]">Cache Storage</code>:',
      localKeysHtml: [
        '• <strong class="text-white">ps_feed_metrics_v1</strong> : Kurzzwischenspeicher (5 Min.) für Zähler im Feed',
        '• <strong class="text-white">ps_view_* / ps_liked_*</strong> : 24-Stunden-Sperre gegen Doppelzählung und Like-Status',
        '• <strong class="text-white">ps_comment_device_token / ps_comment_nick / ps_comment_last_post_ts</strong> : Geräte-Token, Spitzname und 15-s-Spamschutz',
        '• <strong class="text-white">ps_comments_cache_* / ps_csec_* / ps_cdel_* / ps_creport_* / ps_cpend_*</strong> : Offline-Kommentarcache, PIN-Hash und Löschstatus',
        '• <strong class="text-white">ps_trans_* (sessionStorage) / ps_analytics_consent</strong> : Übersetzungscache und Einwilligungsstatus',
        '• <strong class="text-white">Cache Storage (survival-*)</strong> : Offline-HTML, SVG/WebP-Diagramme, Suchindex und Sprachdateien',
      ],
      purgePrompt:
        'Hier können Sie alle lokal gespeicherten Daten und den Offline-Cache sofort löschen (Ihre Ablehnung bleibt erhalten) oder Ihre Einwilligung umschalten:',
      purgeBtnLabel: 'Lokale Daten & Offline-Cache löschen',
      consentBtnLabel: 'GA4- & Werbeeinwilligung umschalten',
      purgeStatusDefault: 'localStorage, sessionStorage und Offline-Cache wurden gelöscht.',
      sec4Title: '4. Datenübermittlung, Betroffenenrechte & Verantwortlicher',
      sec4Intro:
        'Auslieferung, Werbung, Statistik und Übersetzung erfolgen über folgende Dienstleister (einschließlich Übermittlung in Drittländer gemäß DSGVO):',
      sec4Headers: ['Anbieter', 'Daten & Übermittlung', 'Zweck'],
      sec4RowsHtml: [
        [
          'Google LLC (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Datenschutz</a>)',
          'Werbe-/Analyse-Cookies, anonyme Signale, Firebase-Daten, Schriftarten &amp; Übersetzung (HTTPS)',
          'AdSense, GA4, Firebase RTDB, Google Fonts, primäre Übersetzung',
        ],
        [
          'Cloudflare, Inc. (<a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Datenschutz</a>)',
          'HTTP-IP-Adresse und Request-Header (HTTPS)',
          'Statisches Hosting &amp; DDoS-Schutz',
        ],
        [
          'Tailwind Labs CDN (cdn.tailwindcss.com)',
          'HTTP-IP und Header beim Laden der Styles (HTTPS)',
          'Bereitstellung des Layouts',
        ],
        [
          'MyMemory / Translated.net (<a href="https://mymemory.translated.net/doc/usagelimits.php" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Info</a>)',
          'Kommentartext nur bei Klick auf „Übersetzen“',
          'Sekundäre Fallback-Übersetzung',
        ],
      ],
      sec4FooterHtml: (contactHref) => [
        '• <strong>Kontrolle &amp; Widerruf:</strong> Nutzen Sie oben den Einwilligungs-Schalter, um Statistik und personalisierte Werbung abzulehnen.',
        `• <strong>Kontakt des Betreibers:</strong> <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline break-all">${CONTACT_EMAIL}</a>`,
        `• <strong>Löschung von Kommentaren:</strong> Mit Ihrer 4-stelligen PIN direkt löschbar oder per E-Mail / <a href="${contactHref}" class="text-[#fde68a] underline">Kontaktseite</a>.`,
      ],
    },
    terms: {
      badge: 'Nutzungsbedingungen & Haftungsausschluss',
      updated: 'Stand: 14. Dezember 2026',
      h1: 'Nutzungsbedingungen & Sicherheits-Haftungsausschluss',
      intro:
        'Mit dem Lesen oder Offline-Speichern von Survival Protocol (survival-protocol.com) erkennen Sie folgende Bedingungen und Hinweise an.',
      sec1Title: '1. Bildungszweck & kostenlose werbefinanzierte Nutzung',
      sec1BodyHtml:
        'Alle Inhalte dienen ausschließlich der <strong>Katastrophenvorsorge-Bildung</strong>. Der Zugriff ist kostenlos; zur Deckung von Domain- und Serverkosten kann Werbung (Google AdSense) eingeblendet werden.',
      sec2Title: '2. Kein Ersatz für ärztliche Hilfe oder Notdienste',
      sec2P1Html:
        'Hinweise zu Hygiene und Erster Hilfe <strong>ersetzen keinesfalls ärztliche Diagnosen oder professionelle Rettungsdienste</strong>.',
      sec2P2Html:
        'Bei schweren Verletzungen, starken Blutungen, Atemnot, Vergiftung oder Infektionen <strong>wählen Sie sofort 112 / 110 / 911</strong> oder den örtlichen Notruf.',
      sec3Title: '3. Übungssicherheit & Rechtsvorschriften',
      sec3BulletsHtml: [
        '<strong class="text-white">Brand- &amp; CO-Schutz:</strong> Offenes Feuer und Verbrennung nur im erlaubten Freien mit ausreichender Belüftung und Löschmitteln testen.',
        '<strong class="text-white">Wildpflanzen &amp; Wasser:</strong> Verwechslung giftiger Pflanzen oder unzureichende Desinfektion kann lebensgefährlich sein.',
        '<strong class="text-white">Gesetzestreue:</strong> Beachten Sie stets lokale Wald-, Brand-, Naturschutz- und Fischereigesetze; die Verantwortung liegt beim Handelnden.',
      ],
      sec4Title: '4. Keine Gewährleistung & Haftungsausschluss',
      sec4Body:
        'Die Anleitungen werden ohne Gewähr „wie besehen“ bereitgestellt. Ergebnisse hängen von Wetter, Material und Können ab; der Betreiber haftet nicht für Schäden oder Unfälle.',
      sec5Title: '5. Nutzungsumfang & Aktualisierungen',
      sec5Body:
        'Für persönliche Vorsorge, Offline-Speicherung und privaten Druck frei nutzbar. Für kommerzielle Weiterverwendung kontaktieren Sie uns bitte vorab per E-Mail. Fehler werden nach Prüfung laufend korrigiert.',
      sec5ContactPrefix: 'Fragen zu Bedingungen & Haftung:',
    },
    contact: {
      badge: 'Kontakt & Fehlerberichte',
      slaTag: 'E-Mail · GitHub offen',
      h1: 'Kontakt & Sicherheitshinweise melden',
      intro:
        'Melden Sie hier Tippfehler, technische Ungenauigkeiten, fehlende Warnhinweise oder Datenschutzanfragen.',
      emergencyTitle: 'Bei akuten Notfällen',
      emergencyBodyHtml:
        'Dieser Kontakt dient nur der Seitenpflege und ist KEINE Notrufzentrale. Wählen Sie im Ernstfall sofort <strong>112 / 110 / 911</strong>.',
      emailTag: 'E-MAIL',
      emailTitle: 'Kontakt per E-Mail',
      emailDesc: 'Senden Sie Korrekturen, Sicherheitsvorschläge oder Löschanfragen direkt per E-Mail.',
      emailSubjectEncoded: encodeURIComponent('[Survival Protocol] Fehlerbericht & Kontakt'),
      emailBtn: 'E-Mail senden ↗',
      githubTag: 'GITHUB ISSUES',
      githubTitle: 'Öffentliche Issues & Technik-Feedback',
      githubDesc: 'Melden Sie Diagramm-Verbesserungen, Übersetzungskorrekturen oder PWA-Fehler über GitHub Issues.',
      githubBtn: 'Issue auf GitHub erstellen ↗',
      guideTitle: 'Hilfreiche Angaben für Ihre Meldung',
      guideBulletsHtml: [
        '<strong class="text-white">Seiten-URL oder Titel:</strong> z. B. /de/protocol-01',
        '<strong class="text-white">Was korrigiert werden sollte:</strong> Sicherheitsrisiko, Messwert oder Übersetzungsfehler',
        '<strong class="text-white">Referenzlink (optional):</strong> Behördlicher Leitfaden oder Quelle',
      ],
      processTitle: 'Bearbeitung & Antwort',
      processBody:
        'Bestätigte Fehler- und Sicherheitshinweise werden zeitnah in den Seiten korrigiert; Anfragen mit Rückfragebedarf beantworten wir per E-Mail.',
    },
  },
  pt: {
    meta: {
      about: {
        title: 'Sobre este site e Guia de Uso',
        description:
          'Objetivo do Survival Protocol, órgãos oficiais a consultar primeiro em emergências, suporte offline (PWA) e canais para correções.',
        categoryLabel: 'Sobre',
        shortTitle: 'Sobre',
      },
      privacy: {
        title: 'Política de Privacidade',
        description:
          'Coleta mínima de dados, cookies DART do Google AdSense e desativação, métricas anônimas GA4/Firebase e armazenamento local.',
        categoryLabel: 'Políticas',
        shortTitle: 'Privacidade',
      },
      terms: {
        title: 'Termos de Uso e Isenção de Segurança',
        description:
          'Acesso gratuito financiado por anúncios, não substituição de atendimento médico ou 193/192/112, respeito às leis locais e escopo de uso.',
        categoryLabel: 'Políticas',
        shortTitle: 'Termos e Isenção',
      },
      contact: {
        title: 'Contato e Relatos de Erro',
        description:
          'Envie correções, avisos de segurança ou solicitações pelo e-mail zozero94@gmail.com ou GitHub Issues. Aviso de emergência 193/192/112.',
        categoryLabel: 'Contato',
        shortTitle: 'Contato',
      },
    },
    shell: {
      siteName: 'Survival Protocol',
      topAriaLabel: 'Informações',
      topBadge: 'Leitura offline ativa · Guia de preparação para desastres',
      topFreeTag: 'Material educativo gratuito',
      topBackAll: '← Todos os guias',
      headerMobileBrand: 'PROTOCOLO',
      headerDesktopBrand: 'PROTOCOLO DE SOBREVIVÊNCIA // GUIA',
      headerBackList: '← Voltar ao índice',
      consentDenied: '(Atual: Recusado)',
      consentGranted: '(Atual: Permitido)',
      purgeStatusDenied:
        'localStorage, sessionStorage e Cache Storage offline apagados (sua recusa foi mantida).',
      purgeStatusAll:
        'Todos os dados em localStorage, sessionStorage e Cache Storage offline foram apagados.',
      purgeBtnDone: 'Dados locais apagados',
      consentToastDenied: 'Estatísticas (GA4) e anúncios personalizados definidos como Recusado.',
      consentToastGranted: 'Estatísticas (GA4) e consentimento de anúncios definidos como Permitido.',
    },
    about: {
      badge: 'Guia de Preparação para Emergências',
      freeTag: 'Grátis · Suporte offline',
      h1: 'Sobre este site e Guia de Uso',
      intro:
        'O Survival Protocol é um guia educativo independente para faltas de energia, água ou comunicação, explicando princípios básicos com materiais do cotidiano e naturais. É gratuito, sem cadastro, imprimível e funciona offline.',
      cards: [
        { label: 'Operação', title: 'Site independente', desc: 'Referência educativa sem vínculo governamental' },
        { label: 'Modo Offline', title: 'Salvamento automático PWA', desc: 'Visite uma vez para ler ou imprimir sem internet' },
        { label: 'Correções', title: 'E-mail e GitHub abertos', desc: 'Informe erros ou cuidados extras a qualquer momento' },
      ],
      sec1Title: '1. Objetivo do site',
      sec1Sub: 'Preparação · Princípios práticos',
      sec1P1Html:
        'Em situações normais, equipamentos certificados e instruções oficiais de resgate são sempre a opção mais rápida e segura. Este site pressupõe <strong>priorizar kits comerciais e ordens oficiais de evacuação</strong>, servindo apenas como apoio se suprimentos falharem.',
      sec1P2:
        'Evitamos jargões complexos para oferecer etapas objetivas, diagramas numerados, perguntas frequentes e alertas de erros críticos.',
      topics: [
        { title: 'Água, Alimentos e Conservação (FOOD)', desc: 'Filtragem simples, fervura sanitária, destilação solar e higiene hídrica.' },
        { title: 'Fogo, Abrigo e Calor (SHELTER)', desc: 'Isolamento térmico, ventilação contra monóxido de carbono e prevenção de incêndios.' },
        { title: 'Ferramentas e Ofícios (TOOLS)', desc: 'Amarrações improvisadas, reparos de emergência e proteção de mãos e olhos.' },
        { title: 'Materiais e Primeiros Socorros (MATERIALS · MEDICINE)', desc: 'Higiene básica, lavagem inicial de ferimentos, cuidado com plantas tóxicas e atendimento médico imediato em lesões graves.' },
      ],
      sec2Title: '2. Canais oficiais a consultar primeiro em emergências',
      sec2Sub: 'Orientação oficial primeiro',
      sec2Intro:
        'Este site é uma referência educativa geral. Em desastres reais ou emergências médicas, siga sempre primeiro as orientações oficiais da Defesa Civil e autoridades do seu país.',
      officialLinks: [
        { org: 'Portais oficiais da Defesa Civil e proteção contra desastres da sua região', desc: 'Alertas climáticos, abrigos e orientações oficiais de evacuação' },
        { org: 'Corpo de Bombeiros, órgãos florestais e autoridades de saúde pública', desc: 'Prevenção de incêndios, intoxicação por CO e alertas sanitários' },
        { org: 'Cruz Vermelha / IFRC e Organização Mundial da Saúde (OMS)', desc: 'Primeiros socorros básicos e normas de água segura em desastres' },
      ],
      noticeTitle: 'Correções e aviso de independência',
      noticeBodyHtml: (contactHref) =>
        `Ao notar medidas incorretas ou falta de avisos de segurança, informe pela página de <a href="${contactHref}" class="text-[#fde68a] underline">Contato</a> ou envie e-mail para <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline">${CONTACT_EMAIL}</a>.`,
      nonAffiliation:
        'Aviso: Este site é um material educativo independente e não possui afiliação ou endosso de nenhum órgão público ou organização internacional.',
      sec3Title: '3. Leitura offline e anúncios',
      sec3Sub: 'PWA · Acesso livre',
      pwaTitle: 'Armazenamento offline e impressão (PWA)',
      pwaBody:
        'O Service Worker salva páginas, diagramas e o índice de busca no navegador para uso em modo avião e impressão A4/PDF.',
      adsTitle: 'Acesso gratuito e Google AdSense',
      adsBody:
        'Todo o conteúdo é gratuito e sem login. Anúncios do Google AdSense podem ser exibidos para ajudar nos custos de domínio e servidor.',
      linkPrivacy: 'Ver Política de Privacidade',
      linkTerms: 'Ver Termos e Isenção',
      linkContact: 'Contato e Correções',
    },
    privacy: {
      badge: 'Política de Privacidade e Cookies',
      updated: 'Atualizado em: 14 de dezembro de 2026',
      h1: 'Política de Privacidade',
      intro:
        'O Survival Protocol (survival-protocol.com) não exige cadastro e não coleta nem vende dados pessoais identificáveis diretos (nome, telefone ou documento). Para manter o acesso gratuito, cookies de anúncios de terceiros e métricas técnicas anônimas são tratados conforme abaixo.',
      sec1Title: '1. Google AdSense e cookies de publicidade (DART)',
      sec1P1Html:
        'Exibimos anúncios do <strong>Google LLC (Google AdSense)</strong> para cobrir custos de hospedagem. Fornecedores terceiros, incluindo o Google, utilizam <strong>cookies (como DART, <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gads</code> e <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gpi</code>)</strong> com base em visitas anteriores do usuário a este site ou a outros sites na Internet.',
      sec1BulletsHtml: [
        'Os cookies permitem que o Google e parceiros exibam anúncios com base em visitas anteriores a este site e a outros sites na Internet.',
        '<strong>Desativar anúncios personalizados:</strong> Use os links abaixo a qualquer momento.',
        '<strong>Visitantes do EEE, Reino Unido e demais regiões:</strong> Controles de consentimento aplicáveis (GDPR / LGPD) são respeitados.',
      ],
      btnAdsSettings: 'Configurações de Anúncios Google ↗',
      btnAdsPolicy: 'Política de Anúncios e Cookies Google ↗',
      btnAboutAds: 'Desativar anúncios de terceiros (AboutAds) ↗',
      sec2Title: '2. Estatísticas anônimas (GA4) e recursos em tempo real (Firebase)',
      sec2Intro: 'Apenas dados técnicos mínimos sem identificação direta são tratados:',
      sec2Headers: ['Serviço', 'Dados tratados', 'Finalidade'],
      sec2Rows: [
        ['Google Analytics 4', 'Páginas acessadas, idioma, dispositivo, região aproximada', 'Análise anônima com IP mascarado'],
        ['Firebase Realtime Database', 'Contadores de visualizações/curtidas e comentários anônimos (apelido, texto, hash PIN de 4 dígitos, hash de dispositivo)', 'Ordenação e validação para editar/excluir comentários'],
        ['Google Translate (GTX) / MyMemory', 'Texto do comentário apenas ao clicar em "Traduzir"', 'Tradução sob demanda em 7 idiomas'],
      ],
      sec3Title: '3. Armazenamento local e cache offline (PWA)',
      sec3IntroHtml:
        'Seu navegador armazena preferências e páginas offline via <code class="px-1 bg-[#121212] border border-[#333333]">localStorage</code>, <code class="px-1 bg-[#121212] border border-[#333333]">sessionStorage</code> e <code class="px-1 bg-[#121212] border border-[#333333]">Cache Storage</code>:',
      localKeysHtml: [
        '• <strong class="text-white">ps_feed_metrics_v1</strong> : Cache curto (5 min) de métricas do feed',
        '• <strong class="text-white">ps_view_* / ps_liked_*</strong> : Controle anti-duplicação (24 h) e curtidas',
        '• <strong class="text-white">ps_comment_device_token / ps_comment_nick / ps_comment_last_post_ts</strong> : Token do dispositivo, apelido e limite de 15 s',
        '• <strong class="text-white">ps_comments_cache_* / ps_csec_* / ps_cdel_* / ps_creport_* / ps_cpend_*</strong> : Cache offline de comentários, hash PIN e fila',
        '• <strong class="text-white">ps_trans_* (sessionStorage) / ps_analytics_consent</strong> : Cache de tradução e escolha de consentimento',
        '• <strong class="text-white">Cache Storage (survival-*)</strong> : HTML offline, diagramas SVG/WebP, índice e traduções de UI',
      ],
      purgePrompt:
        'Você pode apagar imediatamente dados locais e cache offline (mantendo sua recusa de consentimento) ou alternar seu consentimento de GA4/anúncios:',
      purgeBtnLabel: 'Apagar dados locais e cache offline',
      consentBtnLabel: 'Alternar consentimento GA4 e Anúncios',
      purgeStatusDefault: 'localStorage, sessionStorage e Cache Storage offline apagados.',
      sec4Title: '4. Transferências internacionais, direitos e contato',
      sec4Intro: 'Hospedagem CDN, anúncios, métricas e tradução utilizam os seguintes provedores:',
      sec4Headers: ['Provedor', 'Dados e envio', 'Uso'],
      sec4RowsHtml: [
        [
          'Google LLC (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Privacidade</a>)',
          'Cookies de anúncios/GA4, métricas anônimas, Firebase, fontes e tradução (HTTPS)',
          'AdSense, GA4, Firebase RTDB, Google Fonts e tradução primária',
        ],
        [
          'Cloudflare, Inc. (<a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Privacidade</a>)',
          'IP HTTP e cabeçalhos de requisição (HTTPS)',
          'Entrega estática e proteção DDoS',
        ],
        [
          'Tailwind Labs CDN (cdn.tailwindcss.com)',
          'IP HTTP e cabeçalhos ao carregar estilos (HTTPS)',
          'Estilos de layout',
        ],
        [
          'MyMemory / Translated.net (<a href="https://mymemory.translated.net/doc/usagelimits.php" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">Info</a>)',
          'Texto apenas ao clicar em "Traduzir"',
          'Tradução secundária de apoio',
        ],
      ],
      sec4FooterHtml: (contactHref) => [
        '• <strong>Controle de dados:</strong> Use o botão acima para recusar estatísticas e anúncios personalizados.',
        `• <strong>Contato do operador:</strong> <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline break-all">${CONTACT_EMAIL}</a>`,
        `• <strong>Exclusão de comentários:</strong> Exclua diretamente com seu PIN de 4 dígitos ou solicite por e-mail / <a href="${contactHref}" class="text-[#fde68a] underline">Contato</a>.`,
      ],
    },
    terms: {
      badge: 'Termos de Uso e Isenção',
      updated: 'Atualizado em: 14 de dezembro de 2026',
      h1: 'Termos de Educação Preventiva e Isenção de Segurança',
      intro:
        'Ao ler ou salvar offline o Survival Protocol (survival-protocol.com), você concorda com os termos e avisos abaixo.',
      sec1Title: '1. Finalidade educativa e acesso gratuito com anúncios',
      sec1BodyHtml:
        'Todo o conteúdo destina-se à <strong>educação e preparação para emergências</strong>. O acesso é gratuito e anúncios Google AdSense podem ser exibidos para custear domínio e hospedagem.',
      sec2Title: '2. Não substitui atendimento médico ou emergência',
      sec2P1Html:
        'Orientações de higiene ou primeiros socorros <strong>não substituem atendimento médico profissional ou serviços de emergência</strong>.',
      sec2P2Html:
        'Em ferimentos graves, hemorragias, falta de ar ou intoxicação, <strong>ligue imediatamente para 193 / 192 / 112 / 911</strong> ou emergência local.',
      sec3Title: '3. Segurança na prática e leis locais',
      sec3BulletsHtml: [
        '<strong class="text-white">Fogo e CO:</strong> Pratique apenas em locais externos permitidos e ventilados, com meios de extinção.',
        '<strong class="text-white">Plantas silvestres e água:</strong> Identificação incorreta ou desinfecção falha pode causar intoxicação fatal.',
        '<strong class="text-white">Leis locais:</strong> Respeite leis florestais, ambientais e de prevenção de incêndios; o usuário é totalmente responsável por seus atos.',
      ],
      sec4Title: '4. Sem garantia e limitação de responsabilidade',
      sec4Body:
        'Os guias são fornecidos "como estão", sem garantia legal de sucesso, e o operador não se responsabiliza por acidentes ou danos.',
      sec5Title: '5. Uso permitido e atualizações',
      sec5Body:
        'Livre para leitura pessoal, cache offline e impressão doméstica. Para uso comercial, contate primeiro por e-mail. Corrigimos erros conforme identificados.',
      sec5ContactPrefix: 'Dúvidas sobre termos e isenção:',
    },
    contact: {
      badge: 'Contato e Relatos',
      slaTag: 'E-mail · GitHub abertos',
      h1: 'Contato e Avisos de Segurança',
      intro:
        'Envie correções técnicas, avisos de segurança, solicitações de privacidade ou dúvidas gerais.',
      emergencyTitle: 'Em emergências reais',
      emergencyBodyHtml:
        'Este contato não é central de resgate. Em risco de vida, ligue imediatamente para <strong>193 / 192 / 112 / 911</strong>.',
      emailTag: 'E-MAIL',
      emailTitle: 'Contato por e-mail',
      emailDesc: 'Envie correções, sugestões de segurança ou pedidos de remoção diretamente por e-mail.',
      emailSubjectEncoded: encodeURIComponent('[Survival Protocol] Contato e correção'),
      emailBtn: 'Enviar e-mail ↗',
      githubTag: 'GITHUB ISSUES',
      githubTitle: 'Issues públicas e feedback técnico',
      githubDesc: 'Reporte melhorias de diagramas, traduções ou bugs offline PWA no GitHub Issues.',
      githubBtn: 'Abrir Issue no GitHub ↗',
      guideTitle: 'Informações úteis ao relatar',
      guideBulletsHtml: [
        '<strong class="text-white">URL ou título do guia:</strong> ex. /pt/protocol-01',
        '<strong class="text-white">O que corrigir:</strong> Risco de segurança, medida ou erro de tradução',
        '<strong class="text-white">Referência (opcional):</strong> Link oficial ou fonte técnica',
      ],
      processTitle: 'Atendimento e respostas',
      processBody:
        'Correções confirmadas são aplicadas aos guias assim que verificadas, e mensagens que precisem de retorno são respondidas por e-mail.',
    },
  },
  'zh-TW': {
    meta: {
      about: {
        title: '關於本站與使用說明 (About)',
        description:
          'Survival Protocol（生存手冊）介紹：網站目的、災難發生時應優先查詢的官方防災機關、離線瀏覽 (PWA) 與錯誤回報管道。',
        categoryLabel: '網站資訊',
        shortTitle: '關於本站',
      },
      privacy: {
        title: '隱私權政策 (Privacy Policy)',
        description:
          '最低限度資料處理原則、Google AdSense DART Cookie 與個人化廣告停用方式、GA4 匿名統計、Firebase 指標與瀏覽器本地儲存清單。',
        categoryLabel: '營運政策',
        shortTitle: '隱私權政策',
      },
      terms: {
        title: '使用條款與安全免責聲明 (Terms of Service)',
        description:
          '免費公益教育與廣告支持原則、無法取代專業醫療與 119 急救之免責聲明、防火與森林法規遵守義務及使用範圍說明。',
        categoryLabel: '營運政策',
        shortTitle: '條款與免責',
      },
      contact: {
        title: '聯絡我們與錯誤回報 (Contact)',
        description:
          '錯字、技術數據或安全注意事項修正建議請聯絡 zozero94@gmail.com 或 GitHub Issues。真實緊急狀況請撥 119 / 110。',
        categoryLabel: '聯絡管道',
        shortTitle: '聯絡我們',
      },
    },
    shell: {
      siteName: 'Survival Protocol（生存手冊）',
      topAriaLabel: '頁面說明',
      topBadge: '支援離線閱讀・防災應變生存指南',
      topFreeTag: '免費教育參考資料',
      topBackAll: '← 返回全部指南',
      headerMobileBrand: '生存手冊',
      headerDesktopBrand: '生存手冊・防災應變指南',
      headerBackList: '← 返回目錄',
      consentDenied: '（目前：已拒絕）',
      consentGranted: '（目前：已允許）',
      purgeStatusDenied:
        '已清除本瀏覽器的 localStorage、sessionStorage 與離線 Cache Storage（您的拒絕同意設定已保留）。',
      purgeStatusAll:
        '已清除本瀏覽器的所有 localStorage、sessionStorage 與離線 Cache Storage 資料。',
      purgeBtnDone: '本地資料清除完成',
      consentToastDenied: '已將流量統計 (GA4) 與個人化廣告設為拒絕 (Denied)。',
      consentToastGranted: '已將流量統計 (GA4) 與廣告同意設為允許 (Granted)。',
    },
    about: {
      badge: '防災應變生存指南介紹',
      freeTag: '免費閱讀・支援離線',
      h1: '關於本站與使用說明',
      intro:
        'Survival Protocol 是為停電、斷水、通訊中斷等緊急狀況整理的個人獨立防災參考網站，說明如何善用生活用品與自然材料解決基本生存需求。全站免註冊免費閱讀，並支援列印與離線保存。',
      cards: [
        { label: '營運性質', title: '個人獨立營運網站', desc: '與任何官方機構無關的防災教育參考資料' },
        { label: '離線閱讀', title: '支援瀏覽器自動快取', desc: '造訪一次即可於無網路環境閱讀與列印' },
        { label: '錯誤回報', title: '電子郵件與 GitHub 受理', desc: '歡迎隨時回報誤植或安全補充事項' },
      ],
      sec1Title: '1. 網站目的與收錄內容',
      sec1Sub: '日常防災・實用原理',
      sec1P1Html:
        '平時與一般災害下，經認證的市售防災裝備與官方救災指示永遠是最快且最安全的選擇。本站以<strong>優先使用市售防災裝備與遵循官方疏散指引</strong>為前提，僅作為物資或通訊暫時中斷時的基礎原理參考。',
      sec1P2:
        '內容避免艱澀術語，結合分步驟操作流程、編號圖解、突發狀況問答與致命錯誤警告，方便一般讀者快速理解。',
      topics: [
        { title: '飲水・糧食・保存 (FOOD)', desc: '簡易過濾、煮沸消毒、太陽能蒸餾與緊急飲水衛生原則。' },
        { title: '生火・庇護・保溫 (SHELTER)', desc: '預防失溫的隔熱措施、小型爐具通風、一氧化碳防範與森林防火守則。' },
        { title: '工具・衣物・工藝 (TOOLS)', desc: '就地取材固定、緊急修補與操作工具時的手部與眼部防護規範。' },
        { title: '素材・醫藥・衛生 (MATERIALS · MEDICINE)', desc: '基礎清潔衛生、傷口初步沖洗、避開有毒植物與化學物，遇重傷時務必立即就醫。' },
      ],
      sec2Title: '2. 實際危急時應優先確認的官方安全資訊',
      sec2Sub: '官方指引優先',
      sec2Intro:
        '本站僅為防災知識參考資料；實際發生災害或事故時，請務必優先遵循您所在國家或縣市主管機關發布的最新行動指引。',
      officialLinks: [
        { org: '當地災害防救主管機關與政府防災入口網（如內政部消防署防災資訊網等）', desc: '颱風、地震、停電、停水及疏散避難官方通報與行動指引' },
        { org: '消防機關、林業機關與衛生防疫主管機關', desc: '防火與防一氧化碳中毒規範、山林防火規定與傳染病防治指南' },
        { org: '紅十字會 / IFRC 與世界衛生組織 (WHO)', desc: '基礎急救標準說明與緊急飲水衛生建議' },
      ],
      noticeTitle: '內容更正與非合作聲明',
      noticeBodyHtml: (contactHref) =>
        `若發現內文有誤植、數值錯誤或安全提醒不足之處，歡迎透過<a href="${contactHref}" class="text-[#fde68a] underline">聯絡頁面</a>或寄信至 <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline">${CONTACT_EMAIL}</a> 告知，確認後會立即修正。`,
      nonAffiliation:
        '※ 獨立營運說明：本站為個人維護之獨立教育參考資料，並非上述任何政府機關或國際組織之官方出版物或合作夥伴。',
      sec3Title: '3. 離線閱讀功能與廣告說明',
      sec3Sub: 'PWA・免費開放',
      pwaTitle: '離線保存與列印支援 (PWA)',
      pwaBody:
        '透過 Service Worker 將網頁、圖解與搜尋索引暫存於瀏覽器，即使開啟飛航模式或斷網仍可閱讀，並支援 A4/PDF 列印排版。',
      adsTitle: '免費閱讀與廣告營運說明',
      adsBody:
        '本站所有內容均無需註冊或付費即可閱讀。為支應網域與主機維護費用，頁面可能顯示 Google AdSense 廣告。',
      linkPrivacy: '查看隱私權政策',
      linkTerms: '查看使用條款與免責聲明',
      linkContact: '聯絡我們與錯誤回報',
    },
    privacy: {
      badge: '隱私權政策與廣告 Cookie 聲明',
      updated: '最後更新日：2026年12月14日',
      h1: '隱私權政策 (Privacy Policy)',
      intro:
        'Survival Protocol（survival-protocol.com）不要求註冊或登入，亦不收集或販售姓名、身分證字號或電話等直接個人識別資料。為維持免費服務並提供廣告、統計與留言功能，以下透明說明第三方 Cookie 與匿名技術資訊之處理方式。',
      sec1Title: '1. Google AdSense 與第三方廣告 Cookie（DART Cookie）說明',
      sec1P1Html:
        '本站透過第三方廣告商 <strong>Google LLC (Google AdSense)</strong> 刊登廣告以支應主機營運費用。Google 等第三方廠商可能會使用 <strong>Cookie（包括 DART Cookie，例如 <code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gads</code>、<code class="px-1 bg-[#121212] border border-[#333333] text-neutral-200">_gpi</code>）</strong>，根據使用者先前造訪本站或其他網站的紀錄放送廣告。',
      sec1BulletsHtml: [
        '使用廣告 Cookie 可讓 Google 及其合作夥伴依據造訪紀錄提供個人化廣告。',
        '<strong>停用個人化廣告：</strong> 您隨時可透過下方連結關閉個人化廣告設定。',
        '<strong>歐洲經濟區 (EEA) 與英國訪客：</strong> 本站依當地資料保護規範提供同意管理與非個人化廣告預設選項。',
      ],
      btnAdsSettings: '前往 Google 廣告設定停用個人化廣告 ↗',
      btnAdsPolicy: 'Google 廣告與 Cookie 技術政策 ↗',
      btnAboutAds: '第三方個人化廣告退出選項 (AboutAds) ↗',
      sec2Title: '2. 匿名流量統計 (GA4) 與即時互動 (Firebase)',
      sec2Intro: '僅為改善內容品質與支援匿名留言功能而處理無法直接識別個人的技術資料：',
      sec2Headers: ['服務 / 功能', '處理項目', '用途與保存'],
      sec2Rows: [
        ['Google Analytics 4', '瀏覽路徑、語言設定、裝置類型、約略地區統計', 'IP 遮罩後之匿名流量分析與內容優化'],
        ['Firebase Realtime Database', '文章瀏覽/按讚計數、匿名回饋（暱稱、留言、4位PIN雜湊、裝置雜湊）', '排序統計與原作者編輯/刪除驗證'],
        ['Google Translate (GTX) / MyMemory', '僅於點擊「查看翻譯」時傳送該則留言原文', '7語即時留言翻譯與工作階段快取'],
      ],
      sec3Title: '3. 瀏覽器本地儲存與離線快取 (PWA) 清單',
      sec3IntroHtml:
        '為維持介面設定與離線閱讀，瀏覽器會於 <code class="px-1 bg-[#121212] border border-[#333333]">localStorage</code>、<code class="px-1 bg-[#121212] border border-[#333333]">sessionStorage</code> 與 <code class="px-1 bg-[#121212] border border-[#333333]">Cache Storage</code> 儲存以下資料：',
      localKeysHtml: [
        '• <strong class="text-white">ps_feed_metrics_v1</strong> ：首頁指標短期快取 (5 分鐘)',
        '• <strong class="text-white">ps_view_* / ps_liked_*</strong> ：24 小時防重複瀏覽計數與按讚狀態',
        '• <strong class="text-white">ps_comment_device_token / ps_comment_nick / ps_comment_last_post_ts</strong> ：裝置識別權杖、暱稱與 15 秒洗版限制',
        '• <strong class="text-white">ps_comments_cache_* / ps_csec_* / ps_cdel_* / ps_creport_* / ps_cpend_*</strong> ：離線留言快取、4位數 PIN 雜湊與待傳佇列',
        '• <strong class="text-white">ps_trans_* (sessionStorage) / ps_analytics_consent</strong> ：翻譯暫存與統計/廣告同意狀態',
        '• <strong class="text-white">Cache Storage (survival-*)</strong> ：離線 HTML、SVG/WebP 圖解、搜尋索引與多語介面字典',
      ],
      purgePrompt:
        '您可透過下方按鈕立即清除本瀏覽器的本地資料與離線快取（會保留您的拒絕同意設定），或切換 GA4 與廣告同意狀態：',
      purgeBtnLabel: '立即清除本地資料與離線快取',
      consentBtnLabel: '切換統計 (GA4) 與廣告同意設定',
      purgeStatusDefault: '已清除此瀏覽器的 localStorage、sessionStorage 與離線 Cache Storage。',
      sec4Title: '4. 跨境資料傳輸、使用者權利與聯絡方式',
      sec4Intro: '靜態代管、廣告、統計與翻譯功能會經由以下雲端服務處理：',
      sec4Headers: ['服務商', '傳輸項目與方式', '用途'],
      sec4RowsHtml: [
        [
          'Google LLC (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">隱私權政策</a>)',
          '廣告/統計 Cookie、匿名指標、Firebase 資料、字型與翻譯請求 (HTTPS)',
          'AdSense、GA4、Firebase RTDB、Google Fonts 與主要留言翻譯',
        ],
        [
          'Cloudflare, Inc. (<a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">隱私權政策</a>)',
          'HTTP 連線 IP 與請求標頭 (HTTPS)',
          '靜態頁面分發與 DDoS 防護',
        ],
        [
          'Tailwind Labs CDN (cdn.tailwindcss.com)',
          '載入樣式時之 HTTP IP 與標頭 (HTTPS)',
          '版面樣式傳送',
        ],
        [
          'MyMemory / Translated.net (<a href="https://mymemory.translated.net/doc/usagelimits.php" target="_blank" rel="noopener noreferrer" class="underline text-[#fde68a]">說明</a>)',
          '僅於點擊「查看翻譯」時傳送留言文字',
          '備援匿名留言翻譯',
        ],
      ],
      sec4FooterHtml: (contactHref) => [
        '• <strong>控制與退出：</strong> 點擊上方同意切換按鈕即可拒絕統計與個人化廣告。',
        `• <strong>網站管理者聯絡：</strong> <a href="mailto:${CONTACT_EMAIL}" class="text-[#fde68a] underline break-all">${CONTACT_EMAIL}</a>`,
        `• <strong>留言刪除申請：</strong> 可直接於原裝置以 4 位 PIN 刪除，或透過電子郵件及<a href="${contactHref}" class="text-[#fde68a] underline">聯絡頁面</a>申請協助。`,
      ],
    },
    terms: {
      badge: '使用條款與安全免責聲明',
      updated: '更新日：2026年12月14日',
      h1: '防災教育與野外安全免責條款',
      intro:
        '瀏覽或離線保存 Survival Protocol（survival-protocol.com）內容，即表示您同意下列條款與安全免責事項。',
      sec1Title: '1. 教育用途與廣告支持免費閱讀原則',
      sec1BodyHtml:
        '本站所有內容皆為<strong>防災準備教育與一般參考用途</strong>而設，無須付費即可免費查閱與離線保存；為維持網域與伺服器運作，頁面可能顯示 Google AdSense 等第三方廣告。',
      sec2Title: '2. 不可取代專業醫療診斷或緊急救援機關',
      sec2P1Html:
        '本站衛生與急救說明<strong>絕不能取代專業醫師診斷、治療或 119 緊急救護系統</strong>。',
      sec2P2Html:
        '遇嚴重外傷、大量出血、呼吸困難、中毒或感染等危急狀況時，務必<strong>立即撥打 119 / 110 / 911 / 112</strong> 或當地緊急救護專線。',
      sec3Title: '3. 平時演練安全與當地法規遵守義務',
      sec3BulletsHtml: [
        '<strong class="text-white">防火與一氧化碳防護：</strong> 用火與燃燒測試僅限於合法且通風良好的戶外場所，並備妥滅火器材。',
        '<strong class="text-white">野生植物與飲水安全：</strong> 誤食有毒植物或消毒不完全可能危及生命。',
        '<strong class="text-white">遵守當地法令：</strong> 請嚴格遵守消防法、森林法、自然保育法及地方自治規定，行為責任由操作者自行承擔。',
      ],
      sec4Title: '4. 無保證原則與責任限制',
      sec4Body:
        '本站指南依一般工程與生活常識「依現況」提供，成效受氣候、材料與操作熟練度影響，不保證特定生存結果，營運者亦不就使用本站內容所致損害承擔法律責任。',
      sec5Title: '5. 使用範圍與內容更新',
      sec5Body:
        '歡迎免費閱讀、離線快取與家庭列印作防災學習；若需商業重製或散布請先來信洽詢。內容若有錯誤或安全標準調整將隨時修正。',
      sec5ContactPrefix: '條款與免責相關洽詢：',
    },
    contact: {
      badge: '聯絡我們與錯誤回報',
      slaTag: '電子郵件・GitHub 受理中',
      h1: '聯絡與錯誤・安全建議管道',
      intro:
        '歡迎透過下列管道回報錯別字、數值或步驟錯誤、安全提醒補充建議、隱私刪除申請與營運洽詢。',
      emergencyTitle: '真實災害與緊急傷病提醒',
      emergencyBodyHtml:
        '本聯絡管道僅供網站維護聯繫，並非緊急救援熱線。遇真實危急狀況請立即撥打 <strong>119 / 110 / 911 / 112</strong>。',
      emailTag: '電子郵件',
      emailTitle: '電子郵件聯絡',
      emailDesc: '可直接來信反映內文修正、安全補充、資料刪除或網站相關問題。',
      emailSubjectEncoded: encodeURIComponent('[Survival Protocol] 錯誤回報與聯絡'),
      emailBtn: '立即寄送電子郵件 ↗',
      githubTag: 'GITHUB ISSUES',
      githubTitle: '公開 Issue 與技術回饋',
      githubDesc: '圖解改善建議、翻譯勘誤與 PWA 離線異常亦可於 GitHub Issues 提交。',
      githubBtn: '前往 GitHub Issues 回報 ↗',
      guideTitle: '回報時建議附上的資訊',
      guideBulletsHtml: [
        '<strong class="text-white">頁面網址或標題：</strong> 例：/zh-tw/protocol-01',
        '<strong class="text-white">需修正或補充處：</strong> 安全風險、數據錯誤或翻譯問題',
        '<strong class="text-white">參考資料（選填）：</strong> 官方指南連結或文獻來源',
      ],
      processTitle: '處理與回覆說明',
      processBody:
        '收到錯誤與安全回報並經確認後，將盡快更新至對應指南；需要回覆的信件會透過電子郵件依序回覆。',
    },
  },
};

export function getPolicyPageMeta(
  page: PolicyPageKey,
  locale: SupportedLocale = 'ko'
): PolicyPageMetaEntry {
  const dict = POLICY_I18N[locale] || POLICY_I18N.ko;
  return dict.meta[page];
}

export function getPolicyShellText(locale: SupportedLocale = 'ko'): PolicyShellText {
  return (POLICY_I18N[locale] || POLICY_I18N.ko).shell;
}

export function buildAboutMainContent(locale: SupportedLocale = 'ko'): string {
  const d = (POLICY_I18N[locale] || POLICY_I18N.ko).about;
  const privacyHref = escapeHtml(getLocalizedPath('/privacy', locale));
  const termsHref = escapeHtml(getLocalizedPath('/terms', locale));
  const contactHref = escapeHtml(getLocalizedPath('/contact', locale));

  return `
<main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-10 flex-1 space-y-8 sm:space-y-10">

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2d2d2d]">
      <div class="inline-flex items-center gap-2 font-mono text-[11px] bg-[#141414] border border-[#333333] text-[#fde68a] px-2.5 py-1">
        <span aria-hidden="true" class="w-1.5 h-1.5 bg-emerald-400"></span>
        <span>${escapeHtml(d.badge)}</span>
      </div>
      <span class="font-mono text-[11px] text-neutral-400">
        ${escapeHtml(d.freeTag)}
      </span>
    </div>

    <div class="space-y-3">
      <h1 class="font-headline text-headline-xl text-white font-bold tracking-tight break-words hyphens-auto">
        ${escapeHtml(d.h1)}
      </h1>
      <p class="font-body text-body-md text-neutral-300 leading-relaxed max-w-3xl">
        ${escapeHtml(d.intro)}
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#2a2a2a]">
      ${d.cards
        .map(
          (c) => `<div class="bg-[#131313] border border-[#2d2d2d] p-3.5 space-y-1">
        <div class="font-mono text-[11px] text-neutral-400">${escapeHtml(c.label)}</div>
        <div class="font-mono text-sm font-bold text-white">${escapeHtml(c.title)}</div>
        <p class="text-xs text-neutral-400 leading-relaxed">${escapeHtml(c.desc)}</p>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-5">
    <div class="border-b border-[#2d2d2d] pb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-headline text-headline-md text-white font-bold break-words hyphens-auto">${escapeHtml(d.sec1Title)}</h2>
      <span class="font-mono text-[11px] text-neutral-400">${escapeHtml(d.sec1Sub)}</span>
    </div>

    <div class="space-y-4 font-body text-body-sm text-neutral-300 leading-relaxed">
      <p>${d.sec1P1Html}</p>
      <p>${escapeHtml(d.sec1P2)}</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
      ${d.topics
        .map(
          (t) => `<div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <div class="font-mono text-xs font-bold text-[#fde68a]">${escapeHtml(t.title)}</div>
        <p class="text-xs text-neutral-300 leading-relaxed">${escapeHtml(t.desc)}</p>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-5">
    <div class="border-b border-[#2d2d2d] pb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-headline text-headline-md text-white font-bold break-words hyphens-auto">${escapeHtml(d.sec2Title)}</h2>
      <span class="font-mono text-[11px] text-[#fde68a]">${escapeHtml(d.sec2Sub)}</span>
    </div>

    <div class="space-y-4 font-body text-body-sm text-neutral-300 leading-relaxed">
      <p>${escapeHtml(d.sec2Intro)}</p>

      <ul class="space-y-2.5 bg-[#141414] border border-[#2d2d2d] p-4 sm:p-5 text-xs sm:text-sm text-neutral-300 list-disc pl-8">
        ${d.officialLinks
          .map((item) => `<li><strong class="text-white">${escapeHtml(item.org)}</strong> — ${escapeHtml(item.desc)}</li>`)
          .join('\n        ')}
      </ul>

      <div class="bg-[#141414] border-l-2 border-[#f59e0b] p-4 space-y-2">
        <h3 class="font-mono text-xs font-bold text-[#fde68a]">${escapeHtml(d.noticeTitle)}</h3>
        <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed">
          ${d.noticeBodyHtml(contactHref)}
        </p>
        <p class="text-xs text-neutral-400 leading-relaxed">
          ${escapeHtml(d.nonAffiliation)}
        </p>
      </div>
    </div>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-5">
    <div class="border-b border-[#2d2d2d] pb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-headline text-headline-md text-white font-bold break-words hyphens-auto">${escapeHtml(d.sec3Title)}</h2>
      <span class="font-mono text-[11px] text-neutral-400">${escapeHtml(d.sec3Sub)}</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-neutral-300 leading-relaxed">
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <h3 class="font-mono text-xs font-bold text-white">${escapeHtml(d.pwaTitle)}</h3>
        <p class="text-neutral-400 text-xs leading-relaxed">${escapeHtml(d.pwaBody)}</p>
      </div>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <h3 class="font-mono text-xs font-bold text-white">${escapeHtml(d.adsTitle)}</h3>
        <p class="text-neutral-400 text-xs leading-relaxed">${escapeHtml(d.adsBody)}</p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-3 pt-2 border-t border-[#2a2a2a] text-xs font-mono">
      <a href="${privacyHref}" class="px-3 py-2 border border-[#333333] bg-[#141414] hover:bg-[#222222] text-neutral-200">${escapeHtml(d.linkPrivacy)}</a>
      <a href="${termsHref}" class="px-3 py-2 border border-[#333333] bg-[#141414] hover:bg-[#222222] text-neutral-200">${escapeHtml(d.linkTerms)}</a>
      <a href="${contactHref}" class="px-3 py-2 border border-[#4a3b1a] bg-[#221f14] hover:bg-[#302b1b] text-[#fde68a]">${escapeHtml(d.linkContact)}</a>
    </div>
  </section>

</main>
`;
}

export function buildPrivacyMainContent(locale: SupportedLocale = 'ko'): string {
  const d = (POLICY_I18N[locale] || POLICY_I18N.ko).privacy;
  const contactHref = escapeHtml(getLocalizedPath('/contact', locale));

  return `
<main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-10 flex-1 space-y-8 sm:space-y-10">

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2d2d2d]">
      <div class="inline-flex items-center gap-2 font-mono text-[11px] bg-[#141414] border border-[#333333] text-emerald-400 px-2.5 py-1">
        <span class="material-symbols-outlined text-[15px]" aria-hidden="true">verified_user</span>
        <span>${escapeHtml(d.badge)}</span>
      </div>
      <span class="font-mono text-[11px] text-neutral-400">${escapeHtml(d.updated)}</span>
    </div>

    <h1 class="font-headline text-headline-xl text-white font-bold tracking-tight break-words hyphens-auto">${escapeHtml(d.h1)}</h1>
    <p class="font-body text-body-md text-neutral-300 leading-relaxed">${escapeHtml(d.intro)}</p>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5 break-words hyphens-auto">
      ${escapeHtml(d.sec1Title)}
    </h2>
    <div class="space-y-3 font-body text-body-sm text-neutral-300 leading-relaxed">
      <p>${d.sec1P1Html}</p>
      <ul class="space-y-2 bg-[#141414] border border-[#2d2d2d] p-4 text-xs sm:text-sm text-neutral-300 list-disc pl-6">
        ${d.sec1BulletsHtml.map((b) => `<li>${b}</li>`).join('\n        ')}
      </ul>

      <div class="flex flex-wrap gap-3 pt-2 font-mono text-xs">
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-[#221f14] border border-[#4a3b1a] text-[#fde68a] hover:bg-[#302b1b]">
          ${escapeHtml(d.btnAdsSettings)}
        </a>
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-[#141414] border border-[#333333] text-neutral-200 hover:bg-[#222222]">
          ${escapeHtml(d.btnAdsPolicy)}
        </a>
        <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-[#141414] border border-[#333333] text-neutral-200 hover:bg-[#222222]">
          ${escapeHtml(d.btnAboutAds)}
        </a>
      </div>
    </div>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5 break-words hyphens-auto">
      ${escapeHtml(d.sec2Title)}
    </h2>
    <div class="space-y-3 font-body text-body-sm text-neutral-300 leading-relaxed">
      <p>${escapeHtml(d.sec2Intro)}</p>
      <div class="overflow-x-auto border border-[#2d2d2d]">
        <table class="w-full text-left text-xs font-mono border-collapse">
          <thead class="bg-[#141414] text-neutral-300 border-b border-[#2d2d2d]">
            <tr>
              <th class="p-3">${escapeHtml(d.sec2Headers[0])}</th>
              <th class="p-3">${escapeHtml(d.sec2Headers[1])}</th>
              <th class="p-3">${escapeHtml(d.sec2Headers[2])}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#262626] text-neutral-300 bg-[#101010]">
            ${d.sec2Rows
              .map(
                (r) => `<tr>
              <td class="p-3 font-bold text-white">${escapeHtml(r[0])}</td>
              <td class="p-3">${escapeHtml(r[1])}</td>
              <td class="p-3">${escapeHtml(r[2])}</td>
            </tr>`
              )
              .join('\n            ')}
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5 break-words hyphens-auto">
      ${escapeHtml(d.sec3Title)}
    </h2>
    <p class="font-body text-body-sm text-neutral-300 leading-relaxed">${d.sec3IntroHtml}</p>
    <div class="overflow-x-auto bg-[#101010] border border-[#2d2d2d] p-4 font-mono text-xs text-neutral-300 space-y-1.5">
      ${d.localKeysHtml.map((k) => `<div>${k}</div>`).join('\n      ')}
    </div>

    <div class="no-print bg-[#141414] border border-[#333333] p-4 space-y-3">
      <div class="text-xs font-mono text-neutral-300">${escapeHtml(d.purgePrompt)}</div>
      <div class="flex flex-wrap items-center gap-3">
        <button id="purgeBtn" type="button" onclick="executeHardPurge()" class="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-rose-600 bg-[#1a0d0f] hover:bg-rose-950/50 text-rose-400 font-mono text-xs font-bold cursor-pointer">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete_forever</span>
          <span data-purge-label>${escapeHtml(d.purgeBtnLabel)}</span>
        </button>
        <button id="analyticsConsentBtn" type="button" onclick="toggleAnalyticsConsent()" class="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-[#444444] bg-[#1a1a1a] hover:bg-[#242424] text-neutral-200 font-mono text-xs font-bold cursor-pointer">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">tune</span>
          <span>${escapeHtml(d.consentBtnLabel)} <span data-consent-state class="text-neutral-400"></span></span>
        </button>
        <div id="purgeStatus" role="status" aria-live="polite" class="hidden font-mono text-xs text-emerald-400">
          ${escapeHtml(d.purgeStatusDefault)}
        </div>
      </div>
    </div>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5 break-words hyphens-auto">
      ${escapeHtml(d.sec4Title)}
    </h2>
    <div class="space-y-3 font-body text-body-sm text-neutral-300 leading-relaxed text-xs sm:text-sm">
      <p>${escapeHtml(d.sec4Intro)}</p>
      <div class="overflow-x-auto border border-[#2d2d2d]">
        <table class="w-full text-left text-xs font-mono border-collapse">
          <thead class="bg-[#141414] text-neutral-300 border-b border-[#2d2d2d]">
            <tr>
              <th class="p-3">${escapeHtml(d.sec4Headers[0])}</th>
              <th class="p-3">${escapeHtml(d.sec4Headers[1])}</th>
              <th class="p-3">${escapeHtml(d.sec4Headers[2])}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#262626] text-neutral-300 bg-[#101010]">
            ${d.sec4RowsHtml
              .map(
                (r) => `<tr>
              <td class="p-3">${r[0]}</td>
              <td class="p-3">${r[1]}</td>
              <td class="p-3">${r[2]}</td>
            </tr>`
              )
              .join('\n            ')}
          </tbody>
        </table>
      </div>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-1.5 text-xs text-neutral-300">
        ${d.sec4FooterHtml(contactHref).map((line) => `<div>${line}</div>`).join('\n        ')}
      </div>
    </div>
  </section>

</main>
`;
}

export function buildTermsMainContent(locale: SupportedLocale = 'ko'): string {
  const d = (POLICY_I18N[locale] || POLICY_I18N.ko).terms;
  const safeEmail = escapeHtml(CONTACT_EMAIL);

  return `
<main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-10 flex-1 space-y-8 sm:space-y-10">

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2d2d2d]">
      <span class="font-mono text-[11px] text-[#fde68a] bg-[#221f14] border border-[#4a3b1a] px-2.5 py-1">
        ${escapeHtml(d.badge)}
      </span>
      <span class="font-mono text-[11px] text-neutral-400">${escapeHtml(d.updated)}</span>
    </div>

    <h1 class="font-headline text-headline-xl text-white font-bold tracking-tight break-words hyphens-auto">
      ${escapeHtml(d.h1)}
    </h1>
    <p class="font-body text-body-md text-neutral-300 leading-relaxed">${escapeHtml(d.intro)}</p>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2 break-words hyphens-auto">
      ${escapeHtml(d.sec1Title)}
    </h2>
    <p class="font-body text-body-sm text-neutral-300 leading-relaxed">${d.sec1BodyHtml}</p>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2 break-words hyphens-auto">
      ${escapeHtml(d.sec2Title)}
    </h2>
    <div class="bg-[#141414] border-l-2 border-[#E02424] p-4 space-y-2 text-xs sm:text-sm text-neutral-300 leading-relaxed">
      <p>${d.sec2P1Html}</p>
      <p>${d.sec2P2Html}</p>
    </div>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2 break-words hyphens-auto">
      ${escapeHtml(d.sec3Title)}
    </h2>
    <ul class="space-y-2.5 text-xs sm:text-sm text-neutral-300 leading-relaxed list-disc pl-5">
      ${d.sec3BulletsHtml.map((b) => `<li>${b}</li>`).join('\n      ')}
    </ul>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2 break-words hyphens-auto">
      ${escapeHtml(d.sec4Title)}
    </h2>
    <p class="font-body text-body-sm text-neutral-300 leading-relaxed">${escapeHtml(d.sec4Body)}</p>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-3">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2 break-words hyphens-auto">
      ${escapeHtml(d.sec5Title)}
    </h2>
    <p class="font-body text-body-sm text-neutral-300 leading-relaxed">${escapeHtml(d.sec5Body)}</p>
    <p class="font-mono text-xs text-neutral-400 pt-2">
      ${escapeHtml(d.sec5ContactPrefix)} <a href="mailto:${safeEmail}" class="text-[#fde68a] underline break-all">${safeEmail}</a>
    </p>
  </section>

</main>
`;
}

export function buildContactMainContent(locale: SupportedLocale = 'ko'): string {
  const d = (POLICY_I18N[locale] || POLICY_I18N.ko).contact;
  const safeEmail = escapeHtml(CONTACT_EMAIL);
  const safeGithubUrl = escapeHtml(GITHUB_ISSUES_URL);
  const safeSubject = escapeHtml(d.emailSubjectEncoded);

  return `
<main id="main-content" class="max-w-5xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-10 flex-1 space-y-8 sm:space-y-10">

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2d2d2d]">
      <span class="font-mono text-[11px] text-[#fde68a] bg-[#221f14] border border-[#4a3b1a] px-2.5 py-1">
        ${escapeHtml(d.badge)}
      </span>
      <span class="font-mono text-[11px] text-neutral-400">${escapeHtml(d.slaTag)}</span>
    </div>

    <h1 class="font-headline text-headline-xl text-white font-bold tracking-tight break-words hyphens-auto">
      ${escapeHtml(d.h1)}
    </h1>
    <p class="font-body text-body-md text-neutral-300 leading-relaxed">${escapeHtml(d.intro)}</p>

    <div class="bg-[#141414] border-l-2 border-[#E02424] p-4 space-y-1">
      <div class="font-mono text-xs font-bold text-[#ff8888]">
        ${escapeHtml(d.emergencyTitle)}
      </div>
      <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed">${d.emergencyBodyHtml}</p>
    </div>
  </section>

  <section class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-7 flex flex-col justify-between space-y-5">
      <div class="space-y-3">
        <div class="flex items-center justify-between border-b border-[#2d2d2d] pb-2.5">
          <span class="font-mono text-xs font-bold text-[#fde68a]">${escapeHtml(d.emailTag)}</span>
          <span class="material-symbols-outlined text-neutral-400" aria-hidden="true">mail</span>
        </div>
        <h2 class="font-headline text-headline-md text-white font-bold break-words hyphens-auto">${escapeHtml(d.emailTitle)}</h2>
        <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed">${escapeHtml(d.emailDesc)}</p>
        <div class="bg-[#121212] border border-[#2d2d2d] p-3 font-mono text-xs text-neutral-200 break-all">
          ${safeEmail}
        </div>
      </div>
      <a
        href="mailto:${safeEmail}?subject=${safeSubject}"
        class="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#221f14] hover:bg-[#302b1b] border border-[#4a3b1a] text-[#fde68a] font-mono text-xs font-bold text-center"
      >
        <span>${escapeHtml(d.emailBtn)}</span>
      </a>
    </div>

    <div class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-7 flex flex-col justify-between space-y-5">
      <div class="space-y-3">
        <div class="flex items-center justify-between border-b border-[#2d2d2d] pb-2.5">
          <span class="font-mono text-xs font-bold text-emerald-400">${escapeHtml(d.githubTag)}</span>
          <span class="material-symbols-outlined text-neutral-400" aria-hidden="true">terminal</span>
        </div>
        <h2 class="font-headline text-headline-md text-white font-bold break-words hyphens-auto">${escapeHtml(d.githubTitle)}</h2>
        <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed">${escapeHtml(d.githubDesc)}</p>
        <div class="bg-[#121212] border border-[#2d2d2d] p-3 font-mono text-xs text-neutral-200 break-all">
          ${safeGithubUrl}
        </div>
      </div>
      <a
        href="${safeGithubUrl}"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#141414] hover:bg-[#222222] border border-[#333333] text-white font-mono text-xs font-bold text-center"
      >
        <span>${escapeHtml(d.githubBtn)}</span>
      </a>
    </div>
  </section>

  <section class="bg-[#1c1b1b] border border-[#333333] p-5 sm:p-8 space-y-4">
    <h2 class="font-headline text-headline-md text-white font-bold border-b border-[#2d2d2d] pb-2.5 break-words hyphens-auto">
      ${escapeHtml(d.guideTitle)}
    </h2>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-neutral-300 leading-relaxed">
      <ul class="space-y-2 bg-[#141414] border border-[#2d2d2d] p-4 list-disc pl-6">
        ${d.guideBulletsHtml.map((b) => `<li>${b}</li>`).join('\n        ')}
      </ul>
      <div class="bg-[#141414] border border-[#2d2d2d] p-4 space-y-2">
        <div class="font-mono text-xs font-bold text-[#fde68a]">${escapeHtml(d.processTitle)}</div>
        <p class="text-xs text-neutral-300 leading-relaxed">${escapeHtml(d.processBody)}</p>
      </div>
    </div>
  </section>

</main>
`;
}
