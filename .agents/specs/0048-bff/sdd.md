# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 로직은 `apps/web/src/bff/proxy.ts` (테스트) · `functions/bff/[[path]].ts` 는 얇은 호출만
- 허용 목록: `GET` · `activity` · `fx` · `signal` · `prices/levels`
- 캐시: 작업 기록 3초 · 환율 · 신호 · 물가 5분 · 실패는 캐시 안 함 · 머리글 안 넘김

## 파일 계획
- wrangler.jsonc
- functions/**
- apps/web/src/bff/**
- docs/architecture.md
- docs/design.md
- tsconfig.json

## 위험
- functions/ 얇은 파일은 타입 검사 밖 (미리보기 배포 실패로 확인)
- 보호 파일 변경 (사용자 결정으로 승인)

## 검증 계획
- proxy 테스트 7개
- 로컬 `wrangler pages dev` + 로컬 API · PR 미리보기 배포 확인
- Lighthouse 모바일 측정
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
