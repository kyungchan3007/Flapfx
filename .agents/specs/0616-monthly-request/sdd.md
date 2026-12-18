# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 요청: `api.history("USD", 1000)` → 이미 있는 `api.historyBuckets("USD", 1000, "month")`
- 새 순수 함수 `apps/web/src/shared/rate/month-points.ts`
  - `monthPoints(points: { period: string; avg: number }[]): { period: string; value: number }[]` = period 와 avg 만 옮김. 반올림 · 정렬 · 평균 없음
  - 두 화면이 함께 쓰고 기능 폴더끼리 가져올 수 없어 앱 공통에 둠
- /flights `page.tsx`: 받으면 monthPoints, 못 받으면 지금처럼 []
- /calc `page.tsx`: 받으면 monthPoints, 못 받으면 지금처럼 null. CalcPage 의 `usdDays` → `usdMonths: MonthPoint[] | null`
- `import-price.ts`: `importPriceView(fx: MonthPoint[] | null | undefined, price)` 가 받은 월 점을 alignMonthly 에 바로 넣음. `monthlyFx` · `FxDay` 는 지움
- `travel-index.ts`: 쓰지 않게 된 fxMonthlyAverage 다시 내보내기를 지움. `@hav/shared` 의 함수는 그대로 둠 (지우면 major)

## 파일 계획
- builder
  - apps/web/src/shared/rate/month-points.ts (새)
  - apps/web/src/app/flights/page.tsx · apps/web/src/app/calc/page.tsx
  - apps/web/src/features/import-calc/calc-page.tsx
  - apps/web/src/features/import-calc/import-price/import-price.ts · import-price-section.tsx
  - apps/web/src/features/flights/travel-index.ts
- test
  - apps/web/src/shared/rate/month-points.test.ts (새)
  - apps/web/src/features/import-calc/import-price/import-price.test.ts
  - apps/web/src/features/flights/travel-index.test.ts
  - apps/web/src/checks/role-boundary.test.ts
  - storybook/web/stories/_fixtures/fx.ts · storybook/web/stories/calc/**
- .agents/specs/0616-monthly-request/**

## 계획 밖 변경 이유
- apps/web/src/features/import-calc/import-price/import-price-ongoing.test.ts (test): `ImportPriceSection` 의 입력이 일별 줄에서 월 점(`fx`)으로 바뀌어 고정 입력만 같은 값의 월 점으로 옮김 · 기대값은 그대로

## 위험
- 웹 빌드는 운영 API 를 부름. 응답 검사가 실패하면 그래프가 빠짐 → 미리보기에서 두 화면의 그래프를 확인
- 부동소수: 월평균은 API 와 웹이 같은 `fxBuckets` 로 계산해 마지막 자리까지 같아야 함 → data 대조
- 응답 캐시: 하루 단위 응답과 월 단위 응답이 다른 시각에 만들어지면 이번 달 평균만 다를 수 있음 → 대조할 때 두 응답의 마지막 날이 같은지 먼저 봄

## 검증 계획
- 작업 종류: 숫자 · 동작
- 단위
  - month-points: 값을 그대로 옮김(긴 소수 포함) · 빈 배열
  - 같은 하루 기록으로 옛 계산(fxMonthlyAverage)과 새 경로(fxBuckets → monthPoints)가 `toEqual`
  - import-price: 월 점 입력으로 고침 · 없음 · 빈 배열이면 "준비 중"
  - 옮겨 간 fxMonthlyAverage · monthlyFx 검사는 `@hav/shared` 의 currency.test.ts 에 같은 것이 있으면 지움 · 없으면 그쪽으로 옮김
- 새 스토리 · e2e 없음. 고정 자료만 월 점으로
- data 자리: 실제 기록으로 월평균 전체 · 끝 값 · /calc 원/달러 숫자와 전달 대비 · /flights 환율 글을 develop 과 PR 미리보기에서 대조 → PR 댓글
- 로컬은 고친 테스트 · typecheck · lint. 전체는 CI

## 허점
-
