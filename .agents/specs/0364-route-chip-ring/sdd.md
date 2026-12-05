# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- Tab 으로 칩에 갈 때 칩 바탕 · data-surface · 골라진 칩 판정을 재서 원인 확인.
- data-surface=dark 를 떼고 골라진 칩에만 고리 토큰 클래스(--hav-ring-on-dark) · 통화 칩과 같은 방식.

## 파일 계획
- apps/web/src/features/prices/route/** (builder)
- .agents/specs/0364-route-chip-ring/** · .agents/orchestration/TASKS.md

## 위험
- 직접 색 숫자를 쓰면 색 규칙 검사 실패.

## 검증 계획
- bash .agents/checks.sh PASS · #430 전체 e2e focus-ring /prices.

## 계획과 달라진 점
- 원인 확정: 0363 의 data-surface=dark 가 고리만이 아니라 토큰 전체를 뒤집어 골라진 칩이 밝은 바탕이 됨.
- 처음엔 바탕을 되돌리고 고리만 흰색으로 고친 뒤, 직접 색을 토큰 클래스로 바꿈.
