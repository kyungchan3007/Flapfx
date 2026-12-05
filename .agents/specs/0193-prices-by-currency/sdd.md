# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- currency-detail.tsx 링크에 통화 코드 추가
- travel-price 에서 주소 값을 읽어 거르기 · 안내 · 전체 보기
- 필요하면 app/prices 에 Suspense

## 파일 계획
- apps/web/src/features/currencies/** (링크)
- apps/web/src/features/travel-price/** (거르기 · 안내 · 전체 보기)
- apps/web/src/app/prices/** (Suspense 등 필요할 때)
- apps/web/e2e/**
- .agents/specs/0193-prices-by-currency/** · .agents/orchestration/TASKS.md

## 위험
- 정적 빌드라 주소 값은 마운트 뒤 읽음: 첫 그림은 전체 목록일 수 있음

## 검증 계획
- 단위 + e2e (네 경우) · 미리보기

## 계획과 달라진 점
- 기록 없음
