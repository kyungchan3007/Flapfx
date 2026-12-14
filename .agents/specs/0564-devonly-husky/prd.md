# PRD: 무엇을 · 왜

## 문제
- 운영 반영 브랜치를 만들 때 develop 전용으로 빼는 목록에 커밋 훅 폴더(.husky/)가 없음
- 그래서 develop 의 훅 변경(오늘 0562 토큰 기록 검사)이 main 으로 따라갈 수 있음
- 커밋 훅은 운영과 무관해 main 에 필요 없음

## 목표
- 반영 브랜치에서 .husky/ 를 develop 전용으로 다룸
  - main 에 이미 있는 훅 파일은 main 판으로 되돌림 (지우지 않음)
  - develop 에만 있는 훅 파일은 빠짐

## 비목표
- 검사 스크립트(.agents/scripts/token-record-check*)를 빼기 (main 에 그대로 가도 됨)
- 반영 절차의 다른 부분
- main 반영 PR (claude-desktop)

## 애매한 곳
- 기록 없음

## 완료 기준
- [ ] DEV_ONLY_PATHS 에 ".husky/"
- [ ] .husky/ 아래 파일이 develop 전용으로 판정됨 · main 에 있으면 main 판으로 · 없으면 빠짐
- [ ] bash .agents/checks.sh PASS · harness-approved (사람)
