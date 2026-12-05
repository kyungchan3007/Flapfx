# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- data 가 GitHub Actions 실행 기록으로 날짜별 예약 · 실제 시각 비교 → 이슈 작성.
- docs/data-health.md 11-26 칸에 Actions 결과 · 과세환율 · 차례 아닌 자료 줄 추가.
- 작업 종류 ①: 자료 · 문서 · 새 테스트 없음.

## 파일 계획
- docs/data-health.md
- .agents/specs/0373-data-role-1126/** · .agents/orchestration/TASKS.md

## 위험
- 실행 기록만으로는 GitHub 쪽 지연 원인을 확정하기 어려움.

## 검증 계획
- 이슈에 실행 번호 · 확인한 것과 못 한 것 구분.
- bash .agents/checks.sh PASS.

## 계획과 달라진 점
- 예약 지연 이슈 번호: #442.
