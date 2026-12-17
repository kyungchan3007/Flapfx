# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 자리 구별: OpenRig 가 자리 프로세스에 넣는 `OPENRIG_SESSION_NAME`
  - lead → log-reader · builder → code-finder · test → spec-reader · data → data-reader
  - geo · review · 값 없음(사람 세션) → 아무것도 막지 않음
- 서브에이전트 구별: 서브에이전트 안의 도구 호출은 훅 입력에 `agent_type` 이 온다(실험으로 확인)
- CI 로그: Bash 조각의 첫 명령이 `gh run view` 이고 `--log` · `--log-failed` 가 있거나, `gh api` 경로가 `/logs` 로 끝나면 막음 · 네 자리 모두
- 검색 횟수: builder · test 만
  - Grep · Glob 도구 1회 = 1
  - Bash: `;` · `&&` · `||` · 줄바꿈으로 나눈 조각의 첫 명령이 grep · egrep · fgrep · rg · ag · find · `git grep` 이면 1 (파이프 뒤는 세지 않음)
  - 이미 2회면 막음(세 번째부터)
  - Agent(Task) 도구 호출 · UserPromptSubmit(새 지시) 때 0 으로
  - 횟수는 세션마다 `.tmp/hook-state/subagent-<session_id>.json`
- 막을 때 안내: 어느 서브에이전트에 무엇을 적어 맡기는지 한 줄
- 고장(예외 · 파일 오류)은 통과
- 지침: role.md 네 개 · team.md 공통 한 줄 · data 자리 정의를 local:agents/data 로

## 파일 계획
- .agents/scripts/subagent-guard.mjs
- .agents/scripts/subagent-guard.test.mjs
- .agents/scripts/e2e-guard.mjs (옛 안내 문구 한 줄)
- .claude/settings.json
- .claude/agents/data-reader.md
- rigs/hav/agents/data/**
- rigs/hav/agents/lead/guidance/role.md
- rigs/hav/agents/builder/guidance/role.md
- rigs/hav/agents/test/guidance/role.md
- rigs/hav/rig.template.yaml
- .agents/orchestration/team.md
- docs/agent-setup.md
- .agents/specs/0606-subagent-guard/**

## 계획 밖 변경 이유

## 위험
- 보호 파일(.claude/settings.json · .agents/scripts/**) → PR 에 harness-approved 라벨이 필요 · 사용자가 닮
- 막는 기준이 너무 좁아 일이 멈춤 → 검색 두 번까지는 허용 · 서브에이전트를 부르면 다시 셈 · 막을 때 다음 할 일을 안내
- 훅은 메인 폴더(develop)의 스크립트를 씀 → 머지 뒤 메인 폴더를 최신으로 받고 자리를 새로 띄움
- data 자리를 analyst 에서 바꾸면 OpenRig 기본 안내가 빠짐 → 기본 안내 대신 data 절과 같은 내용을 role.md 에 둠

## 검증 계획
- 작업 종류: 숫자 · 동작(훅 판정) → 요구마다 단위 테스트
  - 사람 세션 · geo · review 는 통과
  - 서브에이전트 안 명령은 통과
  - CI 로그 명령 막음 · 일반 gh 명령 통과
  - 세 번째 검색 막음 · 파이프 뒤 grep 은 세지 않음
  - Agent 호출 · 새 지시 뒤 다시 셈
  - 고장 입력 통과
- 기존 하네스 테스트 · gate

## 허점
-
