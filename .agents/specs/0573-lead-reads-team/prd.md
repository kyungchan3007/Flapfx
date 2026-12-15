# PRD: 무엇을 · 왜

## 문제
- 팀 자리의 시작 문서(guidance/role.md)에 팀 규칙(team.md)을 읽으라는 줄이 없음
- 0572 에서 lead 가 인계서의 테스트 지시를 sdd 에 옮겨 적어, 화면 폭 확인을 스토리북 대신 따로 만든 Playwright 스크립트로 함
  - 스토리 기대값을 고치지 않은 채 PR 이 올라가 CI storybook 단계에서 실패
- sdd 틀의 검증 계획 칸에 작업 종류 · 테스트 위치를 적는 자리가 없음

## 목표
- lead 가 sdd 를 쓰기 전에 team.md 를 읽고, 테스트 기준을 sdd 에 적음
- builder · test 는 sdd 를 따르므로 규칙이 sdd 로 전해짐
- 인계서의 테스트 지시가 team.md 와 다르면 team.md 를 따르고 보고에 적음

## 비목표
- builder · test 역할 안내 바꾸기 (sdd 를 따름)
- team.md 규칙 내용 바꾸기

## 완료 기준
- [ ] lead 역할 안내에 team.md 먼저 읽기 · 다르면 team.md 따르기
- [ ] sdd 틀(Quick · Full) 검증 계획에 작업 종류 · 테스트 위치 칸 (빈 틀 판정은 그대로 빈 것)
- [ ] bash .agents/checks.sh PASS (CI gate)
