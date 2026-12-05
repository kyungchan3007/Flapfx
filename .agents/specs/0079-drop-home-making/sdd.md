# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- home.tsx 에서 장면 제거 · page.tsx 에서 `/tasks` 요청 제거
- docs/design.md 홈 장면 목록 갱신

## 파일 계획
- apps/web/src/features/home/home.tsx
- apps/web/src/app/page.tsx
- docs/design.md
- .agents/specs/0079-drop-home-making/**

## 위험
- 당시 D1 읽기 한도 초과로 API 500 · 운영 빌드 중단 상태 (작업 0078)

## 검증 계획
- 타입 검사 · 린트 · `bash .agents/checks.sh`
- 운영 빌드 재개 뒤 홈 확인

## 계획과 달라진 점
- 로컬 빌드 생략, 타입 검사 · 린트로 대신 확인
