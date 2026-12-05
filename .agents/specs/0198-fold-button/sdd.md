# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- price-bands 버튼을 공통 알약 스타일로 교체
- 펼친 상태에서 접기 버튼을 화면 아래 sticky 로
- 접기 뒤 목록 머리로 스크롤

## 파일 계획
- apps/web/src/features/travel-price/**
- apps/web/e2e/**
- .agents/specs/0198-fold-button/**
- .agents/orchestration/TASKS.md

## 위험
- sticky 버튼이 휴대폰에서 마지막 줄 글자를 가릴 수 있음

## 검증 계획
- e2e 두 폭 · 미리보기 (실제 Chrome 390 · 1366)

## 계획과 달라진 점
- 휴대폰에서 sticky 버튼이 지나가는 글자를 가리는 문제가 남아 작업 0203 에서 따로 고침
