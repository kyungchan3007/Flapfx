# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- geo 커밋을 cherry-pick 해 결과 JSON 추가
- 작업표의 흔들리는 e2e 후보 줄 갱신

## 파일 계획
- apps/api/data/geo-answers/2026-11-23.json
- .agents/specs/0315-geo-measure-1123/**
- .agents/orchestration/TASKS.md

## 위험
- 기록 없음

## 검증 계획
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- geo 가 커밋에 붙인 작업 번호(0314)가 data 작업과 겹쳐 lead 가 cherry-pick 하며 0315 로 고침
