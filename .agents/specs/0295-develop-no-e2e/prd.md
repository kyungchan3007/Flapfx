# PRD: 무엇을 · 왜

## 문제
- develop PR 마다 연결표로 고른 e2e 가 테스트 178 ~ 289개, e2e 만 3.2 ~ 6.0분 · gate 전체 5 ~ 8분 소요

## 목표
- develop 대상 PR 의 CI gate 에서 e2e 제외(build 까지는 실행)
- 로컬 e2e 는 이 작업에서 새로 쓰거나 고친 spec 만
- 전체 e2e(넓은 화면 + 휴대폰)는 main 대상 PR 에서만
- 사용자 결정: develop 머지 때 e2e 제외 · 로컬은 바뀐 파일만

## 비목표
- e2e-select.mjs 고르기 로직 변경(가정: main 판정 등에 남김)
- build 단계 제외

## 애매한 곳
- e2e 고르기가 실패해도 대상이 main 이 아니면 e2e 미실행(가정)
- 보호 파일 변경: 사용자 직접 지시 · harness-approved 라벨은 사용자가 닮

## 완료 기준
- `bash .agents/checks.sh` PASS
- 이 PR 의 CI 로그에 develop 대상 e2e 건너뜀 표시
- 머지 뒤 주 작업 폴더를 develop 최신으로 맞춤
