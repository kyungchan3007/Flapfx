# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 데이터 파일 맨 위에 2026-12-16 항목 하나 추가
- 목록을 그대로 확인하는 기존 테스트 기대값에 같은 항목 추가

## 파일 계획
- apps/web/src/features/updates/updates.ts
- apps/web/src/features/updates/updates.test.ts
- .agents/specs/0600-updates-1217/**

## 계획 밖 변경 이유

## 위험
- 없음 (문구 데이터만 · 화면 구조 그대로)

## 검증 계획
- 작업 종류: 보이는 값 · 문구 → 새 테스트 없음 · 기존 목록 테스트 기대값만 갱신
- 테스트 위치: 단위 (updates.test.ts)
- 변경 기록(.changeset): 문구 데이터 추가라 넣지 않음

## 허점
- 운영 반영 때 업데이트 내역을 함께 확인하는 단계가 없어 하루 빠짐
