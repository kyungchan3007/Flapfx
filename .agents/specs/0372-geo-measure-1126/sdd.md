# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- geo 가 질문별로 AI 답변을 찾아 결과 JSON 작성 · PR.
- #157 에 전날과 비교한 조사 댓글.

## 파일 계획
- apps/api/data/geo-answers/2026-11-26.json
- .agents/specs/0372-geo-measure-1126/**

## 위험
- 확인하지 못한 인용을 found · cited 로 적으면 측정이 부풀려짐.

## 검증 계획
- bash .agents/checks.sh PASS(자료 형식 검사 포함).

## 계획과 달라진 점
- 기록 없음
