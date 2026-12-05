# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 빌드 때 받은 1년치를 화면에서 기간만큼 자름 (`periods.ts` 순수 함수)
- `period-chart.tsx` 가 단추 · 변화율 문장 · 공용 year-chart 사용

## 파일 계획
- apps/web/src/features/currencies/periods.ts
- apps/web/src/features/currencies/periods.test.ts
- apps/web/src/features/currencies/period-chart.tsx
- apps/web/src/features/currencies/currency-detail.tsx
- apps/web/src/shared/year-chart.tsx
- .agents/specs/0087-chart-periods/**

## 위험
- 기록 없음

## 검증 계획
- periods 단위 테스트
- 로컬 빌드 1280 · 375 화면
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 없는 색 토큰(text-bg)을 화면에서 발견해 text-surface 로 교체
