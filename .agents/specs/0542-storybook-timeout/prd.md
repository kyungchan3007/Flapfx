# PRD: 무엇을 · 왜

> 이슈 #748 (날짜 이슈 #730 하위) · Quick · 보호 파일(사람 승인)

## 문제 · 목표
- CI storybook 작업에 시간 제한이 없어 멈추면 기본 360분까지 기다림
- 12-10 PR #744 실행 48522565389 에서 25분 넘게 멈춤 (평소 2 ~ 6분) · 취소 뒤 다시 돌려 4분 41초에 통과
- 멈추면 15분 안에 실패로 끝나 바로 알 수 있게 (사용자 결정)

## 요구
1. .github/workflows/checks.yml storybook 작업에 timeout-minutes: 15
2. 다른 작업은 그대로

## 애매한 곳
- 15분 = 평소 최장(약 6분)의 두 배 넘게 · 느린 날도 넘지 않음 (가정)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] storybook 작업 정의에 시간 제한
