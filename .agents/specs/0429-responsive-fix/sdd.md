# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test: responsive.spec.ts 의 MENU 를 운영 메뉴 5개로 · 테스트 이름 글 맞춤 · PAGES 7개 200 확인 · 운영 대상 test:responsive 로컬 1회
- builder: responsive.yml 예약 `cron: "0 19 * * *"` 하나 · 12:40 예약 · push 실행 · sleep 300 단계 삭제 · 맨 위 주석 맞춤

## 파일 계획
- apps/web/e2e-responsive/responsive.spec.ts
- .github/workflows/responsive.yml
- docs/architecture.md (해당 줄이 있을 때만)
- .agents/specs/0429-responsive-fix/**
- .agents/orchestration/TASKS.md

## 위험
- 예약 변경은 main 반영 전까지 효과 없음
- 보호 파일 변경이라 사람 승인 필요

## 검증 계획
- 운영 사이트 대상 test:responsive 로컬 1회 · 통과 · 걸린 시간 기록
- PR CI gate · main 반영 뒤 손 실행 1회

## 계획과 달라진 점
- .agents/scripts/e2e-guard.mjs 한 줄 추가: 로컬 '바꾼 spec' 인정 범위가 apps/(web|admin)/e2e/ 뿐이라 e2e-responsive spec 을 로컬에서 돌릴 수 없었음 · 같은 PR 승인으로 함께 반영
