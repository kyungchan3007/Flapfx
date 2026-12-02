# 계획

## 무엇을 · 왜
- 0429 · 0430 main 반영 브랜치의 gate e2e 판정이 "필요". 원인은 `apps/web/playwright.responsive.config.ts` 가 0430 에서 더한 `apps/*/e2e-responsive/` 밖이라서.
- 이 설정 파일은 운영 사이트 대상 `test:responsive` 전용이라 gate e2e 와 무관. e2e 불필요 목록에 `apps/*/playwright.responsive.config.ts` 를 더함.
- 작업 종류: 판정 목록 한 줄 + 단위 테스트. e2e 없음.

## 나누기 (test 먼저 → builder → test 확인)
- test: `.agents/scripts/lockfile-impact.test.mjs`(0430 테스트 옆)
  - `apps/web/playwright.responsive.config.ts` 만 → 불필요
  - `apps/web/playwright.config.ts` → 지금처럼 필요
  - 경계: `apps/web/src/playwright.responsive.config.ts` 같은 다른 깊이 · 이름이 비슷한 파일은 필요
- builder: `.agents/scripts/quiet-paths.mjs` 에 `apps/<앱 이름>/playwright.responsive.config.ts` (0430 의 RESPONSIVE_DIR 옆)

## 애매한 곳
- 머지: 작업서 · 전달문은 "gate 통과 즉시 develop 머지". 0430 은 claude-desktop 이 gate 통과 뒤 머지함. 이번 세션 지시대로 lead 는 "머지해" 뒤에만 머지. (확인됨: 사용자 세션 지시)
- e2e-needed(예전 방식 판정)도 같은 목록을 쓰므로 함께 불필요가 됨. (확인됨: quiet-paths.mjs 주석 · 0428)

## 파일 계획
- .agents/scripts/quiet-paths.mjs
- .agents/scripts/lockfile-impact.test.mjs
- .agents/specs/0431-responsive-config-quiet/**
- .agents/orchestration/TASKS.md

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · harness-approved 라벨 뒤 새로 돈 gate)
- [ ] develop 머지 뒤 claude-desktop 이 release 브랜치에 cherry-pick · main PR 이 e2e 없이 판정되는지

## 허점
- 0430 계획 때 설정 파일(`playwright.responsive.config.ts`)이 폴더 밖이라는 점을 놓침. lead 가 0430 gate 기록에서 봤으나 main PR 까지 미룸.
