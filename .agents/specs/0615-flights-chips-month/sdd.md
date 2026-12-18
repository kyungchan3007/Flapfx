# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
### A. 도시 칩 순서
- 공통 순수 함수 apps/web/src/shared/chips/push-front.ts: `pushFront(list: string[], code: string): string[]` = code 를 맨 앞에 · 이미 있으면 빼서 앞으로
  - 통화 pushRecent 는 코드 검사와 30개 자르기를 그대로 두고 안에서 이 함수를 씀
- airfare-chips.ts
  - `chipLayout(airports, fit, picked: string[])`: 줄 순서 = picked(받은 도시만) + picked 에 없는 처음 도시(받은 순서). 앞 fit 개가 줄
    - other = 줄에 없는 처음 도시 · sea = 줄에 없는 동남아 추가 도시. 둘 다 받은 순서. 지금과 달리 줄에 올라온 동남아 도시는 묶음에서 빠짐(더보기 개수와 맞음)
  - `sizedLayout(airports, sizes, picked, selected)`: 줄 순서의 칩 폭으로 fitCount 를 다시 셈(extra = 줄 순서에 없는 도시 수) · 적어도 1칸
    - 고른 도시가 그 줄에 없으면 [selected, ...picked] 로 다시 나눔 (처음부터 줄 밖의 도시가 골라진 경우)
  - 예(한 줄 3칸): [] → NRT KIX FUK · [HKG] → HKG NRT KIX · [KIX, HKG] → KIX HKG NRT · [CNX] → CNX NRT KIX, sea 에 CNX 없음
- use-city-chips.ts: 고른 순서 picked 상태(처음 []) · 줄 · 판 · 시트 어디서 골라도 pushFront 로 더함. 저장하지 않음
- 움직임: 통화의 use-chip-flip.ts 를 shared/chips/ 로 옮겨 그대로 씀(내용 안 바꿈). 줄이 바뀌고 picked 가 있을 때만 · 움직임 줄이기면 없음
  - 첫 그림에서 폭을 잰 뒤 칩이 줄어드는 것은 움직이지 않음. 밀려난 칩은 바로 사라짐(통화의 data-leaving 은 쓰지 않음)
- 초점: 칩의 key 는 공항 코드 그대로. 고른 칩은 DOM 에서 옮겨지지 않아 초점이 남는지 스토리로 확인

### B. 이번 달
- 한국 시간 달: 홈 year-bars-view.ts 의 koreaMonth 를 shared/airfare/airfare.ts 로 옮기고, year-bars-view 는 다시 내보냄(홈 테스트 그대로)
- flights-page-view.ts 의 flightsPageView 가 nowMonth 를 함께 돌려줌(마지막 인자 now = new Date()). flights-page.tsx 가 `<WindowMonths points nowMonth />` 로 넘김
  - WindowMonths 는 브라우저에서도 그려지므로 그 안에서 지금 시각을 읽지 않음
- window-months-view.ts: `windowMonths(points, nowMonth: number | null = null)` · 달마다 `now: boolean` · `rowTag: string | null` 을 더함. 기존 tone · tag · cmp 는 그대로
  - rowTag: 이번 달 + low "이번 달 · 최저" · 이번 달 + high "이번 달 · 최고" · 이번 달만 "이번 달" · 그 밖은 tag
- window-months.tsx: 단추에 data-now · "N월" 다음에 .wm-now("이번 달" · 이번 달만) · .wm-tag 는 rowTag
- window-months.css
  - 넓은 화면: 이번 달이고 tone 이 mid 면 막대 pin-cheap. .wm-now 는 막대 위에 겹쳐 놓음(absolute · 가운데 · 한 줄 · 12px · 단추 위쪽 -4px). 단추 · 그래프 높이는 그대로 · 이웃 칸을 밀지 않음
  - 고른 표시(테두리 · 밑줄)는 그대로
  - 휴대폰: .wm-now 는 숨기고 꼬리표만. 이번 달만이면 꼬리표 바탕 pin-cheap · low · high 는 지금 색
  - 휴대폰에서 고른 달은 지금의 줄 바탕으로 구분 (막대 색은 둘 다 파랑일 수 있음)
- 고른 달 정보 칸의 높이 (구현 중 추가 · window-months.tsx · css)
  - 전부터 있던 움직임: 꼬리표 없는 달은 칸이 사라져 줄이 줄고, 비교 글은 좁은 폭에서 두 줄이 됨 → 막대와 "다시 보기"가 위아래로 움직임
  - 요청의 "달을 골라도 아래 요소 위치가 움직이지 않음"에 맞춰 자리를 미리 잡음. 기준을 좁히지 않음
  - 열두 달 모두에서 같아야 함: 달 글자판 칸 수(1월 · 10월), 계절 글 길이로 줄이 바뀌는 것도 포함
  - 꼬리표가 원래 한 줄에 들어가는 넓은 화면은 모양 그대로 · 빈 자리는 필요한 폭에서만

## 파일 계획
- apps/web/src/shared/chips/push-front.ts(새) · push-front.test.ts(새) · use-chip-flip.ts(옮김)
- apps/web/src/features/currencies/chips/recent-chips.ts · use-chip-row.ts · use-chip-flip.ts(옮겨서 지움)
- apps/web/src/features/flights/calendar/airfare-chips.ts · airfare-chips.test.ts · use-city-chips.ts · city-chips.tsx
- apps/web/src/features/flights/window/window-months-view.ts · window-months-view.test.ts · window-months.tsx · window-months.css
- apps/web/src/features/flights/flights-page-view.ts · flights-page.tsx
- apps/web/src/shared/airfare/airfare.ts · apps/web/src/features/home/timing/year-bars-view.ts
- apps/web/src/checks/role-boundary.test.ts · flights-window.test.ts
- apps/web/e2e/flights-chips.spec.ts · flights-window.spec.ts
- storybook/web/stories/flights/**
- .changeset/0615-flights-chips-month.md (`"@hav/web": patch` · 사용자 답에 따라 바뀔 수 있음)
- .agents/specs/0615-flights-chips-month/**

## 계획 밖 변경 이유
-

## 위험
- 폭 761~1100 에서는 달 한 칸이 15px 안팎이라 "이번 달" 글이 이웃 칸 위로 걸침 → 막대보다 위에 놓아 이웃 막대 · 달 글자와 겹치지 않게 함
- 휴대폰 270 폭은 꼬리표와 값이 자리를 거의 다 씀 → 새 꼬리표 글은 "가장 저렴한 달"보다 넓지 않아야 함
- 칩 줄은 넘친 부분을 자르므로 움직이는 동안 칩 끝이 잠깐 잘려 보일 수 있음
- e2e 달 고르기는 단추 이름을 그대로 비교함 → 이번 달이 걸리면 새 이름으로

## 검증 계획
- 작업 종류: 숫자 · 동작 (제목 문구는 새 테스트 없음 · 옛 문구를 기대하는 checks 만 고침)
- 단위
  - push-front: 새 값 · 이미 있는 값 · 맨 앞 값 · 원래 목록을 바꾸지 않음. 통화 recent-chips.test.ts 는 고치지 않고 통과해야 함
  - airfare-chips: 접근 A 의 예 모두 · 폭이 넓은 칩이 앞에 와서 줄이 줄어드는 경우 · 줄 밖 도시가 처음 골라진 경우 · 밀려난 동남아 도시는 sea 로. "마지막 칸 대신"을 기대하던 것은 새 규칙으로
  - windowMonths: 이번 달 표시 · 값이 없는 달 · low · high 와 겹칠 때 rowTag
  - role-boundary 허용 목록에 chips/push-front.ts · chips/use-chip-flip.ts
- 스토리 (WindowMonths 는 nowMonth 를 직접 넘겨 날짜에 기대지 않음)
  - 칩: 홍콩 → 오사카 순서로 골라 맨 앞과 전에 고른 칩이 남음 · 줄의 칩을 누른 뒤 초점 · 더보기 개수 · 줄 높이와 탑승권 위치 그대로
  - 이번 달: 1280 · 800 · 270 에서 "이번 달" 글이 보이고 다른 글과 겹치지 않음 · 최저와 겹칠 때 한 줄 · 달을 골라도 높이 그대로 · 단추 이름
- e2e: flights-chips 는 고른 도시가 첫 칸인지로 고침 · flights-window 는 이름 기대값만. 새 spec 없음
- 로컬은 새로 쓰거나 고친 단위 · 스토리 · 위 두 spec 만. 전체는 CI. 따로 만든 Playwright 스크립트 금지

## 허점
-
