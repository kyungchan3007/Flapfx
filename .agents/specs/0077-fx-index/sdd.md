# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- schema.ts 에 `fx_rates_currency_date` 색인 추가 · drizzle 마이그레이션 0004 생성
- deploy-api 가 운영 D1 에 적용

## 파일 계획
- apps/api/src/db/schema.ts
- apps/api/drizzle/migrations/0004_fx_currency_date_index.sql
- apps/api/drizzle/migrations/meta/_journal.json
- apps/api/drizzle/migrations/meta/0004_snapshot.json
- .agents/specs/0077-fx-index/**

## 위험
- 보호 파일 변경 (사람 라벨 필요)
- 마이그레이션 실패 시 API 배포 중단

## 검증 계획
- 로컬 D1 적용 · 쿼리 계획에 `USING INDEX fx_rates_currency_date` 확인
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`
- 배포 뒤 운영 API 응답

## 계획과 달라진 점
- 기록 없음
