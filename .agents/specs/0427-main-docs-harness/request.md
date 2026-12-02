# 요청 원문

출처: claude-desktop 작업서(qitem-20261202083209-9c170066c0a97791 · .tmp/main-docs-cleanup/task.md)

# 작업 0427: main 에서 에이전트 · 작업 문서를 지울 수 있게 하네스 테스트 정리

## 요청 원문
"지금 메인에 코드를 보니까 에이전트 관련 md파일이 그대로 들어가이쓴거 같은데 이거 니가 지금 확인해봐"
"그러면 이번 pR 머지하고 다지워 기존 메인에 있는거 필요없으니까"

## 루프
Quick · 보호 파일(`.agents/scripts/**`) → PR 에 사용자 `harness-approved` 필요

## 배경
- main 에서 지울 것: `.agents/specs/`(953개) · `.agents/orchestration/`(14개) · `docs/`(17개) · `AGENTS.md` · `CLAUDE.md` · `HANDOFF.md`
- 막히는 곳: main 의 `.agents/scripts/harness.test.mjs` 가 이 파일을 직접 읽음
  - 85 ~ 107줄: `.agents/orchestration/` 의 `roles/` · `patterns/` · `README.md` 필수 칸 검사 (3개 테스트)
  - 114 ~ 116줄: `.agents/specs/_template-full/` 틀 읽기
- 그대로 지우면 main 반영 PR 의 하네스 테스트 실패

## 할 일 (develop)
1. `harness.test.mjs`: 위 테스트들이 읽는 폴더 · 파일이 없으면 건너뜀(`{ skip: "main 에는 팀 지침 · 작업 틀 없음" }`)
   - 있으면 지금처럼 검사 (develop 에서는 그대로 돎)
2. 그 밖에 main 에서 지울 경로를 읽는 게이트 코드가 있는지 확인 · 있으면 같은 방식
   - 확인 대상: `.agents/scripts/*.mjs` · `.agents/checks.sh` · `scripts/`
   - 참고: `lib.mjs` `currentSpec` 은 `.agents/specs` 없으면 이미 null 처리
3. `team.md` main 반영 순서에 한 줄: main 에는 작업 기록 · 팀 지침 · `docs/` · 안내 문서 없음

## 확인 (test)
- develop 상태: 하네스 테스트 전부 실행 · 통과
- 위 경로를 지운 임시 상태(전용 worktree): 하네스 테스트 통과 · 건너뜀 표시 확인
- e2e 없음

## 반영
- develop PR → 라벨 → gate 통과 즉시 develop 머지
- 이후 claude-desktop 이 main 반영 PR 하나로: 이 테스트 수정 cherry-pick + 위 경로 삭제 → 사용자 확인 뒤 머지
- 이슈 · PR 글은 짧은 명사형 · 서명 줄 금지

