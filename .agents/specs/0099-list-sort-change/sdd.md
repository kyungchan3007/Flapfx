# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `sort.ts` 순수 함수: 변화율 없는 통화는 뒤로
- 변화율을 못 받으면 정렬 단추 숨김
- 즐겨찾기 맨 위는 기본 정렬일 때만
- 목록 링크에 min-w-0 · 이름 truncate

## 파일 계획
- apps/web/src/features/currencies/sort.ts
- apps/web/src/features/currencies/sort.test.ts
- apps/web/src/features/currencies/currency-list.tsx
- apps/web/src/features/currencies/browse-layout.tsx
- apps/web/src/app/currencies/**
- .agents/specs/0099-list-sort-change/**

## 위험
- 기록 없음

## 검증 계획
- sort 단위 테스트
- 로컬 빌드 1280 · 375 화면
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 숫자를 더한 뒤 좁은 칸 줄바꿈을 화면에서 발견해 min-w-0 · 말줄임 추가
