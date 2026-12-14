# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- geo 가 세션 웹 검색으로 질문마다 found · cited 기록 · 2026-12-12.json 과 같은 형식 (edition 3)
- 0558 이 develop 에 머지된 뒤 develop 위로 rebase 해 PR

## 파일 계획
- apps/api/data/geo-answers/2026-12-14.json
- .agents/specs/0559-geo-1214/**

## 위험
- 0558 머지 전 JSON 머지 시 g30 · b22 를 질문 목록에서 못 찾음 → 순서 지킴
- 검색 결과에 없는 노출을 지어내는 것 → 본 것만 true

## 검증 계획
- CI gate · 머지 뒤 geo-ask 워크플로 결과는 운영 반영 때 확인 (운영 반영은 사용자)

## 허점
- 기록 없음
