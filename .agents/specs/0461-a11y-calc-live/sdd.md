# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 요약 글 만들기는 calc-copy.ts 같은 순수 함수
- 상태는 use-calc-form.ts · tsx 에 로직 없음
- 숨은 알림: sr-only · aria-live polite · aria-atomic

## 파일 계획
- apps/web/src/features/import-calc/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0461-a11y-calc-live/**
- .agents/orchestration/TASKS.md

## 위험
- 실제 낭독기 동작은 자동 테스트로 확인 못 함

## 검증 계획
- 구현 전 단위 · e2e 실패 확인 → 구현 뒤 통과
- 다른 calc spec 은 CI

## 계획과 달라진 점
- 기록 없음
