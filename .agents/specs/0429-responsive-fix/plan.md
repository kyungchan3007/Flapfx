# 계획

## 무엇을 · 왜
- 운영 화면 크기별 확인(responsive.yml)이 11-29 ~ 12-01 여섯 번 모두 25분 시간 초과로 취소됐다. 테스트가 기대하는 메뉴 7개(작업실 · GEO 측정 포함)가 운영에는 5개뿐이라 없는 링크를 기다리다 테스트마다 45초를 넘긴다.
- 메뉴 기대를 운영 메뉴 5개로 고치고, 예약을 새벽 한국 04:00 하나로 옮기고 main push 실행과 배포 기다림 단계를 지운다.
- 작업 종류: 깨진 기존 테스트 고치기 + 워크플로 예약 변경. 새 테스트 없음.

## 나누기 (파일이 겹치지 않아 같이 진행)
- test: `apps/web/e2e-responsive/responsive.spec.ts`
  - `MENU` 를 운영 메뉴 5개로. 운영 메뉴 정의(사이트 머리말 메뉴 자료)에서 가져올 수 있으면 그쪽으로, 어려우면 5개 고정. 테스트 이름의 "일곱 개" 글도 맞춤
  - `PAGES` 7개가 지금 모두 200 인지 확인
  - 운영 사이트 대상 `test:responsive` 로컬 1회(크롬만이어도 됨) · 통과 · 걸린 시간 기록
- builder: `.github/workflows/responsive.yml`
  - 예약 `cron: "0 19 * * *"`(한국 04:00) 하나 · 12:40 예약 삭제 · `push` 실행 삭제 · "사이트 배포 기다림(sleep 300)" 단계 삭제 · 맨 위 설명 주석 맞춤
  - 문서: `docs/architecture.md` 에 이 워크플로 줄이 없다(lead 확인 · 12-02). 없으면 문서는 바꾸지 않는다.

## 애매한 곳
- 머지: 작업서에는 "gate 통과 즉시 develop 머지"로 되어 있으나, 이번 세션의 사용자 지시에 따라 사람이 "머지해" 한 뒤에만 머지한다. (확인됨: 사용자 세션 지시)
- 보호 파일이라 PR 에 사용자가 `harness-approved` 라벨을 단다. (확인됨: 작업서)
- 예약은 main 파일로만 돈다. main 반영은 사용자가 말할 때. (확인됨: 작업서)

## 파일 계획
- apps/web/e2e-responsive/responsive.spec.ts
- .github/workflows/responsive.yml
- docs/architecture.md (해당 줄이 있을 때만)
- .agents/specs/0429-responsive-fix/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- .agents/scripts/e2e-guard.mjs: OWN_SPEC 정규식이 apps/(web|admin)/e2e/ 만 '바꾼 spec' 으로 인정해, 이번에 고친 apps/web/e2e-responsive/responsive.spec.ts 를 로컬에서 돌릴 수 없었다(test 확인 · 12-02). e2e-responsive 를 더하는 한 줄. 보호 파일이라 이 PR 의 harness-approved 로 함께 승인.

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람이 "머지해" 한 뒤 develop 머지 · main 반영은 사용자가 말할 때

## 허점
-
