# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 환율: 공개 API · 워크플로 결과로만 확인
- 새벽 수집: lead 가 돌린 실행 세 개(gsc-sync · ig-insights · ga4-sync)의 결과를 gh 실행 기록으로 확인
- 작업 종류 ①(자료 기록): 새 테스트 없음

## 파일 계획
- docs/data-health.md

## 위험
- GA4 가 전날처럼 0줄일 가능성: 숫자를 지어내지 않고 받은 그대로 기록

## 검증 계획
- CI gate

## 계획과 달라진 점
- 기록 없음
