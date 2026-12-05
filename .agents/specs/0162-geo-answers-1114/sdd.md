# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- lead 가 geo 에 큐 작업으로 측정 · 조사를 넘기고 결과를 검토해 통합
- 결과 파일 형식은 2026-11-13.json · docs/geo-measurement.md 기준

## 파일 계획
- apps/api/data/geo-answers/2026-11-14.json
- .agents/specs/0162-geo-answers-1114/**
- .agents/orchestration/TASKS.md

## 위험
- spec:new 가 main 기준 번호라 열린 PR(#175 · 0161)과 겹침

## 검증 계획
- 결과 파일 검증(게이트) · #157 댓글 확인 · 머지 뒤 /geo 확인

## 계획과 달라진 점
- 작업 번호 0161 → 0162 (손으로 변경)
