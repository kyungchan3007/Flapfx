# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 원인: 도시 칩 줄(hp-chips) 네 칩이 한 줄 폭에 아슬아슬 · 좁은 대체 글꼴에서는 한 줄, 글꼴 로딩 뒤 두 줄
  - 겹친 두 장 중 큰 쪽이 hero 높이를 정해 hero 전체가 커짐
- 고침: 칩 줄 줄 수를 글꼴 폭이 아닌 화면 폭으로만 정함(좁은 구간은 늘 2+2 · 넓으면 늘 한 줄)

## 파일 계획
- apps/web/e2e/home-carousel.spec.ts (필요하면)
- apps/web/src/features/home/hero/hero.css (필요하면 hero-ask.tsx 칩 줄 표시만)
- .agents/specs/0402-hero-height/** · .agents/orchestration/TASKS.md

## 위험
- 448px 이상에서 설명 문단이 글자 폭에 따라 한 줄 · 두 줄로 갈리는 기존 차이는 남음
- 넓은 글꼴 일부 폭에서 줄 수 변화 남음

## 검증 계획
- 320~1600 34개 폭에서 develop 과 높이 비교 · 390px 글자 폭 변화별 hero 높이 · 가로 넘침 확인
- 통과는 #478 전체 e2e 에서 확인

## 계획과 달라진 점
- home-carousel.spec.ts 는 바꾸지 않음
