# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 항목별 기준은 같은 폴더 handoff.md
- 예산 카드 위치 · 노선 간격: 값 고정 대신 "겹치지 않음 · 간격 0 보다 큼"
- 나라 더 보기: 새 조건(편 상태 한 목록 · 접기는 목록 끝 왼쪽)에 맞추고 "접기 버튼이 보이고 눌림"은 유지
- 통화 목록 알약 · 형광펜 띠 높이 · 물건 값 안내 간격: 새 모양에 맞추거나 느슨하게 · 오류가 떠도 입력 칸 높이 그대로는 유지
- test 가 전부 담당

## 파일 계획
- apps/web/src/shared/prices-title.test.ts
- apps/web/src/shared/redesign-foundation.test.ts
- apps/web/src/shared/number-emphasis.test.ts
- apps/web/e2e/prices-redesign.spec.ts
- apps/web/e2e/prices-route.spec.ts
- apps/web/e2e/detail-design.spec.ts
- apps/web/e2e/calc-gap.spec.ts
- apps/web/e2e/**
- apps/web/src/**/*.test.ts
- packages/ui/src/**/*.test.tsx
- docs/design-tests-pending.md
- .agents/orchestration/TASKS.md

## 위험
- develop CI 는 넓은 화면만 돌아 휴대폰 문제는 main 반영 PR 에서 처음 드러남: 로컬에서 휴대폰도 한 번

## 검증 계획
- 로컬 넓은 화면 + 휴대폰 · 라벨 없는 로컬 게이트 · CI

## 계획과 달라진 점
- 기록 없음
