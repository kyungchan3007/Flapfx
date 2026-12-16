# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 데이터 파일 맨 위에 2026-12-16 항목 하나 추가
- 목록을 그대로 확인하는 기존 테스트 기대값에 같은 항목 추가

## 파일 계획
- apps/web/src/features/updates/updates.ts
- apps/web/src/features/updates/updates.test.ts
- storybook/web/stories/updates/updates.stories.tsx (줄 · 날짜 개수를 목록에서 셈)
- .agents/specs/0600-updates-1217/**
- .changeset/airfare-latest-query-0599.md (운영 버전으로 소비)
- apps/api/package.json · apps/api/CHANGELOG.md (@hav/api 1.6.1)
- package-lock.json (apps/api 버전 줄만 · 보호 파일 · 사람 승인 필요)

## 계획 밖 변경 이유
- 운영 반영 전에 쌓인 변경 기록(작업 0599 api patch)으로 운영 버전을 올림 · 작업 0598 과 같은 방식

## 위험
- 없음 (문구 데이터만 · 화면 구조 그대로)

## 검증 계획
- 작업 종류: 보이는 값 · 문구 → 새 테스트 없음 · 기존 목록 테스트 기대값만 갱신
- 테스트 위치: 단위 (updates.test.ts)
- 변경 기록(.changeset): 문구 데이터 추가라 넣지 않음

## 허점
- 운영 반영 때 업데이트 내역을 함께 확인하는 단계가 없어 하루 빠짐
- 스토리가 날짜 · 줄 개수를 숫자로 적어 항목을 더할 때마다 깨짐 → 목록(UPDATES)에서 세도록 바꿈
