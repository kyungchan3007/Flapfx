# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 두 hero 입력칸의 안내 글 · aria-label 을 고정 짧은 문구로 바꿈
- 첫 HTML 부터 짧은 문구라 깜빡임 없음

## 파일 계획
- apps/web/src/features/home/dec-sea/**
- apps/web/src/features/home/hero/**
- apps/web/src/features/home/timing/hero-guide.ts
- .changeset/*.md
- apps/web/e2e/**
- .agents/e2e-map.json
- .agents/specs/0441-narrow-placeholder/**
- .agents/orchestration/TASKS.md

## 위험
- 문구 변경으로 기존 hero e2e 기대값 불일치

## 검증 계획
- home-placeholder e2e: 320~1600 잘림 없음 · 안내 글 = aria-label
- hero 높이 전후 비교 · CI gate

## 계획과 달라진 점
- 처음엔 좁은 폭에서만 짧은 문구(container query 안)
- CSS 로 안내 글을 바꿀 수 없어 잘릴 때만 바꾸는 훅(`use-fit-placeholder.ts`)으로 구현 · 폴더당 훅 4개 규칙으로 hero/ask 로 옮김
- 첫 그림 뒤 깜빡임이 확인되어 사용자 결정으로 훅을 지우고 모든 폭 고정 짧은 문구로 바꿈
