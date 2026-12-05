# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0278 과 같은 옮김 규칙으로 대상 쪽 값만 10 · 14 · 24 단계로 교체 · 토큰 값은 그대로
- 디자인 PR(design 라벨)

## 파일 계획
- apps/web/src/features/{currencies,import-calc}/**
- apps/web/e2e/** · **/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0280-radius-six-3/** · .agents/orchestration/TASKS.md

## 위험
- 직구 결과 카드 크기 변화로 밀림 발생 가능

## 검증 계획
- 로컬 e2e · @design 깨진 개수 보고 · CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
