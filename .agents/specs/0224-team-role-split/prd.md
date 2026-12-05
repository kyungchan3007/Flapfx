# PRD: 무엇을 · 왜

## 문제
- builder 가 e2e 등 테스트를 돌리고 있음: 사용자 결정으로 테스트 일은 모두 test 가 맡기로 함

## 목표
- 팀 역할 문서(.agents/orchestration/team.md)에 역할 분리 반영
- lead: builder 큐 · test 큐로 나눠 넣고 순서 조율 · 단계별 커밋 원칙 유지
- builder: 구현만 · 테스트 실행 안 함 · 끝나면 커밋 · 푸시 · 보고
- test: 테스트 먼저 커밋 · 단위 · e2e · 게이트 · 미리보기 1280 · 390 · 시안 비교 캡처 전부

## 비목표
- 새 디자인 PR 에 섞기 (새 디자인 머지 뒤 따로 작은 PR)
- 작업 보드(TASKS.md) 변경

## 애매한 곳
- team.md 는 보호 파일: 사용자 승인 받음 · PR 라벨은 사용자가 직접 담 · ALLOW_PROTECTED 로 넘기지 않음
- TASKS.md 도 보호 파일이라 줄을 더하지 않음 (가정 · 승인 범위는 team.md 하나)
- 적용 시점: 진행 중인 새 디자인 수정이 끝난 다음 작업부터

## 완료 기준
- team.md 에 승인받은 변경 반영
- bash .agents/checks.sh: 보호 파일 검사는 사람 라벨 전까지 실패가 정상 · 그 밖은 PASS
