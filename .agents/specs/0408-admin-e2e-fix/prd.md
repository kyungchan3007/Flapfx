# PRD: 무엇을 · 왜

## 문제
- main 반영 PR #487 어드민 e2e 두 묶음 실패
  - basics.spec.ts:92: /log 에 aria-current 작업실 링크 없음
  - company-nav.spec.ts:279 · :299: 휴대폰 메뉴 첫 링크 x 가 187 → 179 로 바뀜

## 목표
- 기대값 어긋남인지 실제 화면 흔들림인지 가림
- 실제 자리 변화면 화면을 고침(자리 변화 0 규칙)
- develop PR · gate · 머지 뒤 #487 재실행

## 비목표
- 테스트 완화
- main 머지 · admin fast-forward(claude-desktop 몫)

## 애매한 곳
- 기록 없음

## 완료 기준
- [ ] PR 최신 커밋 gate PASS
- [ ] 두 실패의 원인 기록
