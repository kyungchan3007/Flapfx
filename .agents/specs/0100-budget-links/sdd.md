# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 링크 주소 `/prices?country=JPN#budget`
- 계산기가 주소의 나라를 처음 선택값으로 · 예산 칸에 scroll-mt
- 홈 여행지 칸: 물가 자료가 있을 때만 링크
- 통화 상세: 그 통화를 쓰는 나라가 하나일 때만 링크

## 파일 계획
- apps/web/src/features/travel-price/budget-planner.tsx
- apps/web/src/features/home/trip-scenes.tsx
- apps/web/src/features/currencies/currency-detail.tsx
- .agents/specs/0100-budget-links/**

## 위험
- 기록 없음

## 검증 계획
- 로컬 빌드: 나라 선택 · 칸 위치 · 홈 링크 4개 · 엔화 상세 링크 · 페이지 오류
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
