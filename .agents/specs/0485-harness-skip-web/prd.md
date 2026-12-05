# PRD: 무엇을 · 왜

## 문제
- 어드민 운영 반영(0484)은 admin 브랜치에서 apps/web 을 지움
- 하네스 자체 테스트 7건이 apps/web 파일이 있다고 가정해, apps/web 이 없는 admin 에서 실패함 → admin 대상 PR 의 gate 가 막힘
  - e2e 연결표 3건 · 웹 @hav/ui 선언 1건 · 색 예외 목록 1건 · 구조 규칙 R1 2건
- admin 은 develop 의 .agents 를 그대로 받으므로 admin 에서만 고치면 develop 과 갈라짐

## 목표
- 웹 파일을 읽는 하네스 테스트는 apps/web 이 없으면 건너뜀 · 이유를 출력
- 구조 규칙 R1 은 있는 작업 공간만 검사 (하나도 없을 때만 건너뜀)
- develop(apps/web 있음)에서는 지금처럼 모두 돎 · 검사 내용은 그대로

## 비목표
- 검사 기준 바꾸기 · 다른 테스트 정리
- CI 나누기 (다음 작업)

## 완료 기준
- [ ] develop 에서 하네스 자체 테스트 모두 통과 · 건너뜀 0
- [ ] apps/web 이 없는 상태(admin-0484 브랜치)에서 웹 파일 검사 5건은 이유와 함께 건너뜀 · R1 2건은 있는 작업 공간(admin · ui)으로 돎 · 실패 0
- [ ] PR 최신 커밋 gate 통과 (보호 파일 · harness-approved 라벨 뒤)
