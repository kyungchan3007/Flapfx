# PRD: 무엇을 · 왜

## 문제
- /budget · /flights · 예산별 주소(/budget/50 등)의 봇 방문이 기록되지 않음
  - 사이트 Worker 를 먼저 지나는 경로 목록에 없어 방문 기록 코드가 불리지 않음
  - 페이지를 만들 때 목록에 넣는 것을 놓침
- 검색 · AI 봇이 새 페이지를 찾아오는지 알 수 없음

## 목표
- Worker 를 먼저 지나는 경로에 /flights · /budget · /budget/* 추가
- 두 목록(wrangler.jsonc · worker/routes.ts) 같게

## 비목표
- 다른 경로 · 설정 바꾸기
- /prices/* 등 다른 빠진 경로 (따로 확인)
- 운영 반영 (claude-desktop)

## 애매한 곳
- 넣는 자리: /calc 다음 · 기존 경로끼리 순서는 그대로

## 완료 기준
- [ ] 두 목록에 세 경로 · 서로 같음 (routes.test.ts)
- [ ] /flights · /budget · /budget/100 요청이 Worker 를 먼저 지남
- [ ] bash .agents/checks.sh PASS · harness-approved (사람)
