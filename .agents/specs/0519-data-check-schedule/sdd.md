# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `on:` 에 `schedule: - cron: "30 9 * * 1-5"` 한 줄 묶음 추가 (평일 18:30 KST)
- `workflow_dispatch:` 는 그대로
- 머리 주석: "손으로만 실행(workflow_dispatch) · 예약 없음" → "평일 18:30 KST 예약 + 손 실행 (작업 0519)"
- 나머지(권한 · 동시 실행 · 단계 · 알림)는 바꾸지 않음

## 파일 계획
- builder
  - .github/workflows/data-check.yml (보호 · 사용자 승인)
- lead
  - .agents/specs/0519-data-check-schedule/**

## 계획 밖 변경 이유

## 위험
- 예약 실행에는 workflow_dispatch 입력이 없음 → 입력을 쓰는 단계가 있으면 기본값으로 도는지 확인
- 예약은 기본 브랜치(main)의 워크플로 파일로 돎 → develop 머지만으로는 예약이 켜지지 않음 · main 반영 뒤부터 돎 (첫 실행 보고 시점)
- D1 읽기: 하루 한 번 읽기만 · 쓰기 없음 (0497 측정 범위 그대로)
- 비용: LLM 한 번 1원 안팎 · 평일만

## 검증 계획
- builder: actionlint(있으면) · YAML 문법 · 바꾼 파일 lint · 푸시
- test: 새 테스트 없음 (설정 한 줄 · 작업 종류 ①)
- lead: PR 최신 커밋 gate · harness-approved 는 사용자 · 머지 뒤 첫 예약 실행 확인

## 허점
-
