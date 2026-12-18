# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
### A. 금액 글자판 (airfare-motion.ts 의 makeRoll)
- 원인: 처음 잰 칸 높이(px)로 translateY 를 고정 · 칸 높이는 640 이상 36px · 미만 30px
- `@hav/ui/lib/motion/rolling-number` 의 rollRows() 로 띠를 만들고 rollShift(pos) 로 자리를 정함. 칸 높이는 재지 않음
  - rollShift 는 띠가 숫자 50개(다섯 벌)일 때 맞는 비율이라 지금의 30개 띠에 그대로 쓰면 틀림 → 띠도 50개로 맞춤
  - 쓰는 자리는 지금처럼 0 ~ 19.18 이라 보이는 숫자와 굴러가는 칸 수는 그대로
- 멈춘 위치와 움직임의 세 지점(from · to + 0.18 · to) 모두 rollShift

### B. 칩 자리 이동 (shared/chips/use-chip-flip.ts)
- 옛 자리 재기: 지금은 줄이 바뀐 뒤에만 잼 → 문서의 click(잡기 단계)에서 바뀌기 직전 자리를 다시 잼. 폭 · 글꼴 · 위쪽 내용이 바뀐 뒤에 눌러도 지금 자리에서 출발. 키보드로 눌러도 click 이 옴
- 폭이 바뀜: window resize 에서 innerWidth 가 달라졌을 때만 기억한 자리를 "옛 폭"으로 표시하고, 다음 click 에서 다시 잴 때까지 자리 이동 · 새 칩 커지기를 하지 않음
  - 휴대폰 주소창처럼 높이만 바뀐 resize 는 무시
  - 폭 하나가 바뀌어도 줄은 두 번 바뀔 수 있어(휴대폰 조건 · 칩 수) 한 번만 건너뛰면 안 됨
  - 나가는 통화 칩(data-leaving)은 옛 폭이면 옛 자리 대신 지금 자리에서 흐려짐
- click 때 다시 재기는 cause 를 준 곳(도시 칩)은 늘, 안 준 곳(통화 칩)은 창 폭이 바뀐 뒤 첫 click 에서만 함
  - 통화 칩은 누른 뒤 올라가기와 120ms 모으기가 끝나고 줄이 바뀜. 움직이는 중에 다시 누르면 click 때 잰 자리가 이미 지나간 자리가 되어 칩이 뒤로 튐
  - 폭이 바뀌지 않았으면 통화 칩은 재는 때 · 앞 움직임 걷기 모두 고치기 전과 같음
- 선택 인자 cause(글): 주면 그 값이 앞 그림과 달라졌을 때만 움직임. 안 주면 지금과 같음
  - use-city-chips.ts 가 picked.join(",") 을 넘김 → 글꼴이나 칩 묶음 폭만 바뀐 경우도 움직이지 않음
  - use-chip-row.ts(통화)는 바꾸지 않음
- 정리: 리스너는 언마운트 때 뗌

## 파일 계획
- apps/web/src/features/flights/calendar/airfare-motion.ts
- apps/web/src/shared/chips/use-chip-flip.ts
- apps/web/src/features/flights/calendar/use-city-chips.ts
- storybook/web/stories/flights/flights.stories.tsx
- storybook/web/stories/currencies/chips-motion.stories.tsx (통화 칩 확인을 더할 때만 · 기존 스토리는 안 고침)
- .changeset/0618-flights-resize.md (`"@hav/web": patch`)
- .agents/specs/0618-flights-resize/**

## 계획 밖 변경 이유
-

## 위험
- 시트에서 고르면 click 뒤 시트가 닫힌 다음 줄이 바뀜 → 그 사이 줄 자리는 그대로여서 click 때 잰 자리를 써도 됨
- 통화 칩은 고른 뒤 줄이 두 번 그려질 수 있음 → 옛 폭이 아니면 지금 흐름 그대로 둠
- 움직이는 중에 다시 누르면 보이는 자리에서 이어짐

## 검증 계획
- 작업 종류: 동작 (버그)
- 스토리 (flights.stories.tsx)
  - 금액: 멈춘 뒤 칸 높이를 36 ↔ 30 으로 바꿔 모든 자리에서 보이는 숫자가 낭독 값과 같고 칸에 맞음 · 굴러가는 도중에 바꿔도 같음
  - 칩: 고른 뒤 묶음 폭을 줄여 줄이 바뀔 때 칩에 움직임 0 · 줄은 그대로이고 자리만 바뀐 뒤 눌러도 첫 지점이 누르기 직전 자리 · 고를 때 움직임은 있음
  - window resize 로 폭이 바뀐 경우(통화 칩 포함)는 스토리에서 할 수 있으면 더하고, 못 하면 로컬에서 실제로 폭을 바꿔 확인한 결과를 적음
- 고치기 전 코드에서 새 스토리가 실패하는지 확인
- 기존 스토리: flights 전체 · currencies 칩. 새 e2e 없음. 로컬은 이것만 · 전체는 CI

## 허점
-
