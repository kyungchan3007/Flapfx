# PRD: 무엇을 · 왜

## 문제 · 목표
- 에이전트 설정(서브에이전트 · OpenRig 팀 구성)이 .gitignore 에 묶여 저장소에서 보이지 않음
- 반복 작업(이슈 · PR 쓰기 · 작업 진행 · 시안 검사 · 토큰 기록 · 운영 반영 준비)이 기억과 대화에만 있어 매번 지적으로 고쳐짐
- 목표: 에이전트 · OpenRig 설정을 develop 에 올리고, 반복 작업을 스킬 네 개와 커맨드로 묶고, 구성 전체를 docs 한 곳에서 설명
- main 에는 나가지 않음 (release-cut 의 develop 전용 경로 rigs/ · .claude/ · docs/)

## 애매한 곳
- 스킬 네 개 (확인됨: 이슈 · PR 쓰기 · 시안 검사 · PR 토큰 기록 · 운영 반영 준비 · "작업 하나 끝까지"는 AGENTS.md · team.md 와 겹쳐 뺌)
- .openrig/ 실행 기록 · .claude/plugins · .mcp.json 은 실행 때 생기는 파일이라 올리지 않음 (가정)
- rig.yaml · agent.yaml 은 PC 경로가 들어가 계속 빼고, 템플릿 · render.sh 를 올림 (가정)

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] .claude/agents · rigs/hav 템플릿 · 역할 안내 · 서브에이전트가 develop 에 있음
- [ ] .claude/skills 에 스킬 네 개 · .claude/commands 에 커맨드
- [ ] docs/agent-setup.md 에 룰 · 훅 · 에이전트 · 커맨드 · 스킬 · 팀 구성 설명
- [ ] 개인 경로 · 비밀값 없음
