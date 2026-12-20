# 🎯 차기 작업 프롬프트 큐 (Next Protocol Task Queue)

이 파일은 `survival-protocol` 파이프라인에서 다음 번 프로토콜을 자동 생성할 때 AI 에이전트에게 전달할 주제 프롬프트입니다.

---

## 📌 [NEXT TOPIC: PR-52 — 폭우·침수 시 끊어진 전선 감전 피해 대피하는 법 (Track B — 도시 재난 생존 공학 1회차)]

### 0. 주제 선택 및 트랙 로테이션 근거 (2:1 도시 재난 : 원시·야전 로테이션 준수)
- **트랙 배정**: 직전 `PR-51`(강가 얕은 물에 돌살 쌓아 물고기 잡는 법, Track A 1회차) 완료에 따라 **Track B(도시 재난 생존 공학 1회차)**로 복귀함 (차기 `PR-53` Track B 2회차, `PR-54` Track A 편성 예정).
- **기존 주제 비중복 및 도메인 균형**: 실내 가스·누전 차단을 다룬 [지진 후 가스 폭발과 누전 화재 막고 대피하는 법](/protocol-47) 및 하수구 역류 방지를 다룬 [폭우·침수 시 하수구 역류와 현관 침수 막는 법](/protocol-35)과 달리, **야외 태풍·폭우로 물이 고인 도로에 전선이 끊어져 떨어졌을 때 야외 보행자가 감전·보폭 전압 위험을 피해 벗어나는 도시 재난 대피 공학**을 다룬다.
- **독립 공익 가치**: 비바람으로 떨어진 전선은 겉보기에 조용해도 주변 웅덩이 전체에 강한 전기를 흘려보낼 수 있어, 만지지 않고 다가가는 것만으로도 치명적 감전 사고가 발생한다. 누구나 맨몸·일상 소지품만으로 10걸음 이상 안전거리를 확보하고 두 발을 모아 벗어나는 법과 구조 금지 원칙을 직관적으로 시각화한다.

### 1. 프로토콜 핵심 제원 (SSOT 규격)
- **Protocol ID**: `PR-52` (화면 노출 금지 비번호 규칙 준수)
- **Category (SSOT 5대 분과 강타입)**: `SHELTER` (`[불·거처·보온]`) — 또는 안전 방호 관점 `MEDICINE` (`[의약·위생·방호]`) 중 도메인 균형 고려 선택 (`FOOD` 6, `SHELTER` 11, `TOOLS` 11, `MATERIALS` 9, `MEDICINE` 12 → `SHELTER` 권장)
- **Slug**: `52-downed-power-line-flood-escape`
- **제목 (Title — 직관적 1줄, 15~28자 권장)**: `침수 길에서 끊어진 전선 감전 피해 대피하는 법`
- **위협 수준 (`threatLevel`)**: `CRITICAL`
- **threatLevelText**: `[폭우·침수 야외 감전 방호 · 10걸음 이상 안전거리 · 두 발 모아 이동 · 금속 구조물 회피 및 119·한전 신고 공학]`

### 2. 완제품 우선 원칙 (Ready-Made Alternative) + 4단계 핵심 행동 지침
- **`summary` 서두 완제품 우선 안내**:
  - 재난 안전 문자·지자체 통제선·절연 장화 등 공식 안전 안내와 보호 장비가 있다면 즉시 통제 구역을 우회해 공식 대피소로 이동하는 것이 최우선임을 먼저 명시한다.
  - 그러나 폭우 중 길가에서 예고 없이 끊어진 전선과 고인 물을 마주쳤을 때는 절대 다가가지 말고 10걸음(시내버스 한 대 길이) 이상 떨어져 두 발을 모은 채 벗어나며 [지진 후 가스 폭발과 누전 화재 막고 대피하는 법](/protocol-47), [폭우·침수 시 하수구 역류와 현관 침수 막는 법](/protocol-35), [차량 침수 시 창문 깨고 물 밖으로 탈출하는 법](/protocol-46)과 연계해 대응해야 함을 안내한다.
- **Step 1 (`pr52-step-01-diagram.webp` · `id-powerline-hazard-zone-distance.jpg`)**:
  - **제목**: `Step 1: 전선과 젖은 웅덩이를 발견하면 버스 한 대 길이 이상 떨어지기`
  - **핵심 동작**:
    1. **불꽃·지지직 소리·물거품이 없어도 끊어진 전선은 살아 있다고 여기기**: 피복이 멀쩡해 보여도 전류가 흐를 수 있으므로 **눈앞에 떨어진 모든 전선**을 위험물로 판단하기.
    2. **전선 끝과 연결된 웅덩이에서 어른 10걸음(버스 한 대 길이) 이상 물러나기**: 마른 땅보다 젖은 바닥에서 전기가 훨씬 멀리 퍼지므로 **넉넉한 안전거리** 확보하기.
    3. **가로등·전봇대·금속 난간·젖은 나무줄기도 함께 피하기**: 쇠 기둥과 물에 젖은 나무를 타고 전기가 옆으로 흐르므로 **손이나 우산 끝으로 닿지 않기**.
- **Step 2 (`pr52-step-02-diagram.webp` · `id-powerline-feet-together-shuffle.jpg`)**:
  - **제목**: `Step 2: 이미 가까이 왔다면 두 발을 붙인 채 짧게 미끄러지듯 벗어나기`
  - **핵심 동작**:
    1. **크게 걸음을 내딛거나 달리지 않기**: 두 발 사이가 벌어지면 바닥의 전기 세기 차이 때문에 몸을 타고 전기가 흐르므로 **절대 보폭을 넓히지 않기**.
    2. **양발을 단단히 붙인 채 뒤꿈치를 떼지 않고 한 번에 반 뼘씩 밀어 이동하기**: 넘어지면 손과 몸이 넓은 면적으로 닿아 더 위험하므로 **무릎을 살짝 낮추고 균형을 잡기**.
    3. **전선이 있는 쪽에서 멀어지는 방향의 마른 고지대로만 이동하기**: 주변 웅덩이가 끝나는 **건조하고 높은 인도나 건물 안**까지 천천히 이어가기.
- **Step 3 (`pr52-step-03-diagram.webp` · `id-powerline-block-warn-call-utility.jpg`)**:
  - **제목**: `Step 3: 주변 사람 접근을 큰 소리로 막고 119와 전력 회사에 위치 알리기`
  - **핵심 동작**:
    1. **안전거리 밖에서 다가오는 보행자·차량에 큰 소리와 손짓으로 멈춤 신호 보내기**: 위험 구역에 다시 들어가지 말고 **소리·손짓만으로** 경고하기.
    2. **가방·마른 나뭇가지로도 전선을 치우거나 건드리지 않기**: 빗물에 젖은 나무·빗자루·우산·플라스틱 자루 표면으로도 전기가 통하므로 **물건으로 밀어 치우기 금지**.
    3. **119와 한전(국번 없이 123)에 정확한 주소와 위험 상황 신고하기**: 전봇대 번호나 주변 가게 간판을 함께 알려 **전력 차단이 먼저 이루어지게** 하기.
- **Step 4 (`pr52-step-04-diagram.webp` · `id-powerline-no-touch-rescue-safe-aid.jpg`)**:
  - **제목**: `Step 4: 쓰러진 사람이 있어도 맨손으로 잡지 말고 전원 차단 후 응급 처치하기`
  - **핵심 동작**:
    1. **전선 주변에 쓰러진 사람을 맨손이나 우산으로 끌어내지 않기**: 감전된 사람 몸에도 전기가 흘러 구하려는 사람까지 동시에 쓰러지므로 **절대 직접 만지지 않기**.
    2. **119·전력 회사에 인명 피해 사실을 알리고 전원 차단 확인 기다리기**: 현장에서 **공식적으로 전기가 끊겼다는 확인**이 떨어질 때까지 접근 금지 유지하기.
    3. **전원이 완전히 끊긴 뒤 안전을 확인하고 의식·호흡 점검 후 119 지시에 따르기**: 차량 안에 갇힌 상태에서 전선이 차 위에 떨어졌다면 **밖에 나가지 말고 차 안에서 119를 기다리기** (화재 등 즉시 탈출 시에만 두 발 모아 뛰어내리기).

### 3. Option A+ 시각 에셋 & 7개국어 번역 요구사항
- `npm run gen:image` (`gemini-nano-banana-3`, `--yes --allow-external`) 10종 생성 + **전수 `read_file` 시각 QA 필수** (텍스트·단위 0자, 시안 번호 배지 1..3/1..4 정확성, **Track B 도시 침수·전선 안전 고증**):
  1. `content/images/pr52-icon.webp` (`1:1`, `256px`, ref: `content/images/pr41-icon.webp`)
  2. `content/images/pr52-step-01-diagram.webp` (`1:1`, `800px`, ref: `content/images/pr01-step-02-diagram.webp`)
  3. `content/images/pr52-step-02-diagram.webp` (`1:1`, `800px`, ref: `content/images/pr01-step-02-diagram.webp`)
  4. `content/images/pr52-step-03-diagram.webp` (`1:1`, `800px`, ref: `content/images/pr01-step-02-diagram.webp`)
  5. `content/images/pr52-step-04-diagram.webp` (`1:1`, `800px`, ref: `content/images/pr01-step-02-diagram.webp`)
  6. `content/images/pr52-outcome-diagram.webp` (`16:9`, `1024px`, ref: `content/images/pr01-outcome-diagram.webp`)
  7. `content/images/id-powerline-hazard-zone-distance.jpg` (`4:3`, `800px`)
  8. `content/images/id-powerline-feet-together-shuffle.jpg` (`4:3`, `800px`)
  9. `content/images/id-powerline-block-warn-call-utility.jpg` (`4:3`, `800px`)
  10. `content/images/id-powerline-no-touch-rescue-safe-aid.jpg` (`4:3`, `800px`)
- 폴백 SVG 5종 (`pr52-step-01~04.svg`, `pr52-outcome.svg`) + 6대 다국어(`en`, `ja`, `es`, `de`, `pt`, `zh-TW`) 현지화 JSON (`FORBIDDEN_TERMS`·한글 누수 0건, `.html` 링크 금지) + `tests/04`, `06`, `09`, `10`, `19` + `README.md` + `PROJECT_SPEC.md` 동기화.
- **차기 큐 갱신 지침**: `PR-52` 완료 시 Track B 1회가 종료되므로, 본 파일을 **`PR-53` (Track B — 도시 재난 생존 공학 2회차)** 주제로 갱신할 것 (예: `강풍·지진으로 깨진 유리창 임시로 막는 법` 또는 `정전 시 스마트폰 배터리 최대한 오래 아끼는 법`).
