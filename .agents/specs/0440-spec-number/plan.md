# 계획

## 무엇을 · 왜
- `spec:new` 가 지금 브랜치의 `.agents/specs/` 만 보고 번호를 매겨, 머지 안 된 작업(원격 브랜치 · 열린 PR)과 번호가 겹침 (12-03 0437 · 0438 · 0439 에서 lead 가 손으로 고침)
- 다음 중 가장 큰 번호 + 1: 로컬 `.agents/specs/NNNN-*` · 로컬 · 원격 브랜치 `task/NNNN-*` · `admin-NNNN-*` · 열린 PR 제목 "작업 NNNN:"
- 네트워크 · gh 실패는 건너뛰고 경고 한 줄 · 죽지 않음

## 애매한 곳
- `git fetch` 를 스크립트가 직접 부를지: 부름(짧은 제한 시간 · 실패하면 마지막으로 받은 원격 브랜치 목록 사용 + 경고) (가정)
- 로컬 브랜치 `task/NNNN-*` 도 봄 (가정 · 같은 자리에서 아직 푸시 안 한 작업)
- 번호 고르는 계산은 순수 함수로 떼어 테스트(입력: 폴더 이름 · 브랜치 이름 · PR 제목 목록)

## 파일 계획
- .agents/scripts/new-spec.mjs
- .agents/scripts/lib.mjs
- .agents/scripts/harness.test.mjs
- .agents/specs/0440-spec-number/**
- .agents/orchestration/TASKS.md
<!-- new-spec.mjs · lib.mjs · harness.test.mjs 는 보호 파일 · harness-approved 필요 · 테스트는 test -->

## 계획 밖 변경 이유

## 완료 기준
- [ ] PR 최신 커밋 CI gate PASS (사용자 harness-approved 라벨 뒤)
- [ ] 단위: 폴더 · 원격 브랜치 · 열린 PR 중 가장 큰 번호 + 1 · admin-NNNN · 이름 없는 것 무시 · 목록이 비면 0001
- [ ] gh · 네트워크 없을 때 경고 한 줄 · 로컬만으로 번호 정함

## 허점
- 이 작업 번호 0440 · 같이 받은 0441 · 0442 도 lead 가 손으로 매김(고치기 전이라)

## 확인 기록
- test: harness.test.mjs 2건 추가 · node --test 89/89 PASS · 폴더 · 원격/로컬 task · admin 브랜치 · PR 제목 최대+1 · 빈 목록 0001 · 원격 없음+gh 실패 시 경고 2줄 · 정상 종료
- 구현 전 FAIL 미확인(구현 먼저) · 실제 저장소 spec:new 실행은 폴더가 생겨 안 함
