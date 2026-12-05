# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 원인 1: 인트로가 닫혀도 `html { overflow: hidden }` 잠금과 5단계 휠 가로채기가 남음 (운영 재현: scrollY 0)
- 원인 2: 인트로를 띄우는 조건이 폭 700 초과뿐
- `use-intro.ts` · `use-intro-enabled.ts` 에서 닫을 때 잠금 해제 · 진입 경로 조건 추가

## 파일 계획
- .agents/specs/0186-intro-scroll/**
- apps/web/src/features/intro/hooks/use-intro.ts
- apps/web/src/features/intro/hooks/use-intro-enabled.ts
- apps/web/src/features/intro/lib/**
- apps/web/e2e/intro.spec.ts

## 위험
- 진입 경로 판정이 잘못되면 첫 방문자에게 인트로가 안 뜰 수 있음

## 검증 계획
- intro.spec.ts e2e (스크롤 · 진입 경로 · 링크 하나씩) · 미리보기 확인

## 계획과 달라진 점
- 기록 없음
