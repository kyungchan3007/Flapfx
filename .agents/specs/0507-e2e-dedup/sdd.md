# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 근거: .agents/specs/0505-e2e-step1/confirmed.tsv · .tmp/e2e-survey/decided.json (로컬) · #684

## 기준 바꿈 적용
- 1. confirmed.tsv 다시 나눔: 남김을 여정 · 반응형 · 접근성 · 옮김 · 지움 다섯으로 (모든 남김 행) · 여정은 페이지마다 1 ~ 3 · 전체 20 ~ 30 을 넘으면 대표만
- 2. 지움 실행 (어드민 · 헛도는 것 · 기준 밖 · 같은 확인) → 3. 반응형 여정은 270 · 390 넘침 없음 하나로 (resp-audit 기반) → 4. 한 화면 기본(@both · @mobile) → 5. 남은 파일 합침 · 연결표 · 빈 파일
- 아래 R 순서는 이 다섯 단계 안에 들어감

## 접근 (한 커밋 = 한 종류 · 순서 R6 → R5 → R1 → R2 → R7 → R4)
1. R1 반복문: for · forEach · test.describe 반복 위치를 모두 찾아 대표 1개 · 폭은 [270, 390, 1440 또는 넓은 화면 기본]
   - resp-audit WIDTHS = [270, 390, 1440] · e 항목 폭도 같은 기준
2. R2: confirmed.tsv 에서 decided.json 지움 → 0505 남김/옮김 137행을 spec-reader 로 다시 읽어 결정 · confirmed.tsv 를 고침(결정 · 이유)
3. R7 (R3 포함): 기본을 한 화면으로 뒤집음
   - apps/web/playwright.config.ts: 넓은 화면 `grepInvert: /@mobile/` · 휴대폰 `grep: /@both|@mobile/`
   - 두 화면 모두: `@both` (확정표 이유에 '폭에 따라 결과가 달라짐') · 휴대폰만: `@mobile` · 태그 없음 = 넓은 화면만
   - 0505 의 @wide 태그는 뜻이 기본값이 되므로 지움
0. R6: apps/admin/e2e/*.spec.ts 삭제 · e2e-map.json 의 어드민 spec 줄 정리 · 하네스 테스트가 어드민 spec 실존을 전제하면 test 가 알림(보호 파일이라 lead 가 사람 승인과 함께)
0. R5: 늘 건너뜀 · 조용한 통과 · 옛 요소 없음만 · 확인 없는 측정을 찾아 지움 · confirmed.tsv 에 이유
4. R4: 같은 화면을 보는 spec 묶음을 찾아 한 파일로 합치고 겹치는 확인은 하나 · 빈 파일 삭제 · .agents/e2e-map.json 줄 정리
- 일 나눔: test 가 1 ~ 4 (e2e spec · e2e-map.json · confirmed.tsv) · lead 가 prd · sdd · trace · PR · 리뷰 요청 · PR CI 시작되면 취소
- 단계마다 `npx playwright test --list` 실행 수(web 넓은 · 휴대폰)와 로드 오류 0 · 실행은 하지 않음

## 파일 계획
- apps/web/e2e/** (지움 · 합침 · 태그 · 폭 목록)
- apps/web/playwright.config.ts (R7 grep · grepInvert)
- apps/admin/e2e/** (R6 삭제) · apps/admin/playwright.config.ts (spec 이 없으면 그대로 둠)
- .agents/e2e-map.json (지운 · 합친 파일 줄)
- .agents/specs/0505-e2e-step1/confirmed.tsv (R2 결정 갱신)
- .agents/specs/0507-e2e-dedup/**

## 계획 밖 변경 이유
- 새 파일 apps/web/e2e/page-load.spec.ts: /about · /design 이 뜨는지(핵심 흐름 정의) · fonts.spec 이 없어져 pretendard.css 연결표는 home.spec.ts · page-load.spec.ts 로
- R7 설정 뒤집기(@both · @mobile · playwright.config grep)는 하지 않음: 사용자 최종 순서가 접근성 · 0505 옮김 289 를 손대지 않게 해, 기본을 한 화면으로 뒤집으면 그 테스트들의 실행 화면이 바뀜 → 여정은 ③ 에서 @wide 만 붙임
- flags.spec.ts 테스트 하나 되살림: 하네스 flaky.test.mjs(보호 파일)가 격리 spec 이름을 고정 · 보호 파일 변경은 사람 승인 요청(qitem-20261207145829)

## 위험
- 어드민 e2e 워크플로(보호 파일)가 spec 없이 돌면 실패 · 바꿀 줄은 PR 본문 · 사람이 고침
- 기본 한 화면으로 뒤집어 휴대폰에서만 나는 문제를 놓침 → @both · @mobile 기준을 확정표 이유로 남김 · 270 · 390 폭을 직접 맞추는 테스트는 넓은 화면 프로젝트에서도 좁은 폭을 봄
- 폭 줄임으로 중간 배치 경계 회귀를 2단계 전까지 놓침 → 사용자 결정 · PR 한계에 적음
- 대표 1개가 짧은 데이터라 넘침을 놓침 → 가장 긴 값을 대표로
- 합친 spec 의 beforeEach · 도우미 차이로 깨짐 → --list 로드 오류 0 · CI 전체에서 확인(사용자가 돌릴 때)
- 연결표가 지운 · 합친 파일을 가리킴 → e2e-map.json 정리 · 하네스 테스트가 잡음

## 검증 계획
- 단계마다 --list 수 · 로드 오류 0
- review 꼭 고침 0
- CI 는 사용자가 돌림 · 결과 실패 spec 만 고침

## 허점
-
