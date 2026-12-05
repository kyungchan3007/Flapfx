# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- store 에 최근 30일 공식 통화 목록 조회 추가
- collect 의 예비 경로에서 그 목록으로 거름 · 목록이 비면 거르지 않음
- 도메인 문서 FX-09 추가

## 파일 계획
- apps/api/src/features/fx/collect.ts
- apps/api/src/features/fx/collect.test.ts
- apps/api/src/features/fx/store.ts
- docs/domain/fx.md
- .agents/specs/0098-fallback-known-currencies/**

## 위험
- 기록 없음

## 검증 계획
- collect 단위 테스트
- 로컬 Worker 에서 예비 수집 실행 (공식 줄 있음 · 없음)
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
