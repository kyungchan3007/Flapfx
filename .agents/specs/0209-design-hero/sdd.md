# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- photo-header.tsx 덮개 그라데이션을 휴대폰에서 아래쪽만
- emph.tsx 표시줄 폭을 글자 상자에 맞춤

## 파일 계획
- apps/web/src/features/home/**
- packages/ui/src/components/layout/photo-header.tsx
- packages/ui/src/components/text/emph.tsx
- apps/web/e2e/**
- .agents/specs/0209-design-hero/**
- .agents/orchestration/TASKS.md

## 위험
- 공통 부품 변경이 다른 화면에 번짐

## 검증 계획
- e2e (표시줄 위치) · 대비 검사 · 미리보기 1280 · 390

## 계획과 달라진 점
- 정정(11-18): 기본 나라 사진 항목을 빼고 이미 만든 부분(headerPhoto · boardCountry · lowestCountry · 기본 나라 사진)을 되돌림
