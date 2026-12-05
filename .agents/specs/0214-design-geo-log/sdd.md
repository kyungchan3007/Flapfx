# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 시안 파일(로컬 .tmp)의 배치 · 크기 · 문구를 따름
- features/geo · features/log 안에서 카드 · 막대 부품 구성

## 파일 계획
- apps/web/src/features/geo/**
- apps/web/src/features/log/**
- packages/ui/src/components/data/** (막대 부품을 공통으로 둘 때)
- apps/web/e2e/**
- .agents/specs/0214-design-geo-log/**
- .agents/orchestration/TASKS.md

## 위험
- 페이지 전체 높이는 카드 격자만큼 줄지 않을 수 있음 (위 구간은 그대로라서)

## 검증 계획
- e2e 두 폭 · 미리보기 시안 비교

## 계획과 달라진 점
- apps/web/src/shared/site-story.test.ts: 예전 상자 없는 디자인 기준 검사를 흰 카드 기준으로 갱신 (그림자 · 테두리 · 바다 띠 금지는 유지)
