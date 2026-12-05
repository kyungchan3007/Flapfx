# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- features/home 안에서 간격 · 제목 스타일 · 라벨 색 조정

## 파일 계획
- apps/web/src/features/home/**
- packages/ui/src/components/data/** (그래프 라벨 받침이 공통 부품이면)
- apps/web/e2e/**
- .agents/specs/0210-design-home/**
- .agents/orchestration/TASKS.md

## 위험
- 0209 와 같은 파일 충돌

## 검증 계획
- e2e (버튼 위치 · 대비 계산) · 미리보기 1280×800 · 390

## 계획과 달라진 점
- packages/ui 는 건드리지 않음 (계획에서는 공통 그래프 부품 수정 가능성을 열어 둠)
