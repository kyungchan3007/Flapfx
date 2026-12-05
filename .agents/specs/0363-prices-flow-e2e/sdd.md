# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- country-prices:133 · route-tabs:357: 누르면 사이드바(좁은 폭 시트) 기준으로 테스트 수정(test).
- prices-route:116: 시안 화면과 높이 비교 뒤 한도 또는 코드.
- focus-ring:78: 문제 요소 찾아 코드 수정(builder).

## 파일 계획
- apps/web/e2e/** (test)
- apps/web/src/features/prices/** · packages/ui/src/** (builder · 초점 고리 · 필요하면 높이)
- .agents/specs/0363-prices-flow-e2e/** · .agents/orchestration/TASKS.md

## 위험
- 초점 고리 고침을 focus-ring.spec 로 로컬 확인하지 못하면 다시 실패할 수 있음.

## 검증 계획
- 고친 spec 로컬 실행 · bash .agents/checks.sh PASS · #430 전체 e2e.

## 계획과 달라진 점
- 구간 높이: 시안에도 있는 탭 줄 · 설명 줄만큼 늘어 한도를 그만큼 늘림.
- 초점 고리: 골라진 노선 칩에 data-surface=dark 를 달았으나 토큰 전체가 뒤집혀 반대 방향으로 다시 실패 · 작업 0364 에서 고침.
