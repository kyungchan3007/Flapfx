# PRD: 무엇을 · 왜

## 문제
- main 반영 PR #448 의 전체 e2e 에서 5개 실패.
- 원인: 0366 이 화면 문장 · 테스트를 develop PR(e2e 없음)로만 넣어 main 전체 e2e 에서 처음 드러남.

## 목표
- 실패 5개를 고쳐 main 반영 PR #448 전체 e2e 통과.
- 이어서 0378 의 main 반영 마무리.

## 비목표
- 화면 동작 새로 바꾸기(코드가 원인일 때만 builder 가 고침).

## 애매한 곳
- currency-chips:192 · calc-design:70 원인: 받은 값을 로컬에서 확인한 뒤 테스트 또는 코드로 정함.
- 자료 때문인 디자인 테스트 실패는 디자인 테스트 목록으로 미룸(verdict.md).

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] develop 머지 뒤 main 반영 PR #448 전체 e2e 통과
