# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 문서 두 파일만 수정 (0224 와 같은 방식 · 테스트 먼저 없음)
- data 자리는 다른 자리와 같은 runtime · profile · cwd · 고칠 수 있는 곳 docs/data-health.md
- test 는 템플릿 YAML 파싱까지 확인

## 파일 계획
- .agents/orchestration/team.md
- rigs/hav/rig.template.yaml
- .agents/specs/0237-team-geo-data/**
- .agents/orchestration/TASKS.md

## 위험
- 문서 고칠 자리가 정해져 있지 않음: 계속 생기면 lead 범위에 넣을지 사용자에게 확인

## 검증 계획
- 게이트 · YAML 파싱 · lead 대조

## 계획과 달라진 점
- Meta 광고 형식 덧붙임 4줄을 geo 절 · 안내문에 반영
