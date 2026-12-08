# PRD: 무엇을 · 왜

## 문제 · 목표
- develop 에 머지된 뒤(push) 도는 검사는 build + 운영 사이트 전체 e2e 뿐
- 스토리북 · 단위 테스트(vitest)는 PR 때 바뀐 것에 걸린 범위만 돎 (고른 층 · 영향 패키지)
- main 에는 storybook/ 이 없어 main 반영 PR 에서도 스토리북이 돌지 않음
  - 0508 · 0510 에서 e2e 를 스토리 · 단위로 옮긴 확인 수백 건이 통째로 도는 때가 없음
- 목표: develop push 때 스토리북 전체 · vitest 단위 전체 · 타입 검사 · lint 전체를 e2e 조각과 나란히 돌림 · 실패는 알림만

## 애매한 곳
- 새 워크플로를 만들지, develop-e2e.yml 에 잡을 더할지 → develop-e2e.yml 에 잡 더함 (같은 계기 · 같은 알림 · 손 실행 한 번으로 다 돎) (가정)
- 타입 검사 · lint 는 "빠르면" → 각 1 ~ 2분이라 같이 넣음 (가정 · PR 실행 시간 근거)
- 어드민 스토리북 층은 대상 아님 (작업서: ui · web) (확인됨: 작업서)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 gate COMPLETED + SUCCESS)
- [ ] develop push · workflow_dispatch 에서 스토리북 ui · web 전체(a11y 포함) · vitest 전체(--affected 없음) · 타입 검사 · lint 전체 잡이 e2e 조각과 나란히 돎
- [ ] 이 잡들이 실패하면 텔레그램 알림만 · develop 을 막지 않음 · e2e 판정은 지금과 같음
- [ ] 머지 뒤 develop push 실행 한 번 성공 · 잡별 걸린 시간과 전체 시간 보고 (e2e 2분대 유지)
- [ ] 바꾼 보호 파일과 이유를 PR 본문에 적음 · harness-approved 는 사람
