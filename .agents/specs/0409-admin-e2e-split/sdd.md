# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- scripts/e2e.mjs 에 `E2E_APPS`(쉼표 구분 · 없으면 web,admin) 추가
- checks.sh 가 CI PR 대상이 main 이면 `E2E_APPS=web`
- 새 admin-e2e.yml: admin push · 수동 실행 때 어드민 빌드 + e2e
- 팀 · 판정 문서에 운영만 · 어드민은 admin push 문장 추가

## 파일 계획
- scripts/e2e.mjs
- .agents/checks.sh (보호 파일 · 사용자 결정)
- .github/workflows/admin-e2e.yml (보호 파일)
- .agents/scripts/harness.test.mjs (보호 파일)
- .agents/orchestration/team.md · .agents/orchestration/verdict.md
- .agents/orchestration/TASKS.md
- .agents/specs/0409-admin-e2e-split/**

## 위험
- 어드민 e2e 가 main 경로에서 빠져 어드민 실패를 늦게 알게 될 수 있음

## 검증 계획
- `E2E_APPS=web node scripts/e2e.mjs --list` 등 목록 확인
- 하네스 테스트 · CI gate

## 계획과 달라진 점
- 기록 없음
