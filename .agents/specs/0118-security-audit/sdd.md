# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 워크플로가 npm audit JSON 을 audit-report.mjs 로 판정 · 이슈 열기/닫기
- 판정 스크립트는 harness.test.mjs 로 테스트

## 파일 계획
- .github/workflows/security-audit.yml (보호 파일 · harness-approved)
- .agents/scripts/audit-report.mjs · harness.test.mjs (보호 파일)
- apps/web/src/features/log/patch-log.tsx
- docs/domain/build-log.md · README.md
- .agents/specs/0118-security-audit/**

## 위험
- 보호 파일 변경이라 사람 승인 필요
- GitHub 예약 지연

## 검증 계획
- harness.test.mjs
- 머지 뒤 워크플로 수동 실행

## 계획과 달라진 점
- 기록 없음
