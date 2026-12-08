# PRD: 무엇을 · 왜

## 문제 · 목표
- 작업 0510(PR #690)이 빈 spec 을 지운 뒤 develop 대상 PR 의 gate 가 두 곳에서 늘 실패함
  - harness 단계: `.agents/scripts/e2e-args.test.mjs` 의 "spec 이름과 함께" 검사가 지워진 `back-to-top.spec.ts` 를 이름으로 씀 → e2e.mjs 가 그 spec 을 어느 앱에서도 못 찾아 playwright 를 부르지 않음 → 기대값과 다름
  - build-e2e 단계: `apps/admin/e2e/` 에 spec 이 하나도 남지 않음 → `scripts/e2e.mjs` 가 어드민을 "전체"로 돌림 → playwright "No tests found" 로 1 → FAIL
- develop push 검사는 이 두 길을 타지 않아 통과했고, #690 은 gate 실패 상태로 머지됨
- 목표: develop 대상 PR 의 gate 가 다시 통과하게 함 (지금 막힌 PR #691 · 작업 0511 포함)

## 애매한 곳
- 어드민 e2e 를 CI 에서 빼는 결정은 사용자 몫 → 이번에는 빼지 않고 "spec 이 없는 앱은 건너뜀"만 함 (가정 · 12-07 "어드민 e2e 없음" 기록과 맞음)
- 하네스 테스트 파일은 보호 파일(`.agents/scripts/**`) → PR 에 사람 승인 필요

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 gate COMPLETED + SUCCESS)
- [ ] spec 파일이 하나도 없는 앱은 e2e.mjs 가 건너뛰고 실패로 치지 않음
- [ ] spec 이 있는 앱의 동작(전체 · 고른 spec · 플래그 전달)은 그대로
- [ ] e2e-args 하네스 테스트가 지금 있는 spec 이름을 씀 · 빈 앱 건너뜀 검사 하나 더함
