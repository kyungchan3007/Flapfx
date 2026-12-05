# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- builder 가 team.md · verdict.md · rig.template.yaml 수정 (0237 과 같은 방식)

## 파일 계획
- .agents/orchestration/team.md
- rigs/hav/rig.template.yaml
- .agents/orchestration/TASKS.md
- .agents/orchestration/verdict.md
- AGENTS.md
- .agents/specs/0239-team-rules/**

## 위험
- AGENTS.md 는 보호 파일: 사용자 승인 필요

## 검증 계획
- 게이트 · lead 대조

## 계획과 달라진 점
- AGENTS.md 규칙 1을 "완료 = PR 최신 커밋 CI gate 통과"로 변경 (보호 파일 · 사용자 승인)
- B-1 수정 반영: 로컬 전체 게이트를 돌리지 않음
