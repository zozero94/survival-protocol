# 재난에서 살아남기 (SURVIVAL PROTOCOL)
> **"정전·단수·화재·고립 위기에서 생명을 지키는 실전 재난 안전 가이드"**  
> Practical Disaster Safety Field Guide & Autonomous Knowledge Pipeline

---

## 🧭 프로젝트 개요
정전·단수·화재·침수·지진·야외 고립 등 갑작스러운 재난 상황에서 가정 내 완제품 비상장비를 우선 활용하는 방법은 물론, 완제품이나 연료가 없을 때 주변 생활 도구와 자연물로 안전하게 버티고 대처하는 실전 안전 가이드입니다.

* **완전 오프라인 PWA (Progressive Web App)**: 1회 방문 시 91개 경로(한국어 가이드·카테고리·외장 번들·스타일)가 기기에 사전 캐시되어 통신 두절 시에도 작동
* **인메모리 초고속 검색 & 초성 탐색 엔진**: `Fuse.js` 기반 0ms 반응 속도, 한글 자음 초성 분해 검색(`ㅈㅅㄱ` -> 정수기, `ㅌㅂ` -> 통발, `ㅎㄱㄷㅇ` -> 흙구덩이), 실시간 하이라이팅 및 `Cmd+K` / `/` 단축키 지원
* **7대 글로벌 다국어 Subdirectory SSG & 한국어 집중 색인**: `/` (`ko`), `/en`, `/ja`, `/es`, `/de`, `/pt`, `/zh-tw` 핵심 477종 정적 HTML(`/category/*`·`/page/*` 포함 총 582종) + 한국어 5대 정적 카테고리 아카이브(`/category/*`) + 정적 페이지네이션(`/page/2..7`) 빌드 (AdSense 승인 전까지 외국어 6종 `noindex, follow` 및 한국어 73개 URL `sitemap.xml` 제출)
* **5대 재난 안전 분과 (SSOT 강타입 `PROTOCOL_CATEGORIES`)**: `식수·식량 (FOOD)`, `체온·은신 (SHELTER)`, `도구·탈출 (TOOLS)`, `보수·물자 (MATERIALS)`, `응급·위생 (MEDICINE)`
* **완제품 우선 활용 & 비상 대체 안내 (Ready-Made Alternative)**: 휴대용 가스버너·양초·정수 알약 등 완제품이 있을 때의 안전 활용법과 완제품이 없을 때 주변 도구·자연물로 대체하는 방법을 함께 제시
* **정적 분할 피드 & 최신순 정렬**: 10개 단위 정적 페이지 분할(`/page/2..7`)과 5대 분과별 정적 아카이브(`/category/{slug}`) 제공
* **Google Stitch `"Korean Safety Editorial System"` 디자인**: 웜 다크 슬레이트(`#111315`), 읽기 편한 산세리프 타이포그래피(`line-height: 1.8`), 본문 하단 인플로우 액션 바(`#article-action-bar`), Stitch 브랜드·카테고리 SVG 아이콘(`icons.ts`), 주제별 고유 WebP 카드 아이콘(`pr01~65-icon.webp`, 전편 63/63 100% 전환), 방안 A+ 넘버링 WebP 도면 + 7개국어 원형 HTML 범례(`data-svg-legend-*`)
* **비번호 독립 문서 체계**: 사용자 화면 전반에서 `PR-XX` 일련번호 및 영문 HUD 스탬프 전면 배제
* **AdSense 정책 준수**: `/about`, `/privacy`, `/terms`, `/contact`, `/404.html` 광고 스크립트 0건, 쿠팡 제휴 `AFFILIATE_ENABLED = false` 마스터 스위치 적용(자동 키워드 매칭 영구 삭제)

---

## 🧱 5대 재난 안전 분과 및 발행 현황 (총 63편 배포 완료 · Option A+ 전환 63/63 · 100%)

| 카테고리 | 가이드 명칭 | 결과물 도면/이미지 | 세부 스텝 비주얼 | 다국어 지원 | 배포 상태 |
|:---:|:---|:---:|:---:|:---:|:---:|
| **FOOD** | [흙탕물 걸러 먹는 자연 정수기 만드는 법](public/protocol-01.html) | `pr01-outcome-diagram.webp` | 5단계 (Option A+ 넘버링 도면 5종 + HTML 원형 범례 + 삼각대·이끼·4층 단면 실사 3종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [라이터 없이 나무 마찰로 불 피우는 법](public/protocol-02.html) | `pr02-outcome-diagram.webp` | 3단계 (Option A+ 넘버링 도면 3종 + HTML 원형 범례) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [불 없이 체온 지키는 낙엽 움막 만드는 법](public/protocol-03.html) | `pr03-outcome-diagram.webp` | 3단계 (Option A+ 넘버링 도면 3종 + HTML 원형 범례) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [야생에서 나무 베는 돌도끼 만드는 법](public/protocol-04.html) | `pr04-outcome-diagram.webp` | 3단계 (Option A+ 넘버링 도면 3종 + HTML 원형 범례) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [끊어지지 않는 야생 밧줄 꼬아 만드는 법](public/protocol-05.html) | `pr05-outcome-diagram.webp` | 5단계 (Option A+ 넘버링 도면 5종 + HTML 원형 범례) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [비바람 막고 열기 가두는 진흙 화덕 만드는 법](public/protocol-06.html) | `pr06-outcome-diagram.webp` | 5단계 (Option A+ 넘버링 도면 5종 + HTML 원형 범례) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [흙구덩이 숯가마로 단단한 숯 굽는 법](public/protocol-09.html) | `pr09-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [송진으로 상처 연고와 방수 접착제 만드는 법](public/protocol-10.html) | `pr10-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 식생 실사 2종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [낚싯대 없이 통발 엮어 물고기 잡는 법](public/protocol-11.html) | `pr11-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 식생·미끼 실사 2종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [연기 없이 물 끓이는 간이 화덕 만드는 법](public/protocol-12.html) | `pr12-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 폐자재 실사 2종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [감염 막는 천연 살균 잿물 비누 만드는 법](public/protocol-13.html) | `pr13-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 식생 실사 2종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [야생에서 찢어진 옷과 신발 꿰매는 법](public/protocol-14.html) | `pr14-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 생체자재 실사 2종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [화재·유독가스 막는 간이 방독 마스크 만드는 법](public/protocol-15.html) | `pr15-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 활성탄·모래 실사 2종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [전기 없이 음식 보관하는 천연 냉장고 만드는 법](public/protocol-16.html) | `pr16-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 무유약 토기·삼베 실사 2종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [썩는 날가죽을 질긴 방수 가죽으로 만드는 법](public/protocol-17.html) | `pr17-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 날가죽·잿물·참나무·훈연 가죽 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [팔다리 골절·출혈 시 응급 부목 고정하는 법](public/protocol-18.html) | `pr18-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 삶은 삼베·이끼 부목·4점 결속·손톱 혈색 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [냉장고 없이 고기·생선 오래 말려 보관하는 법](public/protocol-19.html) | `pr19-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 살코기·삼발이·무화염연기·완성육포 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [바닷물 끓여 마실 민물로 바꾸는 법](public/protocol-20.html) | `pr20-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 대나무마디관통·토기경사거치·물이끼냉각·증류수천연소금 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [가스·전기 끊겼을 때 실내 간이 난로 만드는 법](public/protocol-21.html) | `pr21-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 세척참치캔·트위스트심지·식용유침투·호일반사난로 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [정전·난방 중단 시 실내 보온 텐트 만드는 법](public/protocol-22.html) | `pr22-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 3겹골판지매트·은박상자후드·신문지볼침낭·완성방한캡슐 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [단수·정전 시 오염된 물 걸러 살균하는 법](public/protocol-23.html) | `pr23-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 도자기저수조침전·면수건사이펀·투명PET산소폭기·은박SODIS반사판 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [탈수 쇼크 막는 경구수액과 식염수 만드는 법](public/protocol-24.html) | `pr24-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 1L끓인물계량·소금설탕배합·5분간격소량섭취·0.9%식염수상처세척 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [단수 시 악취·전염병 막는 비상 변기 만드는 법](public/protocol-25.html) | `pr25-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 레버잠금이중봉투·10cm신문지흡수대·참나무숯나무재도포·구스넥이중밀봉격리 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [장기 고립 시 실내에서 콩나물·새싹 키우는 법](public/protocol-26.html) | `pr26-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 파손콩선별침지·45도면거즈배수·골판지암실후드·5일차비타민새싹수확 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [조난·매몰 시 호루라기·반사경으로 구조 요청하는 법](public/protocol-27.html) | `pr27-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + T자금속판돌연마·1mm취구공명실·양옆손가락밀폐120dB·V자손가락10km반사경 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [한파·침수 시 발 동상 막는 방수 깔창 만드는 법](public/protocol-28.html) | `pr28-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 5mm골판지은박깔창·15mm구긴신문지에어포켓·비닐증기방수막1마디여유·3~4h신문지교체혈류체크 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [라이터 없을 때 햇빛 모아 불 피우는 법](public/protocol-29.html) | `pr29-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 캔바닥오목반사경연마·무기포페트병물렌즈·1.5mm흑색부싯깃초점점화·새둥지산소공급화염 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [물 없을 때 나뭇잎과 땅에서 식수 모으는 법](public/protocol-30.html) | `pr30-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 잎증산포집·지지목격리·지중풀잎증류·45도응축수적 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [폭격·지진 시 창문 파편 막고 대피 구역 만드는 법](public/protocol-31.html) | `pr31-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 격자테이프·습윤신문지·암막커튼·내력벽삼각구역 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [대량 출혈 지혈대와 가슴 구멍 응급 처치하는 법](public/protocol-32.html) | `pr32-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 광폭벨트결속·막대360도회전·시각T기록·3면비닐밸브 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [냄비 없을 때 나무 그릇 만들어 물 끓이는 법](public/protocol-33.html) | `pr33-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 진흙둑숯불태우기·돌날긁기목재그릇·육지화강암예열·생나무집게100℃비등 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [정전 시 페트병과 햇빛으로 어두운 실내 밝히는 법](public/protocol-34.html) | `pr34-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 라벨제거띠연마·표백제3방울만수·1:2판자끼움·방수밀봉55W조명 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [폭우·침수 시 하수구 역류와 현관 침수 막는 법](public/protocol-35.html) | `pr35-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 배수구3겹고무중량·변기반충전마개·납작물주머니벽돌·30cm지그재그둑 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [야생 고립 시 도토리 독성 빼고 가루·묵 만드는 법](public/protocol-36.html) | `pr36-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 부력선별껍질까기·화강암미세분쇄·면천찬물해독·1년건조가루도토리묵 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [지진·건물 붕괴 시 무거운 잔해 들어 올리는 법](public/protocol-37.html) | `pr37-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 맨바닥받침점4:1지렛대·90도교차우물정탑·2~3cm쐐기외부밀기·양쪽괴임단독지지 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [한파·난방 중단 시 창문 외풍과 열 손실 막는 법](public/protocol-38.html) | `pr38-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 젖은손등외풍탐색·물분무공기방울밀착·은박복사열차폐·아침결로닦기5분환기 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [폭염·야외 고립 시 열사병 체온 빠르게 낮추는 법](public/protocol-39.html) | `pr39-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 그늘속흙1뼘침상·3대동맥젖은천·3~5분재적심바람·의식확인소량ORS 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [구급차 불통 시 응급 들것 만들어 부상자 옮기는 법](public/protocol-40.html) | `pr40-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 소매뒤집기긴막대·지퍼바닥2벌관통·중앙10초하중시험·머리수건4인이송 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [배관 파열 시 누수와 침수 막는 법](public/protocol-41.html) | `pr41-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 밸브차단표면건조·2겹고무광폭패치·나무덧대기압착결속·1/4감압대야격리 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [폭우 시 바닥 침수 막는 고상식 나무 침상 만드는 법](public/protocol-42.html) | `pr42-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 고지대Y자4기둥고랑·홈세로들보가로대·생가지손뼘낙엽이불·하중점검빗물배수 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [실내 화재 시 문틈 연기 막고 구조 기다리는 법](public/protocol-43.html) | `pr43-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 손등문열기확인·젖은수건사방밀봉·바닥한뼘낮춤호흡·최소창문흰천신호 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [정전 시 냉장고 냉기 지키고 음식 보관하는 법](public/protocol-44.html) | `pr44-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 문테이프봉인·상단얼음물통·앞옆담요단열뒤쪽여유·얼음결정식중독선별 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [야생에서 진흙 빚어 불에 굽는 토기 그릇 만드는 법](public/protocol-45.html) | `pr45-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 찰흙모래4:1고리시험·진흙줄강돌두드림·그늘손톱완전건조·예열숯불맑은종소리 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [차량 침수 시 창문 깨고 물 밖으로 탈출하는 법](public/protocol-46.html) | `pr46-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 벨트창문우선·머리받침대모서리지렛대·천장호흡수압평형·고지대구조신호 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [지진 후 가스 폭발과 누전 화재 막고 대피하는 법](public/protocol-47.html) | `pr47-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 신발장갑파편방호·가스밸브90도수직비눗물점검·두꺼비집차단배수정지·X자균열공터대피 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [나침반 없이 산과 들에서 동서남북 방향 찾는 법](public/protocol-48.html) | `pr48-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 그림자막대기15분동서선·정오바늘시계이끼검증·북두칠성W자북극성·먼표적능선물길하산 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [정전 시 엘리베이터 갇혔을 때 구조 기다리는 법](public/protocol-49.html) | `pr49-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 비상통화문금지·벽면저자세환기·신발3회타격화기금지·후퇴단차계단대피 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [건물 화재 연기 속 낮은 자세로 탈출하는 법](public/protocol-50.html) | `pr50-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 손등문열젖은천·바닥포복벽짚기·승강기금지계단하강·바람위공터입헹굼 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [강가 얕은 물에 돌살 쌓아 물고기 잡는 법](public/protocol-51.html) | `pr51-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 여울V자배치·납작돌자갈마감·좁은목가둠터·숯불가열복구 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [침수 길에서 끊어진 전선 감전 피해 대피하는 법](public/protocol-52.html) | `pr52-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 위험거리10걸음·양발밀착이동·접근경고신고·차단대기차량 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [정전 시 스마트폰 배터리 오래 아끼는 법](public/protocol-53.html) | `pr53-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 밝기최저초절전·비행기모드정시점검·종이메모체온보온·예비전원끄기손전등 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [야생에서 칡·버드나무 껍질로 바구니 엮는 법](public/protocol-54.html) | `pr54-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 푸른가지강돌불림·열십자바닥부채살·안팎교차안쪽잇기·테두리끼움그늘건조 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [단수 대비 아파트 수돗물 비상 저장하고 아껴 쓰는 법](public/protocol-55.html) | `pr55-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 식수생활수분리·그늘날짜밀봉·국자덜기8잔배분·녹물배출거름망세척 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [강풍·태풍 시 간판·유리 파편 피해 대피하는 법](public/protocol-56.html) | `pr56-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 우산접기머리보호·간판나무전선우회·돌풍낮은자세·콘크리트실내대기 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [야생에서 대나무로 뚜껑 달린 물통 만드는 법](public/protocol-57.html) | `pr57-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 성숙줄기선별·바닥여유입구연마·모래속막세척·나뭇잎마개누수점검 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [한파 시 수도관 동파 막고 얼은 배관 녹이는 법](public/protocol-58.html) | `pr58-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 계량기함보온·야간실줄기물·수건미지근한물해빙·마른휴지누수점검 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [폭설 시 차량 고립되면 체온 지키며 버티는 법](public/protocol-59.html) | `pr59-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 배기관눈치우기·담요신문지보온·창문틈환기·차안구조대기 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [야생에서 돌판으로 생선과 고기 안전하게 굽는 법](public/protocol-60.html) | `pr60-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 마른돌판선별·받침돌3개수평·숯불예열닦기·얇게썰어완전익힘 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **SHELTER** | [여름철 정전 시 선풍기 없이 실내 더위 식히는 법](public/protocol-61.html) | `pr61-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 햇빛차단플러그·맞바람젖은수건·수건발담그기부채·수분보충쉼터 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MEDICINE** | [산불 연기 번질 때 집 안 공기 지키며 대피하는 법](public/protocol-62.html) | `pr62-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 틈새밀봉·베란다비우기물통·마스크긴옷·대피도로 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **FOOD** | [야생에서 나뭇잎과 나무껍질로 빗물 모으는 법](public/protocol-63.html) | `pr63-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 잎껍질선별·Y자경사받침·자갈흙막기·가라앉히기 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **TOOLS** | [정전 시 어두운 아파트 계단 내려가는 법](public/protocol-64.html) | `pr64-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 운동화불빛준비·난간발끝하강·층참휴식·문턱수동문 실사 4종) | 7개국어 완비 | ✅ 라이브 |
| **MATERIALS** | [유리창 깨졌을 때 파편 치우고 임시로 막는 법](public/protocol-65.html) | `pr65-outcome-diagram.webp` | 4단계 (Option A+ 넘버링 도면 4종 + HTML 원형 범례 + 장갑큰조각수거·낮은빛젖은종이·상자밀봉배출·창틀골판지비닐 실사 4종) | 7개국어 완비 | ✅ 라이브 |

> **[주제 정책 공지: 매듭(Knot) 및 복잡 조립 덫 주제 영구 제외]**: 2D/3D 정적 도면만으로 직관적 공간·기계 조립 조작을 전달하기 어렵고 야전·시각 혼선을 초래하는 매듭법(`PR-07`)과 4자형 바위 덫(`PR-08`)은 파이프라인에서 영구 제외되었습니다 (`PR-07`은 `_archived_shells/` 격리, `PR-08`은 JSON·래스터 삭제 후 `worker/index.ts` 및 `public/_redirects` 301 리디렉션 처리 · 레거시 SVG 벡터 자산은 보존).

---

## 📂 아키텍처 구조
```text
primitive-survival/
├── content/               # [Content Layer] Git 기반 순수 JSON 프로토콜 & 지식 트리
│   ├── protocols/         # 개별 생존 교범 마스터 데이터 (PR-01 ~ PR-65 중 63편, PR-07·PR-08 제외)
│   │   └── locales/       # 6개 타겟 언어 번역본 (en, ja, es, de, pt, zh-TW)
│   ├── images/            # Option A+ 넘버링 .webp 도면(pr01~06·09~65-*-diagram.webp 315종 등 PR-01~06·09~65 전편 63/63 100% 전환), 주제별 고유 카드 아이콘(pr01~06·09~65-icon.webp 전편 63/63 100% 전환) & 3D 실물/식생 식별 에셋(총 590종, og-default.jpg 포함)
│   ├── assets/            # PWA 래스터 아이콘 (icon-192.png, icon-512.png)
│   ├── affiliates/        # 한국어(`ko`) 전용 비상용품 제휴 카탈로그 (`coupang-ko.json` 16종 + 다이나믹 배너 설정)
│   ├── svgs/              # 레거시/폴백 공용 벡터 기술 도면 (총 344종: 활성 315종[스텝 252 + 결과 63], 보존 29종)
│   └── knowledge-tree.json# 문명 복원 지식 그래프 (도메인/티어/분과)
├── src/
│   ├── types/             # [Type Layer] TypeScript 엄격 규격 (단일 진실 공급원)
│   ├── site.config.ts     # 사이트 메타데이터, PWA 경로, AdSense, Firebase 설정
│   ├── i18n/              # [i18n Layer] 7대 언어 사전 및 무상태 판별 엔진
│   ├── state/             # [State Layer] 외장 런타임 번들(`runtime-bundles.ts`) + 페이징, 카테고리, 검색, 테마, 댓글 상태 모듈
│   │   ├── runtime-bundles.ts # protocol-runtime.js, feed-runtime.js, policy-runtime.js 외장 번들 생성기
│   │   ├── search.state.ts # 인메모리 검색, 초성 탐색, 카테고리 필터 칩 및 키보드 단축키(Cmd+K, /, ESC, Tab, 방향키) 런타임
│   │   ├── feed.state.ts   # 동적 피드 페이징 및 정렬 상태 관리
│   │   ├── locale.state.ts # 7개국어 Subdirectory 경로 라우팅 & 언어 드롭다운 상태 관리 엔진
│   │   ├── crosslink.state.ts # a[data-proto="crosslink"] 호버 프리뷰 싱글톤 HUD 팝오버 런타임
│   │   ├── comment.state.ts # Firebase RTDB 댓글·1단 대댓글, 2FA SHA-256 PIN 수정/삭제, 스팸 차단 및 1-클릭 번역
│   │   ├── theme.state.ts  # 다크/라이트 테마 토글 및 로컬 스토리지 동기화
│   │   ├── checklist.state.ts # 체크리스트 카운터 및 진행률 실시간 연산
│   │   ├── pwa.state.ts    # Service Worker 등록 및 오프라인 배너 런타임
│   │   └── firebase.state.ts # Firebase Realtime Database 조회수/확인 텔레메트리 스크립트
│   ├── components/        # [Presentational Layer] 순수 UI 컴포넌트 (DOM 무의존)
│   │   ├── feed/          # FeedHeader, QuickScenarioHub, ProtocolCard, Pagination
│   │   ├── layout/        # GlobalNav, Header, LanguageSwitcher, StickyActionBar(in-flow), SearchModal, CrosslinkPopover, Footer
│   │   └── protocol/      # HeroSection, OutcomePreview, Checklist, StepCard, FatalWarning, FaqSection, KoreanAffiliateGear, RelatedProtocols, ReferenceSafetySection, CommentSection
│   ├── content/           # category-meta.ts (5대 카테고리 정적 메타), protocol-faqs.ts (전편 FAQ)
│   ├── services/          # [Service Layer]
│   │   ├── search.service.ts # Fuse.js 퍼지 검색, 슬림 인덱스 구축, 택티컬 하이라이팅 및 스니펫
│   │   ├── affiliate.service.ts # 한국어(`ko`) 전용 비상용품 자동 매칭, 제휴 URL/배너 검증 및 비한국어 격리 엔진
│   │   ├── posting-review.service.ts # 5대 심층 포스팅 품질 감수 엔진 (안전, 무도구 재현성, SEO, 글로벌 현지화, 법무/AdSense 정책)
│   │   ├── content-enrichment.service.ts # 문맥 하이퍼텍스트 크로스링커 & 콘텐츠/벡터/실사 보강 감수 엔진
│   │   ├── gemini-model-resolver.service.ts # Gemini 텍스트·이미지(Nano Banana 3)·TTS 동적 자동 리졸버
│   │   ├── image-generator.service.ts # Gemini/Imagen 이미지 생성 서비스 (레퍼런스·imageSize·재시도·안전 차단 검증)
│   │   ├── pwa.service.ts # 결정론적 Service Worker 캐시 생성
│   │   ├── svg-audit.service.ts # 5중 루프 가드 & 도면 기하학 충돌 감사기
│   │   ├── svg-design-auditor.service.ts # 기계공학 유클리드 좌표 공차 & 멀티모달 비전 감수기
│   │   ├── svg-generator.service.ts # Gemini SVG 합성 및 폴백 생성기
│   │   ├── protocol-generator.service.ts # AI 자동 발행 & 고증 검증기
│   │   ├── plain-korean-editor.service.ts # 초등학생 눈높이 문체 감수 & 난해어 자동 교정기
│   │   ├── shorts.service.ts # 45초 글로벌 유튜브 쇼츠 대본 및 SRT 생성기
│   │   ├── tts.service.ts # 쇼츠용 다국어 TTS 음성 합성 및 캐시 서비스
│   │   ├── deploy.service.ts # Git 커밋 & 푸시 자동화
│   │   ├── seo.service.ts # sitemap.xml, robots.txt, 7개국어 rss.xml, Schema.org, 검색엔진 소유권 메타
│   │   └── topic-curator.service.ts # 지식 트리 연계 차기 주제 큐레이터
│   ├── utils/
│   │   ├── hangul.util.ts # 유니코드 초성 분해(0.0001ms) 및 한글 자음 검색 판별 유틸
│   │   ├── sanitize.util.ts # HTML XSS 이스케이프 및 문자열 정제 유틸
│   │   ├── svg-renderer.ts # 고해상도 SVG-to-PNG 렌더링 유틸
│   │   └── protocol-timestamp.ts # Git 커밋 및 콘텐츠 해시 기반 타임스탬프 동기화 유틸
│   ├── render-policy.ts   # Google AdSense 4대 규정 페이지(About, Privacy, Terms, Contact, 광고 스크립트 0건) 정적 컴파일러
│   ├── render-not-found.ts # 커스텀 404.html 정적 컴파일러 (noindex, follow)
│   ├── policy-content.ts  # 7개국어 4대 정책 페이지 본문 마크업 (국가별 공식 안내, DART 쿠키, 동의 관리, 면책)
│   ├── render.ts          # 상세 교범 정규 웹 페이지 컴파일러
│   ├── render-index.ts    # 정적 분할 홈 피드(/page/2..6) 및 5대 카테고리 아카이브(/category/*) 컴파일러
│   └── pipeline.ts        # 엔드투엔드 정적 사이트 컴파일 파이프라인
├── database.rules.json    # Firebase RTDB 보안 규칙 (조회수/좋아요, 댓글 2FA PIN 검증 & 1회용 토큰 소각, 스팸 차단)
├── scripts/               # [CLI Scripts] generate-image.ts, sync-timestamps.ts, audit-svg-design.ts, submit-indexnow.ts, sync-coupang.ts, serve.ts
├── wrangler.jsonc         # Cloudflare Workers Static Assets 설정 (drop-trailing-slash, not_found_handling: 404-page, run_worker_first)
├── worker/                # [Edge Layer] Cloudflare Worker 진입점
│   └── index.ts           # www→apex 301, PR-07/08 전 언어 301, /?cat=·/?page=·?lang= 정규화, 보안/PWA/RSS 헤더
├── public/                # [Build Artifacts] 핵심 477종 정적 HTML(전체 582종: /category/*·/page/* 포함), 7개국어 rss.xml, sw.js(91개 경로), assets/{tailwind.min.css,fuse.basic.min.js,search-index.js,ui-strings.js,protocol-runtime.js,feed-runtime.js,policy-runtime.js}, sitemap.xml(한국어 73 URL)
└── tests/                 # [Quality Audit] 22개 테스트 파일 / 16개 스위트 / 300개 테스트 (전수 PASS)
```

---

## 🚀 빠른 시작 (Local Development)

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
```bash
cp .env.example .env
# .env 파일에 GEMINI_API_KEY 설정 (npm run gen:image · 다국어 번역 · SVG 디자인 감사 시 사용)
```

### 3. 정적 빌드 및 컴파일
```bash
npm run build
# 또는
node --experimental-strip-types src/pipeline.ts
```

### 4. 품질 감사 테스트 실행
```bash
npm test
```
*(22개 테스트 파일 / 16개 스위트 / 300개 단위 테스트 전수 검증: 1) 원시 고증 방어, 2) 스키마 규격, 3) LLM 회복력, 4) HTML 무결성 · FOUC 차단 · Subdirectory SSG 비한국어 핵심 408페이지 한글 누수 0건 · PR-01~06·09~65 전편 63/63 Option A+ 도면/범례 · 상세 하단 연관 교범(`RelatedProtocols`) 검증, 5) PWA 오프라인 캐시(91개 스마트 프리캐시 · 자체 호스팅 Tailwind CSS · 외장 런타임 3종 · 언어별 오프라인 폴백 VM 검증), 6) 정적 분할 피드(`/page/2..7`, `/category/*`) · 6대 위기 바로가기(`QuickScenarioHub`) · 63/63 주제 전용 아이콘 검증, 8) 자동 생성 파이프라인, 9) SEO & AdSense · 한국어 73 URL `sitemap.xml` · 외국어 `noindex, follow` · `404.html` · Cloudflare Worker 정규화 검증, 10) 벡터 도면 기하학 감사 & 무한루프 차단, 12) 기계공학 축 & 유클리드 좌표 정밀 감사, 13) Git/콘텐츠 해시 기반 타임스탬프 동기화 엔진, 14) 쉬운 한국어 문체 감수 엔진, 15) 클라이언트 인메모리 검색 엔진 · 초성 탐색 무결성, 16) 5대 포스팅 품질 심사 · AI 조어/가짜 영문 학명/`Step N:`/`>` 0건 · 내부 링크 0~2개 제한 검증, 17) Firebase 텔레메트리 런타임 & 보안 규격, 18) 쇼츠 OSMU 패키지, 19) 7개국어 4대 정책 페이지(광고 코드 0건) · Consent Mode v2, 20) 7개국어 UI_STRINGS 커버리지, 21) 제미나이 최신 모델 & 이미지 생성 동적 자동 리졸버 무결성, 22) Firebase RTDB 2FA 댓글·1단 대댓글·무과금 1-클릭 번역·스팸 차단 및 보안 규칙 무결성, 23) gen:image CLI 입력 검증·보안 가드·원자적 쓰기·서킷 브레이커·sharp WebP 폴백, 24) 쿠팡 제휴 비활성화(`AFFILIATE_ENABLED = false`)·수동 매칭 전용·URL 보안 및 Open API 서명 검증)*

### 5. 타임스탬프 & 콘텐츠 해시 물리 동기화
```bash
npm run sync:timestamps
```
*(Git 커밋 이력, 실질 콘텐츠 해시(SHA-256), 파일시스템 변경을 종합하여 마스터 JSON 및 6개국어 번역 파일에 `updatedAt` 및 `contentHash`를 물리적으로 동기화 영속화)*

### 6. Option A+ 도면 및 실사 이미지 생성 CLI (Nano Banana 3)
```bash
npm run gen:image -- --help
npm run gen:image -- --aspect 1:1 --quality 84 --resize 800 --ref content/images/pr01-step-02-diagram.webp --prompt-file prompt.txt --out content/images/prXX-step-01-diagram.webp
```
*(최신 `gemini-nano-banana-3` 우선 리졸브, `.webp` 확장자 시 `cwebp` 자동 압축, 배치 매니페스트 `--batch` 및 10건 초과 과금 가드 `--yes` 지원)*

---

## 🤖 전담 자동화 스킬 (Antigravity Skills)

- **`publish-protocol`**: 신규 생존 가이드 기획부터 초등학생 눈높이 3~6단계 본문 작성, **방안 A+ 넘버링 WebP 도면(`npm run gen:image` · Nano Banana 3 + `cwebp` 및 `read_file` 시각 QA) 및 3D 실물 에셋**, 7개국어 원형 HTML 범례(`data-svg-legend-*`) & 6대 글로벌 언어 현지화, 5대 품질 심사, 정적 빌드, 그리고 **마지막 `sync` 스킬 자동 호출**까지 원스톱으로 완결하는 통합 발행 스킬.
- **`survival-multilingual-translator`**: `en`, `ja`, `es`, `de`, `pt`, `zh-TW` 전문 통역 에이전트 병렬 가동 및 도면 범례 `diagramLegend` 1:1 인덱스·쇼츠 대본 현지화 스킬.
- **`sync`**: 코드베이스 변경 사항과 프로젝트 문서(`PROJECT_SPEC.md`, `README.md`, `AGENTS.md`, `NEXT_TOPIC_PROMPT.md`) 간의 불일치를 전수 검사하고 최신 상태로 동기화하는 감사 스킬.


---

## 📜 라이선스
- **소스 코드 (빌드 파이프라인·런타임·컴포넌트)**: MIT License
- **생존 가이드 본문 텍스트 및 자체 제작 도면**: 개인 학습 및 재난 대비 목적의 무료 열람·오프라인 저장·인쇄 가능 (상업적 재배포 문의: `zozero94@gmail.com`)
