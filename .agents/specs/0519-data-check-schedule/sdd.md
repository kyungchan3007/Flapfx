# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `on:` 에 `schedule: - cron: "30 9 * * 1-5"` 한 줄 묶음 추가 (평일 18:30 KST)
- `workflow_dispatch:` 는 그대로
- 머리 주석: "손으로만 실행(workflow_dispatch) · 예약 없음" → "평일 18:30 KST 예약 + 손 실행 (작업 0519)"
- 리포트 댓글 (보탬 · 같은 PR)
  - 검사 단계의 `tee` 가 리포트(마크다운 · 스크립트 표준 출력)를 `$RUNNER_TEMP/out/report.md` 에도 쓰게 함 (스크립트는 안 바꿈)
  - 새 단계 "이슈 #704 댓글": 첫 줄 `## $(TZ=Asia/Seoul date +%F) 데이터 검증` + 빈 줄 + report.md → `gh issue comment 704 --body-file` · `GH_TOKEN: ${{ github.token }}` · `continue-on-error: true`
  - permissions 에 `issues: write` 추가 (contents: read 그대로)
- 검사 단계에 `shell: bash` (pipefail): 지금은 `| tee` 때문에 data-check.ts 가 죽어도 단계가 성공으로 보임 → 덜 된 리포트가 #704 에 올라가지 않게 (원래부터 있던 문제 · 같은 파일 한 줄)
- 나머지(동시 실행 · 읽기 단계 · 텔레그램)는 바꾸지 않음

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
- 리포트에 비밀값이 섞이지 않음: 리포트는 D1 값 · 검사 결과 · LLM 의견뿐 (0497 과 같음) · 이슈는 공개 저장소면 누구나 봄
- 비용: LLM 한 번 1원 안팎 · 평일만

## 검증 계획
- builder: actionlint(있으면) · YAML 문법 · 바꾼 파일 lint · 푸시
- test: 새 테스트 없음 (설정 한 줄 · 작업 종류 ①)
- lead: PR 최신 커밋 gate · harness-approved 는 사용자 · 머지 뒤 첫 예약 실행 확인

## 허점
-
