# PRD: 무엇을 · 왜

## 문제 · 목표
- main 대상 PR 과 main 머지 뒤에 검사 전체가 다시 돎
  - develop 대상 PR 과 develop 머지 뒤 전체 검사가 같은 코드를 이미 검사함
  - 운영 반영마다 같은 검사를 두 번 더 기다림
- main 대상 PR: prep · gate 만 돌고 나머지는 건너뜀 (main 필수 검사 이름이 gate 라 gate 는 남김)
- main 머지 뒤: 검사 없음
- API 배포: main 검사 통과를 기다리지 않고 main 에 머지되면 바로 돎

## 애매한 곳
- main 에서 검사를 빼는 것 (확인됨: 사용자 결정 · develop 에서 다 검사함)
- 운영 반영 근거는 develop 머지 뒤 전체 검사 통과 (가정 · team.md 운영 반영 1번 그대로)
- 배포 워크플로 이름은 그대로 (가정 · sync-tasks.yml 이 이름으로 기다림)

## 완료 기준
- [ ] main 대상 PR 에서 prep · gate 만 돌고 gate 통과
- [ ] main push 에 검사 워크플로가 돌지 않음
- [ ] main push 에 API 배포가 바로 돎 · API 가 안 바뀐 머지는 배포 건너뜀 그대로
- [ ] bash .agents/checks.sh PASS
