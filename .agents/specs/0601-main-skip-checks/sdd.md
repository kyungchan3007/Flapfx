# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- checks.yml
  - push(main) 시작 조건 삭제 · main 푸시 승인 확인 단계 삭제
  - prep 의 판정 단계는 main 대상 PR 에서 건너뜀
  - 나머지 여덟 작업 조건에 `github.base_ref != 'main'`
  - gate 는 그대로 돎 · 건너뜀은 통과로 침
- deploy-api.yml
  - workflow_run(검사 끝남) 대신 push(main)
  - 직전 main 은 검사 실행 기록 대신 push 이벤트의 before 값
  - 이름은 그대로 (sync-tasks.yml 이 이름으로 기다림)
- 문서: 구조 · 판정 · 팀 문서의 main 검사 설명

## 파일 계획
- .github/workflows/checks.yml (보호 파일)
- .github/workflows/deploy-api.yml (보호 파일)
- docs/architecture.md
- .agents/orchestration/verdict.md
- .agents/orchestration/team.md
- .agents/specs/0601-main-skip-checks/**

## 계획 밖 변경 이유

## 위험
- develop 머지 뒤 전체 검사는 실패해도 막지 않음 → 실패한 시점을 반영하면 main 에서 못 잡음
  - 운영 반영 1번(develop 전체 검사 통과 시점 고르기)이 근거 · 반영 전에 확인
- 반영 브랜치의 "develop 전용 경로 빼기" 커밋은 검사 없이 감 (문서 · 작업 기록만 지움)
- 이 변경은 main 에 반영된 뒤부터 main push 에 적용 · main 대상 PR 은 반영 브랜치의 워크플로로 바로 적용

## 검증 계획
- 작업 종류: 숫자 · 동작 (워크플로 조건) → 새 테스트 없음 · 워크플로 구조 하네스 테스트 그대로 통과 확인
- YAML 문법 확인 · 하네스 테스트(harness · api-v1-callers · e2e-args) 로컬 통과
- 실제 확인은 다음 운영 반영 PR · main 머지 때

## 허점
- 검사 워크플로 이름에 "main" 이 남음 · 바꾸면 기록 화면 · 문서와 어긋날 수 있어 이번에는 두지 않음
