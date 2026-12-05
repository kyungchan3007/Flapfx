# PRD: 무엇을 · 왜

## 문제
- 12-02 오후부터 main 푸시 gate 가 매번 "보호 파일 변경 22개"로 실패 · API 배포 건너뜀
- 원인: push 이벤트에는 GITHUB_BASE_REF 가 없어 비교 기준이 origin/develop 갈림점
- main 을 골라 반영(cherry-pick)하면서 갈림점이 예전에 머물러 이미 승인된 보호 파일이 다시 잡힘

## 목표
- push 이벤트는 푸시 직전 커밋(이벤트의 before)과 비교
- main 으로 나가는 검사가 반복 실패하지 않게 함

## 비목표
- PR 이벤트의 비교 기준 변경
- PR 라벨 승인 전달 (후속 작업 0435)

## 애매한 곳
- 워크플로 수정 없이 GITHUB_EVENT_PATH 의 before 를 읽음 (가정: checkout fetch-depth 0 이라 before 커밋 존재)

## 완료 기준
- [x] 단위 테스트: push 는 before 기준 · 0000 · 없는 커밋 · PR 은 그대로
- [x] 재현: #553 머지 푸시 조건에서 22개 → 0개
- [ ] bash .agents/checks.sh PASS (CI)
- [ ] 머지 뒤 main 푸시 gate 통과 · API 배포 재개
