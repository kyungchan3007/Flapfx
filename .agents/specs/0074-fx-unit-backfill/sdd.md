# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0003 마이그레이션: 예비 출처 · 엔 · 루피아 · 1 단위 줄만 UPDATE
- deploy-api 의 migrations apply 로 운영 반영

## 파일 계획
- apps/api/drizzle/migrations/0003_fx_unit_backfill.sql
- apps/api/drizzle/migrations/meta/_journal.json
- apps/api/drizzle/migrations/meta/0003_snapshot.json
- docs/domain/fx.md
- .agents/specs/0074-fx-unit-backfill/**

## 위험
- 마이그레이션 실패 시 API 배포 중단 · 로컬 D1 에서 먼저 실행

## 검증 계획
- 로컬 D1 에 시험 줄을 넣어 엔만 바뀌고 달러는 그대로인지 확인 뒤 삭제
- `ALLOW_PROTECTED=1 bash .agents/checks.sh` · 배포 뒤 운영 DB 조회

## 계획과 달라진 점
- 기록 없음
