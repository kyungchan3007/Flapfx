# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test 가 harness.test.mjs 에 테스트 먼저 (판정 · 순서 · 조기 실패)
- builder 가 checks.sh · e2e-needed.mjs · checks.yml 구현
- lead 는 PR 본문 맨 위에 보호 파일 세 곳 · 사용자 승인 필요 표시

## 파일 계획
- .agents/checks.sh
- .agents/scripts/e2e-needed.mjs
- .agents/scripts/harness.test.mjs
- .github/workflows/checks.yml
- .agents/orchestration/TASKS.md
- .agents/specs/0243-gate-quick-e2e/**

## 위험
- 보호 파일 세 곳: 사용자 라벨 필요
- Quick PR 도 빌드마다 운영 D1 을 읽음: 푸시를 묶음

## 검증 계획
- 하네스 단위 테스트 · CI 실행

## 계획과 달라진 점
- 기록 없음
