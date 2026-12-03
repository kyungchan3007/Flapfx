# 계획

## 무엇을 · 왜
- PR · 이슈에 종류 라벨이 붙지 않음(harness-approved 만) → 목록에서 구분 안 됨 · 팀을 새로 띄워도 지키게 team.md 에 규칙 한 줄

## 애매한 곳
- design 라벨은 기존 "디자인 PR" 규칙(화면만) 그대로 · 동작 변경엔 달지 않음 (확인됨: verdict.md)
- 작업 번호 0449: spec:new 번호 겹침 수정(팀 PR B) 전이라 팀이 쓸 번호(0443~)와 겹치지 않게 띄움 (가정)

## 파일 계획
- .agents/orchestration/team.md
- .agents/specs/0449-pr-labels/**

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (CI)

## 허점
- PR 라벨 규칙이 없어 12-03 까지 종류 라벨 없이 올라감 · 첫 정리 때 design 을 동작 변경 PR 에 잘못 달았다 뗌
