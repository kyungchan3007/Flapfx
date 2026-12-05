# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test 먼저: 네 경우 + 머리줄(닫힘 대기 n · 전부 닫힘 대기면 ✅) · versions 입력 모양 정해 회신
  - 두 설치본 중 범위 밖만 있음 → 닫힘 대기
  - 범위 안 하나 → 그 버전
  - 둘 다 범위 안 → 둘 다
  - 범위 해석 실패 → 기존 표시
- builder: lockfile 의 모든 node_modules/**/이름 설치본 수집 · `>= a, < b` · `<= b` 형태 해석

## 파일 계획
- .agents/scripts/security-report.mjs
- .agents/scripts/security-report.test.mjs
- .agents/specs/0426-report-version/**
- .agents/orchestration/TASKS.md

## 위험
- 범위 형태를 잘못 해석하면 경고를 닫힘 대기로 잘못 숨김 · 해석 실패는 기존 표시로 처리
- 예약 워크플로가 쓰는 스크립트라 main 반영 전까지 효과 없음

## 검증 계획
- 단위 · 하네스 · typecheck · lint 로컬
- main lockfile 과 당일 경고 모양으로 한 번 실행해 minimatch · cross-spawn 이 닫힘 대기로 나오는지
- PR CI gate

## 계획과 달라진 점
- 기록 없음
