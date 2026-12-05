# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `branchName()` 이 `GITHUB_HEAD_REF` 를 먼저 읽고, 없으면 git 브랜치

## 파일 계획
- .agents/scripts/lib.mjs
- .agents/scripts/harness.test.mjs
- .agents/specs/0102-ci-branch-spec/**

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)

## 검증 계획
- 하네스 테스트: `GITHUB_HEAD_REF=task/0101-e2e-tests` 일 때 full
- `ALLOW_PROTECTED=1 bash .agents/checks.sh` · PR 의 CI 로그 확인

## 계획과 달라진 점
- 기록 없음
