# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
### A. 안내 문구
- year-bars.tsx 의 year-note 한 줄을 범례 ul 바로 아래, FareRankPlate 위로 옮김. 속성 · class 그대로

### B. 숫자 시작 값
- count-up.ts 의 countUpStart 규칙을 바꿈 · 주석의 85% 도 고침
  - 보이는 값 = 최종 값을 소수 자리에 맞춰 반올림한 값
  - 차이 = 보이는 값 크기의 1% 와 마지막 자리 3칸(3 × 10^-소수 자리) 중 큰 쪽
  - 시작 값 = 보이는 값에서 0 쪽으로 차이만큼 간 값 · 소수 자리에 맞춰 반올림 · 0 을 넘어가지 않음
  - 예: 1000 → 990 · 835.72(2자리) → 827.36 · 1338.8(1자리) → 1325.4 · 48 → 45 · 2 → 0
  - 최종 값이 0 이거나 숫자가 아니면 지금처럼 0 에서 시작(움직임 없음)
  - 음수는 지금처럼 0 에 가까운 쪽에서 시작해 최종 값으로 내려감: -100 → -97 · -2 → 0. -0 이 나오지 않게
- countTo(from 이 있을 때) · COUNT_UP_MS · easeOut 은 그대로
- dest-motion.ts 는 동그라미 위치라 0.85 유지. "카운트업과 같은 값" 주석만 고침
- 85% 를 금액에 따로 적은 곳은 없음 (전체 검색함)
- 함께 바뀌는 곳: 통화 상세(큰 환율 · 1년 최저 · 최고 · 평균) · 여행 물가 · 예산 · 항공료 · 직구 계산의 값 · 홈 실제 항공료 · /design 예시. 어드민은 쓰는 곳 없음

### D. 눌림 유틸
- 자리: packages/ui/src/tokens.css 의 tap-44 옆. packages/ui 부품과 운영 화면이 함께 쓰므로 apps/web/src/shared 에 둘 수 없음
- 한 곳에 두 모양
  - press: 누르는 동안 scale 0.97 · 100ms. 작은 칩 · 둥근 단추용
  - press-fade: 누르는 동안 opacity 0.6 · 100ms. 글자 링크 · 넓은 카드 · 줄 · 이미 움직이는 요소용
- transform 이 아니라 scale 속성을 씀. 위치 잡기 transform 과 부딪히지 않음
- 누르는 동안만 걸리는 조건: :active 이면서 :disabled · aria-disabled="true" · aria-current(false 제외) · aria-pressed="true" · aria-selected="true" 가 아님
- 고른 상태가 속성이 아니라 class 로만 갈리는 곳(converter 금액 칩 · chip-more-box 칩)은 고르지 않은 쪽 문자열에만 넣음
- 움직임 줄이기: 유틸 안 @media 에서 scale 을 없애고 opacity 로 바꿈 (토큰 층이라 규칙에 맞음)
- transition: 유틸이 color · background-color · border-color(지금 시간 그대로)와 scale · opacity(100ms)를 함께 정함. 붙이는 곳의 transition-colors 는 뺌 (둘이 같이 있으면 순서에 따라 한쪽이 사라짐)
- 기능 CSS 는 층이 없어 유틸보다 이김. 아래는 tsx 에 이름만 붙이면 듣지 않음
  - .af-chips button · .af-chip-m · .af-nav button: all:unset 이 유틸을 지움 → 그 CSS 안에서 unset 뒤에 유틸을 적용
  - .btt: opacity 를 data-visible 이 씀 → press(크기)만 · transition 에 scale 을 더함
  - .wm-btn 등 transition 을 직접 적은 곳: scale 또는 opacity 를 그 줄에 더함

### D. 누르는 영역
- facts-card.tsx 의 fact-link 에 tap-44 · press-fade. 위는 고시 기준 글, 아래는 카드 안쪽 여백이라 덮는 링크 없음. 덧칸이 카드 아래 선을 넘지 않는지 test 가 확인

## 부품 목록
- press
  - 칩: currency-chips(CHIP) · chip-more-box 칩 · converter 금액 칩 · period-chart · flights-graph · trip-switcher · route-tabs · price-route 노선 단추(233) · price-route-list 138 · budget-inputs(bud-chip) · city-chips · airfare-calendar 112 · hero-ask 100
  - 둥근 단추: chip-more-box 27 · 49 · 53 · chip-more-sheet 27 · currency-more 66 · city-sheet 22 · country-side(NAV) · calc-form 68 · 82 · price-route 243 · pick-trip 51 · back-to-top · airfare-calendar 100 · 101 · hero-carousel(hc-arrow · hc-tab) · nav-bar 메뉴 단추(38)
  - 알약 단추: pick-trip 27 · 98 · window-months 109 · 135 · price-bands 99 · sea-ctas · error.tsx · global-error.tsx · hero-ask 65 · ui data-empty
  - 도시 더보기 단추: city-chips 의 .af-more 단추(폭 재는 span 은 뺌)
- press-fade
  - 카드 · 줄: about-page 81 · compare-list · destination-table 83 · currency-table 46 · currency-more(BUTTON · 89) · chip-more-sheet 38 · calc-form 라디오 label(97) · price-route-list 114 · airfare-calendar 날짜(127) · rate-ticker(rt-item) · hero-passes 63 · ui faq-list summary · outline-link(휴대폰에서 전체 폭)
  - 고르는 목록 줄(role="option"): hero-ask 75 · currency-search 62 · trip-switcher 59 · pick-trip 77
  - 글자 링크: ui more-link(MORE_LINK) · text-link · faq-list 30 · nav-bar 27 · 59 · tabs · year-bars · fare-rank · price-bands 41 · 50 · 109 · country-header · next-cards · price-route 103 · country-side 78 · chip-more-sheet 56 · calc-form 51 · calc-result 148 · error-links · updates-link · error · not-found · home-footer 링크
- 대상 아님: skip-link(키보드 전용) · 입력을 감싼 label(budget-inputs 19 · converter 31 · calc-form 142 · ui field) · tooltip · ui Button
- 목록의 부품이 이미 transform 으로 움직이면 press-fade 로 바꾸고 아래 "계획 밖 변경 이유"에 한 줄

## 파일 계획
- packages/ui/src/tokens.css
- packages/ui/src/lib/motion/count-up.ts · count-up.test.ts
- packages/ui/src/components/{action,text,data,feedback,form,layout}/** (부품 목록에 있는 것만 · button.tsx 제외)
- apps/web/src/features/{about,back-to-top,budget,currencies,flights,home,import-calc,prices}/** (부품 목록에 있는 tsx · 그 부품의 view · css)
- apps/web/src/features/home/timing/year-bars.tsx · apps/web/src/features/home/destinations/dest-motion.ts
- apps/web/src/shared/{errors,facts,footer,ticker,trip}/** (부품 목록에 있는 것만 · 환율 띠 색은 그대로)
- apps/web/src/app/error.tsx · global-error.tsx · not-found.tsx
- storybook/web/stories/home/sections.stories.tsx · storybook/web/stories/facts/facts-card.stories.tsx
- docs/architecture.md (CSS 세 층 아래 유틸 이름 한 줄)
- .changeset/0613-press-note-count.md
- .agents/specs/0613-press-note-count/**

## 계획 밖 변경 이유
- 도착지 줄 링크는 press-fade 에 transition-none! 을 함께 붙여 전환을 끔 — 전환이 있으면 펼침의 프레임별 인라인 opacity 가 늦어지고, 펼침이 끝나는 순간 0 → 1 에도 걸림. 눌림은 전환 없이 바로 흐려짐. 안쪽 dest-row 는 첫 그림 opacity 0 규칙([data-boot])이 있어 옮기지 않음
- price-route 노선 단추에 aria-current 를 더함 — 고른 상태가 부모 span 의 data-active 에만 있어 고른 노선도 줄어들었음 (낭독기에도 지금 노선으로 읽힘)
- 눌림 조건의 aria-selected 제외에서 role="option" 은 뺌 — 도시 · 통화 제안 줄의 aria-selected 는 "고름"이 아니라 마우스 · 키보드 강조라, 그대로 두면 마우스를 올린 줄이 눌려도 반응이 없음
- 고른 상태가 class 로만 갈리는 곳(converter · chip-more-box 칩 · calc-form 라디오 label)은 고른 쪽에 transition-colors 를 남김 (지금 색 전환 시간 그대로)

## 위험
- class 문자열을 정확히 비교하는 기존 단위 테스트가 깨질 수 있음 → test 가 기대값을 고침
- 눌림으로 높이가 바뀌면 안 됨 → scale · opacity 만 쓰고 padding · border 는 건드리지 않음
- iOS Safari 는 touchstart 를 듣는 곳이 있어야 :active 가 걸림. React 가 문서에 붙이므로 붙은 뒤에는 동작 · 그 전에는 반응만 없음

## 검증 계획
- 작업 종류: A 위치 → 새 테스트 없음 / B 숫자 → 단위 / D 영역 44px(사용자 조건) → 스토리 · 눌림 모양은 보이는 값이라 새 테스트 없음
- 테스트 위치
  - 단위 count-up.test.ts: 접근 B 의 예를 모두 확인(1% 쪽 · 3칸 쪽 · 두 쪽이 같은 300 → 297 · 0 · 음수 · 0 을 넘지 않음) · 주석도
  - new-home.test.ts 의 동그라미 85% 는 그대로 통과해야 함
  - 스토리 sections.stories.tsx FarePlate(166줄): 순서를 범례 → 안내 문구 → 항공료 카드로 고침
  - 스토리 facts-card.stories.tsx: 휴대폰 폭에서 링크 가운데 위아래 21px 이 그 링크로 눌림 · 덧칸이 카드 밖으로 안 나감
- 로컬은 고친 단위와 스토리만. 전체는 CI. 따로 만든 Playwright 스크립트 금지
- 커밋 경고 판단: 같은 className 반복 경고는 이번에 새로 만든 묶음이 아니라 그대로 둠 (누르는 반응은 press · press-fade 유틸로 한 곳에 모음)

## 허점
-
