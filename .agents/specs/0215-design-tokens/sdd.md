# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- tokens.css 에 같은 값의 토큰 정의 후 사용처 교체
- 필요하면 packages/ui/src/lib 에 TS 색 상수

## 파일 계획
- packages/ui/src/tokens.css
- packages/ui/src/lib/** (TS 색 상수가 필요하면)
- packages/ui/src/components/**
- apps/web/src/features/**
- apps/web/src/shared/*.test.ts
- apps/web/e2e/**
- .agents/specs/0215-design-tokens/**
- .agents/orchestration/TASKS.md

## 위험
- 인트로 켠 홈은 3D 라 캡처 비교가 어려움: 장면을 기다려 비교

## 검증 계획
- 검사 테스트 · 운영과 캡처 픽셀 비교

## 계획과 달라진 점
- 기록 없음
