# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 입력창 · 칩의 outline:none 제거, 공통 고리(2px 파랑) 사용
- .hp-h1 자간 -0.03em · .hp-src 12px(0.75rem) 이상
- calc-design 실패는 test 가 원인을 가려 테스트 문제면 테스트만 고침

## 파일 계획
- apps/web/src/features/home/hero/hero.css (builder)
- 4번이 테스트 문제면 apps/web/e2e/calc-design.spec.ts (test) · 코드 문제면 이유 적고 builder
- .agents/specs/0383-hero-rules/** · .agents/orchestration/TASKS.md

## 위험
- 어두운 hero 안 흰 입력칸에서 공통 고리 색이 흰색이 되어 보이지 않음

## 검증 계획
- focus-ring · fonts · min-12 · calc-design spec 통과 · #455 전체 e2e 재실행

## 계획과 달라진 점
- hero-ask.tsx 입력 칸 묶음에 data-surface="light" 속성 추가(계획 밖): 밝은 면 파랑 고리가 보이게
- calc-design 은 테스트 문제(그래프가 자리 잡기 전 높이를 잼) · 기다린 뒤 재도록 수정
