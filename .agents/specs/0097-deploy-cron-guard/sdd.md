# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `cron-window.mjs`: wrangler.jsonc 의 crons 를 읽어 16분 안 예약이 있으면 그 시각 + 2분까지 남은 초 출력
- deploy-api: 마이그레이션 · 배포 전에 그만큼 sleep (최대 18분 정도)

## 파일 계획
- apps/api/scripts/cron-window.mjs
- apps/api/src/cron-window.test.ts
- .github/workflows/deploy-api.yml
- .agents/specs/0097-deploy-cron-guard/**

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)
- 배포가 최대 18분 늦어짐

## 검증 계획
- 테스트: 02:56 → 03:02 · 04:19 → 04:32 · 먼 시각 0 · 주말 0 · 실제 crons 값
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
