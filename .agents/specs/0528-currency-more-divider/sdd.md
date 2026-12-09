# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- currency-more.tsx 목록 li 에 `border-b border-line` · Link 의 className 에서 `border-b border-line` 제거
  - 밑줄 1px 이 Link 에서 li 로 옮겨 갈 뿐이라 줄 높이 그대로
- 작업 종류 ②(선 위치) · 새 테스트 없음 · 바뀐 스토리 있으면 그 파일만

## 파일 계획
- apps/web/src/features/currencies/more/currency-more.tsx
- .changeset/*.md (새 파일 하나 · "@hav/web": patch)
- .agents/specs/0528-currency-more-divider/**

## 계획 밖 변경 이유

## 위험
- 밑줄을 줄 테두리로 찾는 테스트 · 스토리가 있으면 실패 → test 가 그 파일만 맞춤

## 검증 계획
- builder: 타입 검사 · 바꾼 파일 lint (git 훅)
- test: 관련 스토리 · e2e 가 있으면 그 파일만 로컬 · CI gate

## 허점
-
