# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 높이: 카드 안을 한 칸 그리드로 두고, 같은 칸에 "가장 큰 상태"(한도 넘음 · 관세율 없음 안내 · 가장 큰 금액 · 남은 금액 줄 · 내역 여섯 줄 · 다음에 볼 것 링크)를 그린 숨긴 층을 겹침
  - 카드 높이 = 그 폭에서 실제 내용과 가장 큰 상태 중 큰 쪽 · 폭 · 넓은 글꼴이 바뀌어도 브라우저가 계산 · 실측 목록이 필요 없음
  - 숨긴 층: `invisible` · `aria-hidden` · `inert` · 굴러가는 숫자 대신 고정 글 · data-testid 없음
  - 가장 큰 상태의 값(금액 · 문장)은 view 파일 상수 하나로 (calc-copy 의 가장 긴 문장 · $9,999,999,999 · 100%)
  - lg 입력 묶음 높이 맞춤(lg:min-h-[36.3rem])은 그대로
  - (구현 중 변경) 숨긴 층에서 합산 문장을 뺌: 넣으면 모든 상태의 카드가 예전보다 커짐(412 폭 732 → 773px) · 문장이 뜨면 예전처럼 그만큼 늘어남(412 ~ 1280 폭은 예전과 같은 높이)
  - (구현 중 확인) 390 폭은 예전보다 24px 큼: "다음에 볼 것" 링크를 이름이 가장 긴 통화(쿠웨이트 디나르 · 두 줄)로 잡음
- 문구 · 색: `calc-result-view.ts` 새로 만들어 rateText · 관세 줄 이름 · 합계 글 · 막대 색 · 남은 금액 점 색 · 큰 숫자 칸 클래스(longBig) 판단을 옮김 · tsx 는 결과만 받아 그림
- 긴 줄: className 은 뜻 묶음별 상수(같은 파일 안)로 나눔 · 주석은 여러 줄로 · calc-form.tsx 의 300자 넘는 두 줄도 함께

## 파일 계획
- builder
  - apps/web/src/features/import-calc/calculator/calc-result.tsx
  - apps/web/src/features/import-calc/calculator/calc-result-view.ts (새)
  - apps/web/src/features/import-calc/calculator/calc-form.tsx (긴 줄만)
  - .changeset/*.md (`"@hav/web": patch` · 화면 그대로 · 코드 정리)
- test
  - apps/web/src/features/import-calc/calculator/calc-result-view.test.ts (새 · view 함수 단위)
  - storybook/web/stories/calc/calc-layout.stories.tsx (높이 고정 확인을 폭 여러 개로 · 숨긴 층이 읽기에서 빠짐)
  - 깨지는 기존 소스 검사(calc-roll · calc-blue · font-* 등)가 있으면 고침
- .agents/specs/0584-calc-result-tidy/**

## 위험
- 숨긴 층의 글이 getByText · textContent 에 잡혀 기존 스토리 · e2e 가 두 번 찾음 → 숨긴 층은 결과 카드 testid 안이지만 textContent 를 확인하는 테스트가 있으면 test 가 범위를 실제 층으로 좁힘
- 실측 min-h 보다 카드가 몇 px 달라짐 → 아래 구간이 움직이지 않는 조건만 기능 테스트 · 정확한 px(MinPhone 732 등)은 디자인 값이라 새 구조 기준으로 고침
- 390 이하 바깥 자르지 않음(작업 0506) · 391 이상 overflow-hidden 그대로 둠

## 검증 계획
- 작업 종류: 크기 · 위치가 바뀌지 않아야 하는 구조 변경 + 로직 이동 → view 함수 단위 테스트 새로 · 높이 고정은 기존 스토리를 폭 여러 개(270 · 320 · 412 · 640 · 900 · 1280)로 넓힘
- 테스트 위치: 단위(소스 옆) · 스토리북 · e2e 새로 쓰지 않음
- test: 테스트 먼저(FAIL) → builder 구현 → CI gate

## 커밋 경고 판단
- 기록 없음

## 허점
- 숨긴 층에 합산 문장을 넣었더니 실제로 나올 수 없는 길이(₫ 다섯 개)라 412 폭이 732 → 797.6px 로 커짐 · 실제로 가능한 문장을 넣어도 모든 상태가 15 ~ 100px 커져서 숨긴 층에서 뺌 (합산 문장 높이 변화는 전과 같음)
- 412 폭 결과 카드 732 → 730px · 390 폭은 가장 긴 통화 이름(쿠웨이트 디나르) 링크가 두 줄이 되는 상태까지 덮어 +24px (전에는 그 상태에서 카드가 늘어 아래가 밀림)
