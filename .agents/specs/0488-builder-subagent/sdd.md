# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `rigs/hav/agents/builder/agent.template.yaml`: implementer 와 같은 profile · imports 는 OpenRig shared 하나(`path:NPM_ROOT/...`) · `subagents: [code-finder]`
- `rigs/hav/agents/builder/subagents/code-finder.md`: 찾기 · 읽기 전용 서브에이전트 정의 (파일 수정 · 커밋 없음 · 결론과 경로만 보고)
- `rigs/hav/agents/builder/guidance/role.md`: implementer 역할 안내 복사 (imports 제약)
- `rigs/hav/render.sh`: 템플릿의 NPM_ROOT 를 실제 npm 경로로 바꿔 rig.yaml · agents/*/agent.yaml 을 만듦
- `rigs/hav/rig.template.yaml`: builder 의 agent_ref 를 `local:agents/builder` 로
- `.gitignore`: 만든 agent.yaml · 자리를 띄울 때 복사되는 `.claude/agents/`
- `team.md` builder 절: 찾기 · 읽기는 code-finder 에 맡겨도 됨 · 구현 · 커밋은 직접

## 파일 계획
- .agents/specs/0488-builder-subagent/**
- rigs/hav/agents/builder/**
- rigs/hav/render.sh
- rigs/hav/rig.template.yaml
- .gitignore
- .agents/orchestration/team.md

## 계획 밖 변경 이유

## 위험
- 서브에이전트 정의 형식이 OpenRig 와 맞지 않음: `rig agent validate` · builder 를 새로 연 뒤 `.claude/agents/code-finder.md` 생기는지 확인
- 로컬 rig.yaml 을 다시 만들면 손으로 고친 내용이 사라짐: 만들기 전 .tmp 에 백업

## 검증 계획
- `bash rigs/hav/render.sh` → `rig agent validate rigs/hav/agents/builder`
- `git grep /Users/ -- rigs/` 결과 없음
- gate

## 허점
-
