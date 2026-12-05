# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 1년 그래프 · chart 를 currencies 에서 shared 로 옮겨 홈 · 통화 상세가 같이 사용
- 지구본 focus 계산(geo.ts) 추가 · 스크롤 칸마다 aria-current
- 여행지 칸에 작업 0068 물가 자료 사용

## 파일 계획
- apps/web/src/features/home/**
- apps/web/src/app/page.tsx
- apps/web/src/shared/year-chart.tsx
- apps/web/src/shared/chart.ts
- apps/web/src/features/currencies/year-chart.tsx
- apps/web/src/features/currencies/chart.ts
- apps/web/src/features/currencies/currency-detail.tsx
- apps/web/src/features/currencies/currencies.test.ts
- packages/ui/src/three/globe.tsx
- packages/ui/src/three/geo.ts
- packages/ui/src/three/geo.test.ts
- docs/design.md
- .agents/specs/0070-home-story/**

## 위험
- 기록 없음

## 검증 계획
- geo 단위 테스트
- 헤드리스 캡처 · aria-current 로 도시 전환 확인
- `bash .agents/checks.sh` · 배포 뒤 홈

## 계획과 달라진 점
- 기록 없음
