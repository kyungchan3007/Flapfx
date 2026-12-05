# 계획

## 무엇을 · 왜
- main 푸시 gate 가 12-02 17:20 부터 매번 "보호 파일 변경 22개"로 실패 · 그 결과 API 배포(검사 통과 뒤)가 건너뛰어짐
- 원인: push 이벤트는 GITHUB_BASE_REF 가 없고 브랜치 이름 없이 받음 → 비교 기준이 origin/develop 갈림점 · 12-02 부터 main 을 골라 반영(cherry-pick)하며 갈림점이 예전에 머물러 이미 승인돼 들어간 보호 파일이 매번 잡힘
- 고침: push 이벤트는 이벤트의 before(푸시 직전 커밋)와 비교 · before 가 없거나(0000) 저장소에 없으면 예전 규칙

## 애매한 곳
- 워크플로 수정 없이 GITHUB_EVENT_PATH 의 before 를 읽음 (가정 · checkout fetch-depth 0 이라 before 커밋 있음)

## 파일 계획
- .agents/scripts/lib.mjs
- .agents/scripts/harness.test.mjs
- .agents/specs/0434-main-push-base/**

## 계획 밖 변경 이유

## 완료 기준
- [x] 단위 테스트: push 는 before 기준 · 0000 · 없는 커밋 · PR 은 그대로 (harness.test.mjs 87 통과)
- [x] 재현: 9e028a73(#553 머지) 푸시 조건에서 고치기 전 22개 → 고친 뒤 0개
- [ ] bash .agents/checks.sh PASS (CI)
- [ ] 머지 뒤 main 푸시 gate 통과 · API 배포 다시 돎

## 허점
- main 반영 방식을 바꿀 때(12-02) main 푸시 gate 의 비교 기준을 같이 보지 않음 · 실패가 하루 넘게 이어져도 알림 없음
