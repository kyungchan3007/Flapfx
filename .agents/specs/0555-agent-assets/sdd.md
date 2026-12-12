# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- .gitignore 에서 /rigs/ · .claude/agents/ 를 빼고 rigs/*/rig.yaml · rigs/**/agent.yaml(PC 경로)만 뺌
- 스킬은 .claude/skills/<이름>/SKILL.md · 긴 스크립트는 같은 폴더 scripts/
- 커맨드는 .claude/commands/<이름>.md · 본문은 스킬을 부르는 짧은 안내
- 토큰 계산 스크립트(.tmp 로컬)를 스킬 안으로 옮기고 개인 경로를 저장소 위치로 계산
- release-cut 의 develop 전용 경로에 이미 들어 있어 보호 파일은 바꾸지 않음

## 파일 계획
- .gitignore
- .claude/agents/**
- .claude/skills/**
- .claude/commands/**
- rigs/hav/**
- docs/agent-setup.md
- .agents/specs/0555-agent-assets/**

## 계획 밖 변경 이유

## 계획과 달라진 점
- 스킬 "작업 하나 끝까지"는 AGENTS.md · team.md 와 겹쳐 빼고 네 개만 만듦 (사용자 결정)
- rig.yaml · agent.yaml 은 .gitignore 로 빠지므로 파일 계획 glob 에 따로 적지 않음
- 바뀐 파일이 10개를 넘지만 대부분 로컬에 있던 설정을 옮긴 것 · 코드 · 계약 변경이 없어 Quick 유지

## 위험
- 공개 저장소에 내부 절차 · 개인 경로가 나감 → 올리기 전 /Users · 키 이름 검색
- 서브에이전트 파일이 OpenRig 가 덮어쓰는 복사본이라 rigs 원본과 어긋남 → 원본은 rigs/hav/agents/*/subagents 로 적음

## 검증 계획
- git ls-files 로 올라간 파일 목록 · 개인 경로 검색
- node .agents/scripts/release-cut.mjs 의 DEV_ONLY_PATHS 에 rigs/ · .claude/ · docs/ 가 있는지 확인
- 게이트(CI)

## 허점
- 에이전트 설정을 로컬 전용으로 둬서 저장소만 보는 사람에게 하네스의 절반이 안 보였음
