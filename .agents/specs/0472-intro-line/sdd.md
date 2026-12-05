# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- intro-loading.tsx 위쪽 바탕 장에서 `border-b border-line/60` 만 삭제
- 두 장이 같은 bg-surface 라 테두리 없이도 이음매 안 보임

## 파일 계획
- apps/web/src/features/intro/loading/intro-loading.tsx
- apps/web/e2e/**
- .changeset/*.md
- .agents/specs/0472-intro-line/**
- .agents/orchestration/TASKS.md

## 위험
- 장식 선 제거뿐 · 접근성(대비 · 이름 · 키보드 · 모션 멈춤) 영향 없음

## 검증 계획
- 새 테스트 없음 (보이는 모양 변경)
- 기존 인트로 테스트 · 미리보기 스크린샷 전후 비교

## 계획과 달라진 점
- 375 폭은 인트로가 뜨지 않아(폭 700 초과에서만) 768 · 1280 으로 확인
