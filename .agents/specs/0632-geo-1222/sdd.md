# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 세션 웹 검색으로 질문마다 found · cited 기록 · 2026-12-15.json 과 같은 형식 (edition 3)

## 파일 계획
- apps/api/data/geo-answers/2026-12-22.json
- .agents/specs/0632-geo-1222/**

## 위험
- 검색 결과에 없는 노출을 지어내는 것 → 본 것만 true

## 검증 계획
- CI gate · 머지 뒤 geo-ask 워크플로 결과는 운영 반영 때 확인 (운영 반영은 사용자)

## 허점
- 기록 없음
