# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `questions.ts` 에 2판 목록 추가 · 1판 질문 정의는 남김
- `ask.test.ts` 로 목록 구성 · 번호 규칙 검사
- 문서에 바꾼 이유와 기준 질문으로만 이어 비교한다는 점 기록

## 파일 계획
- .agents/specs/0183-geo-questions-v2/**
- apps/api/src/features/geo/questions.ts
- apps/api/src/features/geo/ask.test.ts
- docs/geo-measurement.md

## 위험
- 1판 · 2판의 날짜별 "답에 인용" 수를 바로 비교할 수 없음: 기준 질문 6개로만 이어서 비교

## 검증 계획
- 단위 테스트 · 게이트

## 계획과 달라진 점
- 기록 없음
