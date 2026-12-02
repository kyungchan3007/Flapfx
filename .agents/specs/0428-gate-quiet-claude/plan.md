# 계획

## 무엇을 · 왜
- main 정리 PR #542(`rigs/` · `.claude/` · `.tmp-r2.json` 삭제)가 전체 e2e 로 판정됐다. e2e 불필요 목록에 `.claude/` 와 `.tmp` 로 시작하는 경로가 없어서다.
- `e2e-needed.mjs` `NO_E2E_PREFIXES` 와 `lockfile-impact.mjs` `QUIET_PREFIXES` 두 목록에 더하고, 어긋나지 않게 한 곳에서 가져다 쓰게 정리한다.
- develop 의 `.tmp-r2.json`(작업 0365 · 커밋 199d4c26 에 실수로 들어간 Playwright 결과)을 지운다.
- 작업 종류 ③(판정이 바뀜): 단위 테스트를 새로 쓴다. e2e 없음.

## 나누기 (테스트 먼저 → 구현)
1. test: request.md "테스트" 다섯 경우를 단위 테스트로 먼저(FAIL 확인 · 커밋 · 푸시). 두 목록 판정 일치 테스트 포함. 테스트 파일 위치는 test 가 정함(harness.test.mjs 또는 lockfile-impact.test.mjs).
2. builder: 두 목록에 `.claude/` · `.tmp`(경로 맨 앞만) 추가 · 한 곳에서 가져다 쓰게 정리 · `.tmp-r2.json` 삭제는 따로 한 커밋.
3. test: 단위 · 하네스 로컬 확인.
- lead: TASKS.md 0427 줄을 머지됨(#540)으로(이 브랜치 작업서 커밋에 함께).

## 애매한 곳
- `.tmp` 는 `.tmp/` 폴더와 `.tmp-*` 처럼 이름이 `.tmp` 로 시작하는 맨 앞 파일 · 폴더 모두를 뜻한다(작업서 "`.tmp` 로 시작하는 경로"). `.tmpl` 같은 이름도 걸리게 된다. 이번엔 작업서 그대로 둔다. (가정)
- 머지: 작업서에는 "gate 통과 즉시 develop 머지"로 되어 있으나, 이번 세션의 사용자 지시에 따라 사람이 "머지해" 한 뒤에만 머지한다. (확인됨: 사용자 세션 지시)
- 보호 파일이라 PR 에 사용자가 `harness-approved` 라벨을 단다. (확인됨: 작업서)

## 파일 계획
- .agents/scripts/e2e-needed.mjs
- .agents/scripts/lockfile-impact.mjs
- .agents/scripts/harness.test.mjs 또는 .agents/scripts/lockfile-impact.test.mjs (test 가 고름)
- .agents/scripts/quiet-paths.mjs (한 곳에 모을 때 새 파일 · 필요할 때만)
- .tmp-r2.json (삭제)
- .agents/specs/0428-gate-quiet-claude/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람이 "머지해" 한 뒤 develop 머지

## 허점
-
