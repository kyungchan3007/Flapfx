# PRD: 무엇을 · 왜

## 문제
- main 반영 PR #487 운영 e2e 1차 시도에서 두 곳 실패 · 재시도 통과
  - flights-chart.spec.ts:153 · prices-route.spec.ts:102

## 목표
- 두 테스트의 경합을 고쳐 안정화

## 비목표
- 화면 변경

## 애매한 곳
- 기록 없음

## 완료 기준
- [ ] PR 최신 커밋 gate PASS
