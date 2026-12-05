# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- wrangler.jsonc 와 index.ts 의 예약 문자열 교체 · 점검판 회차 목록도 같은 문자열로
- cron-window.mjs 판정을 Cloudflare 요일 규칙으로 변경 · 숫자 요일 금지 테스트 추가

## 파일 계획
- apps/api/wrangler.jsonc
- apps/api/src/index.ts
- apps/api/src/cron-window.test.ts
- apps/api/scripts/cron-window.mjs
- apps/api/src/features/status/status.ts
- apps/api/src/features/status/status.test.ts
- .agents/specs/0138-cron-weekday/**

## 위험
- 같은 누락이 두 번 날 때까지 원인을 "배포 직후" 로 잘못 짚음 · 실제 요일은 대시보드의 다음 실행 시각으로 확인 가능했음

## 검증 계획
- cron-window.test.ts · status.test.ts
- 배포 뒤 대시보드 표시 · 다음 금요일 예약 기록 확인

## 계획과 달라진 점
- 기록 없음
