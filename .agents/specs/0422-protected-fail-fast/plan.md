# 계획

## 무엇을 · 왜
- 게이트에서 보호 파일 검사가 실패하면(사람 승인 `harness-approved` 없음) build · test:e2e 같은 긴 단계를 돌리지 않고 바로 건너뛴다. 작업 기록 실패 때 이미 하던 방식(작업 0243)을 보호 파일에도 넓힌다.
- 12-02 Dependabot PR #523 · #524 는 보호 파일 검사에서 실패가 정해졌는데도 main 대상 전체 e2e 를 끝까지 돌려 각각 약 41분을 썼다. 라벨을 붙인 뒤 다시 도는 게이트에서만 긴 단계가 의미가 있다.
- 짧은 단계(typecheck · lint · test · 하네스 검사)는 그대로 돌려 결과를 보여 준다. 판정(FAIL)은 바뀌지 않는다.

## 애매한 곳
- 없음 (확인됨: 사용자 결정 · 2번 안)

## 파일 계획
- .agents/checks.sh
- .agents/specs/0422-protected-fail-fast/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- 없음

## 완료 기준
- [ ] 사용자가 harness-approved 라벨을 단 뒤 PR CI gate 통과
- [ ] develop 머지

## 허점
- 보호 파일 실패를 알면서 긴 단계를 돌리던 낭비를 41분 × 2번 겪은 뒤에야 막음. 실패가 정해지는 검사는 긴 단계 앞에 두고 실패 시 건너뛰는 원칙을 verdict 에 함께 적을지 다음에 정함.
