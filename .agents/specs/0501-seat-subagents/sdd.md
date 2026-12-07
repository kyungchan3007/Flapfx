# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 작업서: request.md (로컬) · 앞선 방식: 0488 (builder code-finder)

## 접근
- 0488 과 같은 구조: `rigs/hav/agents/<자리>/agent.template.yaml` + `subagents/<이름>.md` + `guidance/role.md`
  - lead: OpenRig orchestrator 와 같은 profile · 서브에이전트 `log-reader` (이슈 · PR · 작업서 · CI 로그)
  - test: OpenRig qa 와 같은 profile · 서브에이전트 `spec-reader` (spec · CI 실패 테스트)
  - builder: code-finder `model: haiku`
- 정의 파일에 박는 것: 역할 · 금지(파일 수정 · 커밋 · 푸시 · 브랜치 변경 없음 · Bash 는 읽기만) · 돌려줄 형식(결론 → 근거 위치 → 확실하지 않은 점 · 줄 수 상한) · 못 찾으면 못 찾았다고
- rig.template.yaml: lead · test 의 agent_ref 를 `local:agents/<자리>` 로
- 자리 지침(guidance/role.md · team.md)에 부르기 본보기 2 ~ 3개 · "넓게 읽는 일 · CI 로그는 서브에이전트에 먼저"
  - team.md 는 PR #676 도 바꿈 → #676 머지 뒤 마지막 커밋으로
- 적용: `bash rigs/hav/render.sh` → `rig agent validate` → 자리 새로 열기(claude-desktop) → 한 번씩 불러 형식 확인
- 일 나눔: builder 가 rigs/ 파일 · team.md · lead 가 prd · sdd · PR · 형식 확인
- 테스트: 하네스 테스트가 rigs/ 정의(모델 haiku · 읽기 도구만)를 보면 test 가 더함 · 없으면 rig agent validate 로 대신

## 파일 계획
- rigs/hav/agents/lead/** (새)
- rigs/hav/agents/test/** (새)
- rigs/hav/agents/builder/subagents/code-finder.md
- rigs/hav/rig.template.yaml
- .gitignore (새 agent.yaml 이 이미 빠지는지 확인 · 필요할 때만)
- .agents/orchestration/team.md
- .agents/specs/0501-seat-subagents/**

## 계획 밖 변경 이유

## 위험
- orchestrator · qa 를 local 로 바꾸며 기존 profile(스킬 · 플러그인 · 안내)이 빠짐 → 0488 처럼 같은 profile 을 옮겨 적고 rig agent validate
- 자리를 새로 열면 진행 중인 일이 끊김 → 묶음이 끝난 뒤 claude-desktop 이 엶
- Haiku 결과가 틀림 → 사실만 · 근거 위치 함께 · 자주 틀리면 그 자리만 Sonnet

## 검증 계획
- bash rigs/hav/render.sh · rig agent validate (세 자리)
- git grep /Users/ -- rigs/ 결과 없음
- 자리 새로 연 뒤 각 서브에이전트 한 번씩 부르기 · 결과 형식 확인

## 허점
-
