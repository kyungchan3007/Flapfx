# PRD: 무엇을 · 왜

## 문제
- main 에 에이전트 · 작업 문서(.agents/specs/ · .agents/orchestration/ · docs/ · AGENTS.md · CLAUDE.md · HANDOFF.md)가 그대로 들어가 있음
- 그대로 지우면 그 파일을 직접 읽는 하네스 테스트가 main 반영 PR 에서 실패
  - 팀 지침 필수 칸 검사 3개 · 작업 틀 읽기

## 목표
- 읽는 폴더 · 파일이 없으면 테스트를 건너뜀 · 있으면 지금처럼 검사
- 지울 경로를 읽는 다른 게이트 코드도 같은 방식으로 확인
- team.md main 반영 순서에 main 에는 작업 기록 · 팀 지침 · docs/ · 안내 문서가 없다는 한 줄

## 비목표
- main 에서 실제 삭제 (사용자 결정: 이 PR 머지 뒤 main 반영 PR 로 따로 삭제)
- e2e 테스트

## 애매한 곳
- 머지 시점: 사용자 결정에 따라 사람 승인 뒤에만 머지
- new-spec.mjs 의 틀 읽기는 develop 전용 명령이라 게이트가 부르지 않으면 그대로 둠

## 완료 기준
- [ ] bash .agents/checks.sh PASS (harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람 승인 뒤 develop 머지
