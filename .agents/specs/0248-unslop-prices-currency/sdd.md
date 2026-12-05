# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 세부 기준 · 비교 그림은 같은 폴더 handoff.md "항목" · "항목별 덧붙임"
- 디자인 PR 규칙(0246) 첫 적용: lead 가 design 라벨 · 바뀐 파일이 모두 화면 쪽이어야 디자인 PR 판정
- builder 는 lib · hooks · packages/shared · apps/api · 설정을 바꾸지 않음 · 꼭 필요하면 구현 전 lead 에게
- 한 항목 = 한 커밋 · test 는 기능 테스트가 깨졌을 때만 · @design 실패는 PR 본문 숫자와 docs/design-tests-pending.md 로 넘김

## 파일 계획
- apps/web/src/features/travel-price/components/**
- apps/web/src/features/currencies/components/**
- packages/ui/src/components/**
- packages/ui/src/tokens.css
- apps/web/e2e/**
- apps/web/src/**/*.test.ts
- apps/web/src/**/*.test.tsx
- packages/ui/src/**/*.test.tsx
- docs/design-tests-pending.md
- .agents/orchestration/TASKS.md

## 위험
- 0249 의 간격 항목(6번)과 같은 파일 충돌

## 검증 계획
- 기능 테스트 (CI) · 디자인 테스트는 목록으로 미룸

## 계획과 달라진 점
- 기록 없음
