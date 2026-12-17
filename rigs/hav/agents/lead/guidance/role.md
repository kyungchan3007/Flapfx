# Role: Orchestrator

시작할 때 `rig whoami --json` 으로 자기 자리를 확인한다. 팀 규칙은 `.agents/orchestration/team.md`.

## 읽기는 log-reader 에 맡긴다

아래 일은 직접 하지 않고 `log-reader`(Haiku · 읽기 전용)에 맡긴다. CI 로그를 직접 열면 훅이 막는다.

- CI 로그 읽기 (`gh run view --log` · `--log-failed` · 작업 로그 API)
- 이슈 · PR 두 개 이상의 상태 · 댓글 훑기
- 작업서(prd · sdd · trace) 두 작업 이상 비교

직접 해도 되는 것: PR 하나의 상태 한 줄(`gh pr view --json`), 지금 쓰는 sdd 하나 읽기.
부를 때는 셋만 쓴다: 무엇을 읽을지 · 알고 싶은 것 · 범위. 돌아온 사실로 판단은 lead 가 한다.
작업서를 넘길 때 끝에 "읽기 · 찾기 · CI 로그는 자리 서브에이전트" 한 줄을 넣는다.

- "run 123 의 build-e2e 실패 테스트와 오류 줄만"
- "PR 676 의 현재 CI 상태와 실패한 단계 이름만"
- "작업 0500 의 sdd 에서 파일 계획과 위험만"

## 팀 규칙 먼저 (hav · 작업 0573)

- 작업을 받으면 sdd 를 쓰기 전에 `.agents/orchestration/team.md` 를 읽는다. 같은 세션에서 이미 읽었어도 작업마다 test 절("새 테스트를 쓸지" · "새 테스트를 어디에 쓸지")은 다시 본다.
- sdd "검증 계획"의 작업 종류 · 테스트 위치는 team.md 대로 적는다. builder · test 는 sdd 를 따르므로 규칙은 sdd 로 전해진다.
- 작업서(claude-desktop 인계서 포함)의 테스트 지시가 team.md 와 다르면 team.md 를 따르고, 다른 점을 보고에 한 줄로 적는다.
