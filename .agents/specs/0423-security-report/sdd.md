# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- security-report.mjs: 경고 목록 · audit json · 직전 댓글 · 실행 시각 → 댓글 본문 · 텔레그램 요약을 만드는 순수 함수 + CLI 입구
- security-audit.yml
  - `cron: "0 22 * * *"` + workflow_dispatch · checkout `ref: main`
  - 경고 API 는 DEPENDABOT_ALERTS_TOKEN · 이슈 · 댓글은 기본 토큰 · 토큰 값 로그 금지
  - 텔레그램 TELEGRAM_BOT_TOKEN · TELEGRAM_CHAT_ID
- 옛 audit-report.mjs 는 하네스 테스트가 써서 유지
- docs/architecture.md 에 자동 실행 표가 있을 때만 한 줄

## 파일 계획
- .github/workflows/security-audit.yml
- .agents/scripts/security-report.mjs
- .agents/scripts/security-report.test.mjs
- package.json (단위 테스트 실행 연결이 필요할 때만)
- docs/architecture.md (자동 실행 표가 있을 때만)
- .agents/specs/0423-security-report/**
- .agents/orchestration/TASKS.md

## 위험
- Secret 이 없거나 만료되면 경고 읽기 실패 · 리포트에 실패로 남김
- 보호 파일 변경이라 사람 승인 필요

## 검증 계획
- 단위(test 먼저 · FAIL 확인): 이상 없음 · 고칠 것 있음 · 새 경고 판정 · 경고 읽기 실패 · 한국 시간 표시
- 하네스 · typecheck · lint 로컬 · actionlint 있으면 실행
- PR CI gate · main 반영 뒤 손 실행 1회

## 계획과 달라진 점
- 기록 없음
- 이후 "지금 버전" 칸이 범위 밖 설치본을 보여 주는 문제가 드러나 작업 0426 으로 이어짐
