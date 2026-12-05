# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- SectionTitle 이 h2 로 그려지게 · 섹션별 제목 태그 정리
- layout.tsx 에 바로가기 링크
- packages/ui button · tabs · feedback 부품 수정 · globals.css

## 파일 계획
- packages/ui/src/**
- apps/web/src/shared/**
- apps/web/src/app/globals.css
- apps/web/src/app/layout.tsx
- apps/web/src/features/**
- apps/web/e2e/**
- .agents/specs/0213-design-a11y/**
- .agents/orchestration/TASKS.md

## 위험
- 제목 태그 변경이 글자 크기 · 간격을 바꿀 수 있음: 캡처 비교

## 검증 계획
- e2e (제목 구조 · Tab · 아이콘)
- 8개 페이지 × 1280 · 390 운영 캡처 비교

## 계획과 달라진 점
- 기록 없음
