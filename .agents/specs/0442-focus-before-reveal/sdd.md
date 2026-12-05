# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 공용 함수 `revealUnlessFocused`(packages/ui/src/lib/motion/reveal.ts): 초점이 안에 있으면 시작 안 함 · 움직이는 중 focusin 이면 finish
- 공용 훅 `use-fade-up` · `use-slide-in` 과 기능 폴더 모션(도착지 줄 · 항공 날짜 칸)이 함께 씀
- 도착지 접힌 알약은 초점이 오면 상태 'final'

## 파일 계획
- packages/ui/src/hooks/motion/**
- packages/ui/src/hooks/view/**
- packages/ui/src/components/motion/**
- packages/ui/src/lib/motion/**
- apps/web/src/features/home/destinations/use-destinations-pill.ts
- apps/web/src/features/home/destinations/destination-table.tsx
- apps/web/src/features/flights/window/use-window-months.ts
- apps/web/src/features/flights/calendar/airfare-motion.ts
- apps/web/src/shared/rate/use-year-chart.ts
- apps/web/src/features/home/hero/hero.css
- apps/web/src/features/home/dec-sea/**
- .changeset/*.md
- apps/web/e2e/**
- packages/ui/src/**/*.test.ts
- .agents/e2e-map.json
- .agents/specs/0442-focus-before-reveal/**
- .agents/orchestration/TASKS.md

## 위험
- finish 가 마우스 사용자의 모션까지 끊을 가능성
- 0441 과 같은 폴더(home/hero/ask) 겹침

## 검증 계획
- reveal 단위 테스트 · focus-reveal e2e
- 7개 페이지 375 · 1280 Tab 순간 투명도 측정
- 마우스 모션 · 높이 비교 · CI gate

## 계획과 달라진 점
- 홈 첫 장 로드 모션 직후 초점도 투명 · 같은 문제라 포함
  - CSS 규칙 첫 시도는 초점이 나가면 되감김 · `home/hero/ask/use-finish-on-focus.ts` 훅이 CSS 애니메이션 finish 로 바꿈
- use-window-months · use-year-chart 는 측정에서 안 걸려 대상 아님
- 0441 먼저 머지 뒤 develop 위로 맞추며 작업 보드 · e2e 연결표 충돌 해결
