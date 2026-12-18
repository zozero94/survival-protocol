# 🎯 차기 작업 프롬프트 큐 (Next Protocol Task Queue)

이 파일은 `survival-protocol` 파이프라인에서 다음 번 프로토콜을 자동 생성할 때 AI 에이전트에게 전달할 주제 프롬프트입니다.

---

## 📌 [NEXT TOPIC: PR-49 — 정전 시 엘리베이터 갇혔을 때 안전하게 구조 기다리는 법 (Track B — 도시 재난 생존 공학 1회차)]

### 0. 주제 선택 및 트랙 로테이션 근거 (2:1 도시 재난 : 원시·야전 로테이션 준수)
- **트랙 배정**: 직전 `PR-48`(나침반 없이 산과 들에서 동서남북 방향 찾는 법, Track A 1회차) 완료에 이어 **Track B(도시 재난·생활 폐자재 및 비상 대응 생존 공학 1회차)** 주제로 복귀함 (차기 `PR-50`에서 Track B #2 예정).
- **기존 주제 비중복**: 실내 화재 문틈 밀봉 대기(`PR-43`)·지진 후 가스 차단 및 계단 대피(`PR-47`)와 겹치지 않는 **고층 건물 정전·지진 시 승강기 갇힘 상황의 100% 생존 대기 및 구조 공학**을 다룬다.
- **독립 공익 가치**: 엘리베이터 정전·정지 시 가장 큰 인명 사고는 기계 고장 추락이 아니라 **패닉에 의한 무리한 문 강제 개방과 틈새 추락(승강로 낙하) 및 질식 오해**에서 발생한다. 비상벨·휴대전화 신고 이후 안전하게 자세를 낮추고 체온·공기·신호등을 관리하며 119 구조대 도착까지 생존하는 실전 매뉴얼을 제공한다.

### 1. 프로토콜 핵심 제원 (SSOT 규격)
- **Protocol ID**: `PR-49` (화면 노출 금지 비번호 규칙 준수)
- **Category (SSOT 5대 분과 강타입)**: `SHELTER` (`[불·거처·보온]`)
- **Slug**: `49-elevator-power-outage-survival`
- **제목 (Title — 직관적 1줄, 15~28자 권장)**: `정전 시 엘리베이터 갇혔을 때 안전하게 버티는 법`
- **위협 수준 (`threatLevel`)**: `CRITICAL`
- **threatLevelText**: `[정전 승강기 갇힘 시 무리한 탈출 금지 · 비상통화 버튼 · 벽면 낮은 자세 대기 및 구조 신호 공학]`

### 2. 완제품 우선 원칙 (Ready-Made Alternative) + 무도구 4단계 핵심 행동 지침
- **`summary` 서두 완제품 우선 안내**:
  - 엘리베이터 내부의 비상 통화 버튼(인터폰)이 작동하고 휴대전화 신호가 잡히며 건물 비상등과 예비 배터리가 살아 있다면, 즉시 인터폰과 119로 승강기 고유번호와 층수를 알리고 관리실·구조대 안내를 받으며 기다리는 것이 가장 빠르고 안전함을 먼저 명시한다.
  - 반면 대형 정전으로 비상등과 인터폰이 모두 꺼지거나 전파가 약해 연결이 더딘 상황에서도 절대 문틈을 강제로 열어 기어나오려 하지 말고, 층 버튼 점검·외부 소리 신호·벽면 저자세 체온 유지·119 구조 연동 수칙을 지켜야 함을 [실내 화재 시 문틈 연기 막고 구조 기다리는 법](/protocol-43), [조난·매몰 시 호루라기·반사경으로 구조 요청하는 법](/protocol-27), [지진 후 가스 폭발과 누전 화재 막고 대피하는 법](/protocol-47)과 연결해 제시한다.
- **Step 1 (`pr49-step-01-diagram.webp` · `id-elevator-intercom-door-stay.jpg`)**:
  - **제목**: `Step 1: 비상 통화 버튼 누르고 열림 버튼 외 강제 문 열기 절대 금지하기`
  - **핵심 동작**:
    1. 천장이나 바닥 틈에 매달리지 말고 중심을 잡은 뒤 **열림 버튼과 인터폰 비상 통화 버튼**을 눌러 관리실·119에 승강기 고유번호 알리기.
    2. 휴대전화 배터리를 아끼기 위해 화면 밝기를 낮추고, 전파가 안 터지면 전원을 아예 끄지 말고 **비행기 모드 해제 후 간격 두고 119 문자·신고** 시도하기.
    3. 문이 살짝 벌어져 층 사이가 보이더라도 **엘리베이터가 갑자기 움직여 끼이거나 아래 승강로로 떨어지는 치명적 사고를 막기 위해** 절대 문을 벌려 빠져나가지 않기.
- **Step 2 (`pr49-step-02-diagram.webp` · `id-elevator-wall-sit-vent-breathe.jpg`)**:
  - **제목**: `Step 2: 좁은 승강기에서 등 벽에 기대 주저앉아 호흡 아끼고 환기 믿기`
  - **핵심 동작**:
    1. 불이 다 꺼져 깜깜하더라도 엘리베이터 칸은 밀폐 상자가 아니라 **문 틈새와 천장 환기구로 바깥 공기가 계속 통하는 구조**임을 떠올려 과호흡과 공포 진정시키기.
    2. 갑작스러운 흔들림이나 재가동 충격에 넘어지지 않도록 **양손으로 손잡이를 잡거나 벽면에 등을 기대고 무릎을 세워 낮게 앉아** 머리와 목을 보호하기.
    3. 겉옷이나 가방을 깔고 앉아 차가운 바닥 냉기를 막고, 소지품이나 물이 있다면 [탈수 쇼크 막는 경구수액과 식염수 만드는 법](/protocol-24)처럼 조금씩 입만 축이며 체력 아끼기.
- **Step 3 (`pr49-step-03-diagram.webp` · `id-elevator-shoe-knock-whistle-signal.jpg`)**:
  - **제목**: `Step 3: 인터폰 먹통일 때 신발·동전으로 문 두드려 바깥에 위치 알리기`
  - **핵심 동작**:
    1. 정전으로 비상 통화 버튼까지 응답이 없다면, 맨손으로 쳐서 손목이 다치지 않게 **벗은 신발 뒤축이나 묵직한 열쇠·동전으로 철제 문을 규칙적으로 세 번씩 두드려** 바깥 복도에 소리 내기.
    2. 배낭에 호루라기가 있거나 빈 음료 캔 등이 있다면 [조난·매몰 시 호루라기·반사경으로 구조 요청하는 법](/protocol-27)처럼 날카로운 소리를 내어 구조대에게 갇힌 층 위치 알리기.
    3. 불빛을 비추겠다고 **라이터나 성냥·양초를 절대 켜지 않기** (좁은 공간의 산소를 태우고 유독 연기와 화재를 부르는 위험 차단).
- **Step 4 (`pr49-step-04-diagram.webp` · `id-elevator-rescue-door-step-clear.jpg`)**:
  - **제목**: `Step 4: 구조대 도착 소리 들리면 문 앞 한 걸음 물러나 지시에 맞춰 나오기`
  - **핵심 동작**:
    1. 바깥에서 구조대가 문을 여는 소리나 목소리가 들리면 **문 바로 앞에서 한 걸음 이상 뒤로 물러나** 문 여는 연장이나 파편에 맞지 않게 자리 비우기.
    2. 문이 열렸을 때 승강기 바닥과 복도 바닥 높이 차이를 먼저 눈으로 확인하고, 구조대원이 손을 잡아 줄 때까지 뛰지 말고 천천히 발 내딛기.
    3. 지진이나 정전 화재가 동반된 건물이라면 빠져나온 직후 [지진 후 가스 폭발과 누전 화재 막고 대피하는 법](/protocol-47)·[실내 화재 시 문틈 연기 막고 구조 기다리는 법](/protocol-43)을 따라 비상 계단으로 바깥 공터에 대피하기.

### 3. Option A+ 시각 에셋 & 7개국어 번역 요구사항
- `npm run gen:image` (또는 보조 `generate_image` + `cwebp` 800/1024/256px) 10종 생성 + **전수 `read_file` 시각 QA 필수** (텍스트·단위 0자, 시안 번호 배지 1..3/1..4 정확성):
  1. `content/images/pr49-icon.webp` (`1:1`, `256px`, ref: `content/images/pr41-icon.webp`)
  2. `content/images/pr49-step-01-diagram.webp` (`1:1`, `800px`, ref: `content/images/pr01-step-02-diagram.webp`)
  3. `content/images/pr49-step-02-diagram.webp` (`1:1`, `800px`, ref: `content/images/pr01-step-02-diagram.webp`)
  4. `content/images/pr49-step-03-diagram.webp` (`1:1`, `800px`, ref: `content/images/pr01-step-02-diagram.webp`)
  5. `content/images/pr49-step-04-diagram.webp` (`1:1`, `800px`, ref: `content/images/pr01-step-02-diagram.webp`)
  6. `content/images/pr49-outcome-diagram.webp` (`16:9`, `1024px`, ref: `content/images/pr01-outcome-diagram.webp`)
  7. `content/images/id-elevator-intercom-door-stay.jpg` (`4:3`, `800px`)
  8. `content/images/id-elevator-wall-sit-vent-breathe.jpg` (`4:3`, `800px`)
  9. `content/images/id-elevator-shoe-knock-whistle-signal.jpg` (`4:3`, `800px`)
  10. `content/images/id-elevator-rescue-door-step-clear.jpg` (`4:3`, `800px`)
- 폴백 SVG 5종 (`pr49-step-01~04.svg`, `pr49-outcome.svg`) + 6대 다국어(`en`, `ja`, `es`, `de`, `pt`, `zh-TW`) 현지화 JSON (`FORBIDDEN_TERMS`·한글 누수 0건, `.html` 링크 금지) + `tests/04`, `06`, `10`, `19` + `README.md` + `PROJECT_SPEC.md` 동기화.
- **차기 큐 갱신 지침**: `PR-49` 완료 시 본 파일을 **`PR-50` (Track B — 도시 재난 생존 공학 2회차)** 주제로 갱신할 것 (예: `유독 연기 차오른 건물 복도에서 낮은 자세로 탈출하는 법` 등, 완료 후 `PR-51`에서 Track A 복귀).
