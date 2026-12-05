# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- Worker 이름 `hav-api` → `tripfx-api` (workers.dev 주소가 Worker 이름을 따름)
- API 진입점 · 테스트 · 구조 문서의 이름 · 주소 갱신

## 파일 계획
- apps/api/wrangler.jsonc
- apps/api/src/index.ts
- apps/api/src/index.test.ts
- docs/architecture.md

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)

## 검증 계획
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 기록 없음
