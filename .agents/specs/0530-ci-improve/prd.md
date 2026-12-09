# PRD: 무엇을 · 왜

## 문제 · 목표
- checks.yml 만 concurrency 없음
  - 같은 PR 에 연달아 푸시하면 앞 실행 · 새 실행이 함께 돎
- e2e 실패 원인을 볼 자료 없음
  - playwright trace "off" · 샤드 blob 만 3일 보관 · 사람이 볼 HTML 리포트 없음
- 10개 job 에 라벨 조건 반복 · 실행 경로에서 안 쓰는 stop-gate.mjs 남음
- 목표: 판정 결과(어떤 PR 에서 무엇이 도는지)는 그대로 두고 낭비 · 원인 찾기 · 읽기 쉬움만 보완
- 이슈 #724 (#711 하위)

## 애매한 곳
- harness-approved 라벨은 앞 실행을 취소함 · 취소된 job 은 재사용 못 해 전부 다시 돎 (확인됨: 작업서 "알고 정할 것" · 판정은 맞음)
- 빌드 산출물 공유는 하지 않음 (확인됨: 작업서 4번 · 샤드 동시 빌드가 더 빠름 · develop-e2e 끝 시각은 storybook-full 이 정함)
- SKIP_E2E 는 쓰이고 있어 그대로 둠 (확인됨: 작업서)
- 보호 파일: .github/workflows/** → 사람 승인(harness-approved) 필요 · playwright.config.ts 는 보호 목록에 없음

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 gate)
- [ ] develop 대상 PR · main 대상 PR · main push · develop push 네 경우에 도는 job 이 바뀌기 전과 같음
- [ ] 종류 라벨을 달면 job 이 모두 건너뛰고 진행 중 검사는 취소되지 않음 · harness-approved 를 달면 지금처럼 돎
- [ ] 같은 PR 에 두 번 연달아 push 하면 앞 실행 취소 · 취소된 실행에서 e2e-merge 안 돎
- [ ] 일부러 e2e 하나를 실패시킨 PR 에서 HTML 리포트(trace 포함) artifact 올라감 · 확인 뒤 그 PR 닫음
- [ ] develop-e2e 실패 텔레그램에 리포트 artifact 주소
- [ ] 바뀐 점과 확인 결과를 trace 에 기록
