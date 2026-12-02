# 계획

## 무엇을 · 왜
- main 에서 작업 기록(`.agents/specs/`) · 팀 지침(`.agents/orchestration/`) · `docs/` · `AGENTS.md` · `CLAUDE.md` · `HANDOFF.md` 를 지울 수 있게, 그 파일을 읽는 하네스 테스트 · 게이트 코드가 없을 때 건너뛰게 한다. develop 에서는 지금처럼 검사한다.
- 작업 종류: 테스트 · 하네스 정리(동작은 "없으면 건너뜀"만 더함). e2e 없음.

## 나누기 (같이 진행 · 파일이 겹치지 않음)
- test: `.agents/scripts/harness.test.mjs` 의 팀 지침 필수 칸 검사(85 ~ 107줄 · 3개)와 작업 틀 읽기(114 ~ 116줄)가 읽는 폴더 · 파일이 없으면 `{ skip: "main 에는 팀 지침 · 작업 틀 없음" }`. 확인: develop 상태 하네스 전부 통과 + 위 경로를 지운 임시 worktree 에서 하네스 통과 · 건너뜀 표시.
- builder: 지울 경로를 읽는 게이트 코드 확인 · 필요하면 같은 방식. lead 가 찾은 곳(12-02):
  - `.agents/scripts/lib.mjs` currentSpec · `spec-check.mjs`: main push(브랜치 main)와 main 대상 PR 에서 `.agents/specs` 가 없을 때 실패하지 않는지(checks.sh 51줄은 main 대상 PR 만 건너뜀 · main push 경로 확인)
  - `.agents/scripts/new-spec.mjs`: `_template` 읽기(develop 전용 명령이라 그대로 두어도 됨 · 게이트가 부르지 않으면 바꾸지 않음)
  - `.agents/checks.sh` 155줄 `docs/design-tests-pending.md` 는 안내 글뿐(읽지 않음)
  - `.agents/orchestration/team.md` main 반영 순서에 한 줄: main 에는 작업 기록 · 팀 지침 · `docs/` · 안내 문서 없음
- 끝나면 test 가 builder 변경까지 합친 상태로 다시 한 번 임시 삭제 확인.

## 애매한 곳
- 머지: 작업서에는 "gate 통과 즉시 develop 머지"로 되어 있으나, 이번 세션의 사용자 지시에 따라 사람이 "머지해" 한 뒤에만 머지한다. (확인됨: 사용자 세션 지시)
- 보호 파일이라 PR 에 사용자가 `harness-approved` 라벨을 단다. (확인됨: 작업서)
- main 에서 실제로 지우는 일은 claude-desktop 이 main 반영 PR 로 한다. 이 작업 범위 밖. (확인됨: 작업서)

## 파일 계획
- .agents/scripts/harness.test.mjs
- .agents/scripts/lib.mjs (필요할 때만)
- .agents/scripts/spec-check.mjs (필요할 때만)
- .agents/checks.sh (필요할 때만)
- .agents/orchestration/team.md
- .agents/specs/0427-main-docs-harness/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람이 "머지해" 한 뒤 develop 머지

## 허점
-
