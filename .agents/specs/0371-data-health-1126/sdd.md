# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- data 가 공개 응답 · Actions 실행 기록으로 확인 → docs/data-health.md 11-26 칸 추가.

## 파일 계획
- docs/data-health.md
- .agents/specs/0371-data-health-1126/**

## 위험
- 점검 범위를 작업서에 적힌 것만 보면 Actions 결과 · 과세환율 같은 항목이 빠짐.

## 검증 계획
- bash .agents/checks.sh PASS.

## 계획과 달라진 점
- Actions 결과 · 과세환율이 빠진 것을 뒤에 찾아 작업 0373 에서 보완.
