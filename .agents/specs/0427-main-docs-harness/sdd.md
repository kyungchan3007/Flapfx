# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test: harness.test.mjs 의 해당 테스트에 경로가 없으면 `{ skip: "main 에는 팀 지침 · 작업 틀 없음" }`
- builder: 게이트 코드 확인
  - lib.mjs currentSpec · spec-check.mjs: main push · main 대상 PR 에서 .agents/specs 없을 때 실패하지 않는지
  - checks.sh 의 docs/design-tests-pending.md 는 안내 글뿐
  - team.md 한 줄 추가
- 끝나면 test 가 합친 상태로 임시 삭제 확인 한 번 더

## 파일 계획
- .agents/scripts/harness.test.mjs
- .agents/scripts/lib.mjs (필요할 때만)
- .agents/scripts/spec-check.mjs (필요할 때만)
- .agents/checks.sh (필요할 때만)
- .agents/orchestration/team.md
- .agents/specs/0427-main-docs-harness/**
- .agents/orchestration/TASKS.md

## 위험
- 건너뜀 조건이 넓으면 develop 에서도 검사가 빠짐
- 보호 파일 변경이라 사람 승인 필요

## 검증 계획
- develop 상태: 하네스 테스트 전부 실행 · 통과
- 대상 경로를 지운 임시 worktree: 통과 · 건너뜀 표시
- PR CI gate

## 계획과 달라진 점
- 기록 없음
