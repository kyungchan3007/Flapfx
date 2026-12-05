# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `budget.ts` 순수 함수: 물가 수준(세계은행 · 한국 = 1) 곱셈 · 현지 통화는 /signal 오늘 값으로 나눔
- 하루 값을 천 원 단위로 먼저 반올림한 뒤 일수 곱셈
- `budget-planner.tsx` 를 물가 페이지에 배치 · 도메인 문서 TRV-04 추가

## 파일 계획
- apps/web/src/features/travel-price/budget.ts
- apps/web/src/features/travel-price/budget.test.ts
- apps/web/src/features/travel-price/budget-planner.tsx
- apps/web/src/features/travel-price/price-page.tsx
- docs/domain/travel-price.md
- .agents/specs/0088-travel-budget/**

## 위험
- 기록 없음

## 검증 계획
- budget 단위 테스트
- 로컬 빌드 1280 · 375 (일본 · 태국 값)
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 하루 · 전체를 따로 반올림해 숫자가 안 맞던 것을 하루 먼저 반올림으로 변경
