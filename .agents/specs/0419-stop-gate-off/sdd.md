# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- .claude/settings.json 의 Stop 훅 목록에서 stop-gate.mjs 항목만 제거

## 파일 계획
- .claude/settings.json
- .agents/specs/0419-stop-gate-off/**
- .agents/orchestration/TASKS.md

## 위험
- 보호 파일 변경이라 사람 승인 필요
- 로컬 완료 확인 장치가 하나 줄어듦 · CI gate 로 대신함

## 검증 계획
- PR CI gate
- 세션 종료 때 전체 게이트가 돌지 않는지 확인

## 계획과 달라진 점
- 기록 없음
