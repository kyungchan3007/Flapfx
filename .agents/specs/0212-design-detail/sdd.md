# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- features/currencies · features/travel-price 안에서만 수정
- 통화별 표시 규칙 하나로 자릿수 통일

## 파일 계획
- apps/web/src/features/currencies/**
- apps/web/src/features/travel-price/**
- packages/ui/src/components/data/** (알약 · 카드 공통 부품이면)
- apps/web/e2e/**
- .agents/specs/0212-design-detail/**
- .agents/orchestration/TASKS.md

## 위험
- 좁은 폭에서 세 칸 글자 넘침

## 검증 계획
- 단위 · e2e · 미리보기 1280 · 390

## 계획과 달라진 점
- packages/ui 는 건드리지 않음
