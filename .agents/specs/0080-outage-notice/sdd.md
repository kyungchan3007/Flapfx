# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `outage.ts` 값 · `outage-notice.tsx`: 빌드 때 이미 지난 시각이면 HTML 에 없음 · 연 채로 지나면 브라우저가 숨김
- 운영 빌드가 멈춘 상태(작업 0078)라 이번 한 번은 로컬 빌드를 `wrangler pages deploy` 로 직접 배포
- `recover-2026-10-30.yml`: API 200 대기 → deploy-api(마이그레이션 0004 · 0005) → rebuild-site → "자료 없음" 검사
  - 00:10 · 00:40 · 01:20 · 02:15 UTC · 정상이거나 다른 날짜면 건너뜀

## 파일 계획
- apps/web/src/shared/outage-notice.tsx
- apps/web/src/shared/outage.ts
- apps/web/src/app/layout.tsx
- .github/workflows/recover-2026-10-30.yml
- .agents/specs/0080-outage-notice/**

## 위험
- GitHub 예약 지연 가능 → 여러 시각에 걸어 둠

## 검증 계획
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`
- 운영 안내 줄 확인 · 다음 날 복구 결과 확인

## 계획과 달라진 점
- 예약이 늦어 복구는 손으로 실행 (작업 0082)
- 서버 layout 이 "use client" 파일의 함수를 불러 빌드가 깨진 채 머지 → 작업 0081 에서 수정
