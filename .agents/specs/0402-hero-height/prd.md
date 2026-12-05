# PRD: 무엇을 · 왜

## 문제
- main 반영 PR #478 재실행에서 home-carousel.spec.ts:502 실패
  - 390px 에서 글꼴 로딩 뒤 hero 높이 48px 증가
- 글꼴 로딩으로 hero 높이가 바뀌면 안 된다는 사용자 규칙 위반 · 화면 버그로 판정

## 목표
- 글꼴이 바뀌어도 hero 높이가 같도록 화면 수정
- develop 머지 뒤 #478 재실행

## 비목표
- 테스트 기준 완화
- 지금 글꼴 로딩 뒤 모습 변경
- 다른 흔들림 테스트 수정 · main 머지(claude-desktop 몫)

## 애매한 곳
- 기록 없음

## 완료 기준
- [ ] PR 최신 커밋 CI gate PASS → develop 머지 → #478 재실행
