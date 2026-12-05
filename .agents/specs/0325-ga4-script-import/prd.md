# PRD: 무엇을 · 왜

## 문제
- 작업 0324 main 반영 뒤 GA4 수집 워크플로 첫 실행의 "GA4 → SQL" 단계 실패
- 원인: node 로 바로 도는 ga4-sync 스크립트가 따라가는 파일 중 `@hav/shared/date` 가 `./kst` 를 확장자 없이 가져와 모듈을 찾지 못함
- 작업 0318(IndexNow)과 같은 종류의 실수가 두 번째

## 목표
- ga4-sync 스크립트가 node 로 바로 돌도록 report.ts 수정
- node 로 바로 도는 스크립트 세 개(ga4-sync · ig-insights · gsc-sync)의 가져오기를 검사하는 테스트로 재발 방지

## 비목표
- 수집 내용 · 저장 형식 변경
- 운영 사이트 화면 변경(변경 기록 없음)

## 애매한 곳
- 없음

## 완료 기준
- `bash .agents/checks.sh` PASS
- main 반영 뒤 ga4-sync 워크플로 성공 · D1 에 행 저장
- 사용자 결정: 승인 · 작업 끝나면 머지까지 진행
