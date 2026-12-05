# Plan — 작업 0410 (Quick)

> 작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

## 무엇을
#487 run 46295151834 에서 1차 시도에 실패한 운영 e2e 두 곳의 테스트 경합을 고친다. 화면은 바꾸지 않는다.

## 원인 (test)
- flights-chart.spec.ts:153: 서버가 그린 첫 그림이 이미 data-state=done 이라 하이드레이션 전에 대기가 통과. 하이드레이션이 늦으면 그래프가 처음 모양으로 돌아갔다 다시 재생(설계된 동작)해 "다시 숨음"으로 잡힘. CPU 8배 느리게 6/6 재현 → 고친 뒤 0/6.
- prices-route.spec.ts:102: 목록 줄 확인과 값 읽기가 두 번의 별도 읽기라 그 사이 배치가 바뀌면 다른 글이 읽힘.
- 근거: 첫 통과 실행(d70c9496)과 develop 끝 사이 웹 · 공용 패키지 · API 소스 변경 0.

## 파일 계획
- apps/web/e2e/{flights-chart,prices-route}.spec.ts
- .agents/specs/0410-web-e2e-race/** · .agents/orchestration/TASKS.md

## 완료 기준
- [ ] PR 최신 커밋 gate PASS
