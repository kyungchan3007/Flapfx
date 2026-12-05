# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- D1 표 `api_cache` (키 → 응답 JSON) · Hono 미들웨어 `cached()` (`db/cache.ts`)
- 키 = 배포 버전(version_metadata) | UTC 날짜 | 경로?쿼리
- 환율 · 물가 저장 시 표 전체 비움 · 200 만 저장 · 캐시 오류 시 원래대로 DB 읽기
- 대상: /fx/latest · /fx/:c/history · /signal · /signal/:c · /prices/levels

## 파일 계획
- apps/api/src/db/cache.ts
- apps/api/src/db/cache.test.ts
- apps/api/src/db/schema.ts
- apps/api/drizzle/migrations/**
- apps/api/src/env.ts
- apps/api/wrangler.jsonc
- apps/api/src/features/fx/routes.ts
- apps/api/src/features/fx/store.ts
- apps/api/src/features/signal/routes.ts
- apps/api/src/features/prices/routes.ts
- apps/api/src/features/prices/store.ts
- .agents/specs/0083-api-cache/**

## 위험
- 보호 파일(schema.ts · 마이그레이션 · wrangler.jsonc) 변경: 사용자 결정으로 승인
- 캐시 무효화 누락 시 오래된 응답

## 검증 계획
- cache 단위 테스트
- 로컬 Worker 5개 경로 miss → hit
- `ALLOW_PROTECTED=1 bash .agents/checks.sh` · 운영 `x-cache` 확인

## 계획과 달라진 점
- 기록 없음
