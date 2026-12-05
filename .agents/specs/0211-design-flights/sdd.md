# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 이름표 배치 함수에 피할 칸(avoid) 추가 · 비행기 칸을 피함
- 문장 함수에서 같은 달 합치기

## 파일 계획
- apps/web/src/features/travel-price/**
- packages/ui/src/components/data/** (이름표가 공통 그래프 부품이면)
- apps/web/e2e/**
- .agents/specs/0211-design-flights/**
- .agents/orchestration/TASKS.md

## 위험
- 이름표를 옮기면 다른 라벨과 겹칠 수 있음

## 검증 계획
- 단위 (문장 · 배치) · e2e · 미리보기 1280 · 390

## 계획과 달라진 점
- packages/ui/src/lib/extreme-labels.ts · extreme-labels.test.ts: 피할 칸 기능 추가 (파일 계획에는 components/data/** 만 있었음)
