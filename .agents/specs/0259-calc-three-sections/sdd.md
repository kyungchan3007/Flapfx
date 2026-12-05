# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- calc-form.tsx 를 구역 세 개로 나누고 세로로 쌓아 space-between(최소 20px)으로 남는 높이 분배
- builder(구현)와 test(새 조건 테스트)를 나란히 진행
- 0256 의 calc-gap 64px 테스트는 사용자가 조건을 바꿔 새 조건으로 교체(표시 없는 기능 테스트)
- 화면 파일만이라 디자인 PR(`design` 라벨) · 두 사람 커밋이 모두 올라온 뒤 PR 열기

## 파일 계획
- apps/web/src/features/import-calc/components/calc-form.tsx
- apps/web/e2e/calc-gap.spec.ts · apps/web/e2e/** · apps/web/src/**/*.test.ts(x) (test)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0259-calc-three-sections/** · .agents/orchestration/TASKS.md

## 위험
- 구역 제목이 제목 구조 테스트에 걸릴 수 있음

## 검증 계획
- e2e: 네 간격 같음(±1) · 선택지 사이 8px · 두 카드 아래 선 같음 · 제목 구조 · 접근성 이름
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
