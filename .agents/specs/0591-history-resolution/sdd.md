# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 묶는 계산은 `@hav/shared` 순수 함수 하나 (`packages/shared/src/domain/currency.ts`)
  - `fxBuckets(rows, res: "week" | "month")` → `{ period, avg, high, low, days }[]` (오래된 구간부터)
  - 값 = `baseRate / unit` · 구간 합은 날짜 순으로 더해 `days` 로 나눔 → 지금 `fxMonthlyAverage` 와 같은 순서 · 같은 식 (부동소수 결과도 같게)
  - `fxMonthlyAverage` 는 `fxBuckets(rows, "month")` 의 `{ period, value: avg }` 로 다시 씀 (같은 계산 한 곳)
  - 중간 반올림 없음 · 평균의 평균 없음 · 빈 구간은 만들지 않음 · 최고 · 최저는 하루 값 그대로
  - 주 구간 이름은 그 주 월요일 `YYYY-MM-DD` · 월은 `YYYY-MM`
  - 대표값을 구간 마지막 값으로 써야 하는 곳: 없음 (/flights · /calc 모두 월평균을 그림 · 끝 값이 필요한 화면은 원본 마지막 날 칸을 씀)
- 계약 `packages/shared/src/contracts/fx.ts`
  - `FxHistoryQuery` 에 `res: z.enum(["day", "week", "month"]).default("day")`
  - 새 `FxHistoryBuckets`: `{ currency, since, res: "week" | "month", last: { date, value } | null, points: { period, avg, high, low, days }[] }`
  - `FxHistory`(하루 단위) 모양은 그대로 · 경로 응답은 `FxHistory | FxHistoryBuckets`
- API `apps/api/src/features/fx/routes.ts` history 경로
  - `res=day` 면 지금 코드 그대로
  - 아니면 같은 `rateHistory` 결과를 `fxBuckets` 로 묶어 돌려줌 · `last` 는 원본 마지막 줄
  - 계산은 라우트 밖 순수 함수 (role-boundary: 라우트에 쿼리 · 계산 금지면 `features/fx/history.ts` 에 둠)
  - 응답 캐시 키는 요청 주소 전체라 `res` 가 들어가 단위별로 나뉨 (`db/cache.ts` 변경 없음)
- 클라이언트 `packages/shared/src/client/api.ts`: `historyBuckets(currency, days, res, o?)` 새 메서드 (`history` 그대로)
- 웹
  - /flights `app/flights/page.tsx`: `api.historyBuckets("USD", 1000, "month")` → `points.map(p => ({ period: p.period, value: p.avg }))` 를 `fxMonthly` 로
  - /calc `app/calc/page.tsx` · `features/import-calc/import-price/import-price.ts`: 월 점을 받아 `alignMonthly` 에 바로 넣음 (`monthlyFx` 다시 평균 내지 않음) · `usdDays` 대신 `usdMonths`
- 문서 `docs/domain/fx.md` 새 불변식: 묶는 규칙 (단순 평균 · 중간 반올림 없음 · 빈 구간 제외 · 최고 · 최저 · 마지막 날 별도 칸)

## 대안 · 트레이드오프
- D1 쿼리로 묶기(`group by`): SQL 의 합 순서 · 부동소수 결과가 웹 계산과 달라질 수 있음 · 단위 테스트 어려움 → 순수 함수 (작업서 결정)
- 하루 응답에 `res` 를 섞어 같은 `FxHistory` 모양 유지: 대표값 · 최고 · 최저를 담을 칸이 없음 → 별도 모양
- 지표 계약에도 `res`: 지표는 이미 월 단위라 이득 없음 · 이번엔 뺌 (prd 가정)

## 파일 계획
- builder
  - packages/shared/src/domain/currency.ts
  - packages/shared/src/contracts/fx.ts
  - packages/shared/src/client/api.ts
  - apps/api/src/features/fx/routes.ts
  - apps/api/src/features/fx/history.ts (새 · 필요할 때)
  - apps/web/src/app/flights/page.tsx
  - apps/web/src/app/calc/page.tsx
  - apps/web/src/features/import-calc/calc-page.tsx
  - apps/web/src/features/import-calc/import-price/import-price.ts
  - apps/web/src/features/import-calc/import-price/import-price-section.tsx
  - docs/domain/fx.md
  - .changeset/*.md (`@hav/shared` · `@hav/api` 등급은 사용자 확인 뒤 채움)
- test
  - packages/shared/src/domain/currency.test.ts (fxBuckets: 평균 · 최고 · 최저 · 빈 구간 · 주 월요일 · fxMonthlyAverage 와 같은 값 · 2025-10 부분 달 · 오늘 포함 이번 달)
  - apps/api/src/features/fx 경로 단위 (res 없음 = 바뀌기 전 응답 · week · month · 캐시 키 분리 · 잘못된 res 400)
  - apps/web/src/features/import-calc/import-price/import-price.test.ts · apps/web/src/features/flights/travel-index.test.ts (월 점 입력)
  - apps/api/src/openapi.test.ts (문서에 res · 새 응답 모양)
  - 웹 페이지 고정 테스트(`checks/flights-page.test.ts` 등)가 옛 호출을 고정하면 함께 고침

## 위험
- 부동소수: 합 순서가 바뀌면 마지막 자리가 달라질 수 있음 → 같은 함수 한 곳 · 같은 원본으로 비교하는 단위 테스트
- 캐시: 배포 뒤 옛 캐시는 CF 버전 id 로 갈림 · 단위별 키 분리 테스트
- 웹 빌드(develop 미리보기 포함)는 운영 API 를 부름 → 운영 API 가 `res` 를 모르면 /flights · /calc 그래프가 "준비 중" (data 자리 PR 미리보기 대조로 확인) → 웹 전환은 이 PR 에서 뺌
- 나중에 칩마다 API 를 부르게 되면 앞선 요청 취소(AbortController)가 필요 · 지금은 정적 빌드라 범위 밖
- 머지 조건: CI gate + dev-data@hav 의 PR 댓글 "모두 같음"

## 검증 계획
- 작업 종류: 숫자 · 동작 (③) · 요구마다 단위
- 테스트 위치: 단위 (shared · api · web 순수 함수) · 화면 모양은 그대로라 스토리북 · e2e 새로 쓰지 않음
- 로컬: 새로 쓰거나 고친 테스트 · typecheck · lint · 전체는 CI gate
- data 자리: 실제 D1 기록으로 바뀌기 전 · 뒤 월평균 · 끝 값 · KPI 비교 → PR 댓글
- 변경 기록: `@hav/shared` · `@hav/api` (사용자 확인) · 운영 화면 그대로라 `@hav/web` 없음

## 계획과 달라진 점
- 웹 전환(/flights · /calc 월 단위 요청)을 이 PR 에서 뺌
  - 이유: 미리보기 · 운영 웹 빌드가 운영 API 를 불러, API 배포 전에는 새 응답 검사가 실패해 그래프가 사라짐 (data 자리 대조)
  - 대체 계산(묶음 실패면 하루 값으로 계산)은 고르지 않음: 같은 계산 경로가 둘 · API 배포 뒤 죽은 코드
  - 웹 전환은 운영 API 반영 확인 뒤 별도 작업 (#836)
- apps/web 파일 계획 줄은 되돌림 (develop 그대로)

## 계획 밖 변경 이유
- packages/shared/src/contracts/schemas.test.ts · packages/shared/src/client/api.test.ts · apps/api/src/features/fx/history-route.test.ts: 테스트만 (계약 기본값 · 새 클라이언트 메서드 · 경로 단위)
