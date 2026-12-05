# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 기존 `@hav/ui/data/flag` (Flag) · `@hav/ui/data/currency-flag` (CurrencyFlag) 재사용
- 나라 국기 코드는 `TRAVEL_COUNTRIES[].flag` · 통화 국기 코드는 `currencyFlag()`

## 파일 계획
- apps/web/src/features/home/**
- apps/web/src/features/currencies/**
- apps/web/src/features/travel-price/**
- packages/ui/src/components/data/flag.tsx
- packages/ui/src/components/data/currency-flag.tsx
- apps/web/e2e/**
- README.md
- .agents/specs/0199-country-flags/**
- .agents/orchestration/TASKS.md

## 위험
- 국기 크기 때문에 좁은 화면에서 줄바꿈 · 겹침

## 검증 계획
- e2e (svg 국기 · 이모지 없음) · 미리보기 390 · 1366

## 계획과 달라진 점
- 기록 없음
