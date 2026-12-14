# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 워크플로 파일 삭제
- 하네스 테스트는 "워크플로가 없음" 을 확인하도록 바꿈 (main 대상 E2E_APPS=web 확인은 그대로)
- 게이트 주석 · 팀 문서의 "admin push 때 어드민 e2e" 문장을 "돌리지 않음" 으로
- admin 브랜치는 따로 같은 삭제 (어드민 반영 규칙대로)

## 파일 계획
- .github/workflows/admin-e2e.yml (삭제 · 보호 파일)
- .agents/scripts/harness.test.mjs (보호 파일)
- .agents/checks.sh (보호 파일 · 주석만)
- .agents/orchestration/team.md · verdict.md
- .agents/specs/0569-admin-e2e-off/**

## 계획 밖 변경 이유

## 위험
- 보호 파일 · harness-approved 필요
- apps/admin 의 playwright 설정 · test:e2e 의 admin 항목은 남김 (손으로 돌릴 때만 씀)

## 검증 계획
- 하네스 테스트(0409 항목) · checks.sh 문법
- CI gate
