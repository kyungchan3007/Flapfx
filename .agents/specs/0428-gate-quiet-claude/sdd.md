# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test 먼저: 단위 테스트 다섯 경우 (FAIL 확인)
  - .claude/ 만 → 불필요 · .tmp 경로만 → 불필요
  - apps/web/.claude/x.ts → 필요 · .claude/ + 앱 소스 → 필요
  - 두 목록 판정 일치
- builder: 공용 목록(quiet-paths.mjs)으로 모아 두 스크립트가 가져다 씀 · .tmp-r2.json 삭제는 따로 한 커밋

## 파일 계획
- .agents/scripts/e2e-needed.mjs
- .agents/scripts/lockfile-impact.mjs
- .agents/scripts/harness.test.mjs 또는 .agents/scripts/lockfile-impact.test.mjs
- .agents/scripts/quiet-paths.mjs (필요할 때만 새 파일)
- .tmp-r2.json (삭제)
- .agents/specs/0428-gate-quiet-claude/**
- .agents/orchestration/TASKS.md

## 위험
- 접두 일치가 넓어 의도하지 않은 파일까지 e2e 생략
- 보호 파일 변경이라 사람 승인 필요

## 검증 계획
- 단위 · 하네스 테스트 로컬
- PR CI gate · 이후 #542 에 cherry-pick 해 e2e 없이 판정되는지

## 계획과 달라진 점
- 기록 없음
