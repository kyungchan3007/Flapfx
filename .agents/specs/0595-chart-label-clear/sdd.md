# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 좌우 여백 하나 (`fx-drivers.css` · `fx-drivers-layout.ts`)
  - 여백 = max(눈금 글자 폭, 끝 라벨 폭) · 네 카드 같은 값 · CSS 변수 하나로 양쪽
  - 좁은 폭(≤ 390)은 눈금 · 라벨 글자 크기를 한 단계 줄이고 여백도 같이 줄임 (토큰 안에서)
- 끝 라벨 (선 카드 두 개 · `fx-drivers-layout.ts` · `fx-line-chart.tsx`)
  - x 는 그래프 오른쪽 바깥 여백 · y 는 가리키는 점(범례 달 점)의 높이
  - 라벨끼리 겹치면 세로로 벌림 · 바깥 여백이라 선과 겹칠 일 없음 · 0~100 밖이면 안쪽으로 (선과 무관)
  - 0595 앞 커밋의 그래프 안 비킴 · 여유 방식은 걷어냄
  - 점에서 라벨까지 짧은 이음선은 두지 않음 (같은 색 · 같은 높이로 짝을 읽음 · 0594 이전 모양과 같음)
- 범례 달 표시 화면에서 뺌 (`fx-drivers-view.ts` legend) · aria label 의 달은 그대로
- 막대 값 글자 (`fx-bar-chart.tsx` · layout)
  - 값 범위 위쪽에 글자 높이(픽셀)를 칸 높이로 환산한 만큼 여백 · 값 글자는 그 안
  - 눈금선과 글자 상자 겹침 없음 · 칸 높이는 그대로
- 그래프 칸 · 카드 높이 그대로
- 기준 달 표시(덧붙임 · 시안 .tmp/mock-1216-cpi/mock.mjs): fx-drivers-layout 에서 기준 달 인덱스 < 어느 선의 마지막 인덱스일 때만 그 뒤 선분을 점선 path 로 나눔 · 안내선 · 달 글자는 fx-line-chart 에 aria-hidden 으로

## 파일 계획
- builder
  - apps/web/src/features/currencies/fx-drivers/fx-drivers-layout.ts
  - apps/web/src/features/currencies/fx-drivers/fx-drivers-view.ts
  - apps/web/src/features/currencies/fx-drivers/fx-line-chart.tsx
  - apps/web/src/features/currencies/fx-drivers/fx-bar-chart.tsx
  - apps/web/src/features/currencies/fx-drivers/fx-driver-card.tsx (필요하면)
  - apps/web/src/features/currencies/fx-drivers/fx-drivers.css
  - .changeset/*.md ("@hav/web": minor)
- test
  - fx-drivers-layout.test.ts · fx-drivers-label.test.ts · fx-drivers-view.test.ts (라벨 바깥 · 점 높이 · 막대 값 여백 · 범례 달 없음 · aria 달 있음)
  - storybook currencies 함께 보는 지표 스토리 (270~1600 · 좌우 여백 같음 · 네 카드 시작 · 끝 · 겹침 · 범례 한 줄 · 카드 높이)

## 위험
- 바깥 여백이 넓어져 좁은 폭에서 그래프 칸이 좁아짐 → 글자 크기 한 단계 줄임으로 맞춤 · 스토리로 확인
- 라벨이 점과 떨어져 짝이 헷갈림 → 같은 색 · 같은 높이 유지

## 검증 계획
- 작업 종류: 크기 · 위치 ② (결함 고침이라 겹침 · 여백 검사 추가)
- 로컬: 고친 테스트 · 스토리 · typecheck · lint · 전체는 CI
- 머지 전 미리보기 + 네 카드 캡처(390 · 1440) 사용자 큐 · 확인 뒤 머지

## 계획과 달라진 점
- 12-16 사용자 결정으로 범위 넓힘: 그래프 안 비킴 · 여유 방식(2c58a218 ~ 8f5144af)은 바깥 여백 라벨로 바꿈
- 막대 값 글자: 옆 막대 위로 올리던 방식 대신 마지막 막대 오른쪽 · 막대 끝 높이(사용자 B 결정) · 막대 끝 값이 눈금 값과 가까우면(504억 · 500억 선) 겹침을 피할 수 없어 눈금선은 바탕색 테두리로 가리는 것으로 완료 기준을 고침
- 좁은 폭 막대 값 글자 (12-16 사용자 덧붙임): 마지막 값 막대 오른쪽 빈칸(발표 전 칸)이 글자 폭보다 좁으면 그래프 오른쪽 여백(선 카드 끝 라벨과 같은 자리)까지 씀 · 좌우 여백 같은 값 규칙 유지 · 세로는 자기 막대 끝 높이 · "발표 전" 글자 · 다른 막대와 겹침 없음 · 경상수지 · 외국인 증권투자 같은 방식
- 변경 기록 등급: 지표 카드 네 개 차트 작업 전체 기준으로 "@hav/web": minor (사용자 결정)
- 휴대폰 가로 막대 (12-16 사용자 덧붙임 · 시안 그린 방법 .tmp/mock-1216-cpi/mock3.mjs)
  - 항공 창밖 12달(0496 · window-months.css) · 홈 12달(0493 · month-bars) 과 같은 방식: 두 모양을 함께 그리고 CSS @container/@media 592 조건으로 하나만 보임 · 자바스크립트 판정 없음
  - 줄 자료는 view(fx-drivers-view.ts)에서 만듦 · tsx 는 그리기만 · 가로 막대 컴포넌트 새 파일(fx-bar-rows.tsx)
  - 줄 목록은 aria-hidden (지표 표가 아래에 있어 중복 방지) · 그래프 이름 그대로
  - 파일 계획 추가: fx-bar-rows.tsx(새) · fx-driver-card.tsx · fx-drivers-view.ts · fx-drivers.css · 테스트 · 스토리
