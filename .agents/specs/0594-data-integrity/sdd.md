# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- A2 `apps/web/src/features/currencies/fx-drivers/fx-drivers-view.ts`
  - 물가상승률 `latest` 를 금리 차이처럼: 둘 다 있는 마지막 달 인덱스(`findLastIndex`) · 한쪽 lost 면 받은 쪽 최근 값
  - 큰 값(value)도 같은 달의 한국 값
- A3 `apps/api/src/features/indicators/collect.ts` 거시 지표(ecos-macro) 수집 시작 `monthsBefore(kst, 35)` · 다른 수집 범위는 그대로
- A4 `apps/web/src/features/currencies/page-data/load.ts`
  - USD 일 때만 지표 표용 기록을 따로 받음 (`api.history("USD", 표 기간을 덮는 일 수)`) · 1년 그래프 · 통계 · FAQ 의 `history` 는 365 그대로
  - 지표 표(fxDriversView)에 넘기는 기록만 바꿈
- A5 이번 달 판정은 한국 날짜 기준 (`kstDate`) · 순수 함수 한 곳(이미 있는 날짜 공통 자리)
  - /flights 띠 `flights-view.ts` · `flights-page.tsx` · /calc 카드 · 전달 대비 `import-price.ts` · `import-price-section.tsx`
- A6 `apps/web/src/features/prices/country/next-card-view.ts`: 통화가 사이트 목록에 없으면(`fxGiven` 등 기존 판정) "환율 미제공 통화" · 링크 "통화 둘러보기" /currencies

## 파일 계획
- builder
  - apps/web/src/features/currencies/fx-drivers/fx-drivers-view.ts
  - apps/web/src/features/currencies/page-data/load.ts
  - apps/api/src/features/indicators/collect.ts
  - apps/web/src/features/flights/flights-view.ts · apps/web/src/features/flights/flights-page.tsx
  - apps/web/src/features/import-calc/import-price/import-price.ts · import-price-section.tsx
  - apps/web/src/features/prices/country/next-card-view.ts (+ country-model 판정이 필요하면)
  - .changeset/*.md (frontmatter 비움 · lead 가 등급 확인 뒤)
- test
  - fx-drivers-view 단위 (미국 한 달 빠진 실제 모양 · 같은 달 · 한쪽 lost)
  - load 또는 지표 표 단위 (USD 표 기록 365 초과 · 1년 통계 그대로)
  - collect 단위 (거시 지표 시작 달 36개월 전)
  - flights-view · import-price 단위 (이번 달 진행 중 · 지난 달 표시 없음)
  - next-card-view 단위 (미제공 통화 · 받지 못한 통화 구분)

## 위험
- A4 USD 페이지 API 호출 하나 늘어남 (빌드 때 · 응답 캐시)
- A3 수집 행 늘어남 (12개월 × 거시 지표 수 · 쓰기 한 번)
- A5 이번 달 판정이 빌드 시각 기준 · 매일 빌드라 하루 안 어긋남
- 숫자가 바뀌는 A1 · A3 채우기는 #836 비교와 섞지 않음

## 검증 계획
- 작업 종류: 숫자 · 동작 ③ + 문구 ① · 단위 테스트
- 로컬: 새로 쓰거나 고친 테스트 · typecheck · lint · 전체는 CI
- data 자리 머지 전 대조 (미리보기 · 표 · 카드)

## 계획과 달라진 점

- currency-detail.tsx: 지표 표에 긴 기록(driverHistory)을 넘기려면 DetailData 에 필드가 필요
- packages/shared/src/utils/date.ts: 진행 중인 달 판정 isOngoingMonth (flights · calc 가 함께 씀)
- docs/domain/fx-drivers.md: 수집 범위 설명을 36개월로 맞춤
