# 계획

## 무엇을 · 왜
- main 반영 PR #553 gate e2e 실패 중 0432 와 무관한 3가지(12-03 실제 값에서 드러남) 수정. `pages.spec.ts:342` 흔들림은 대상 아님.
- 실패 로그: `.tmp/a11y-1st/gate-553.log`

## 나누기 (같이 진행 · 파일 안 겹침)
- test:
  1. `apps/web/e2e/currency-fixes.spec.ts:56` 자주 묻는 질문 첫 답: 테스트가 "와는 n% 차이" 와 "와는 같은 값입니다" 둘 다 받게.
     - 근거: `currency-faq.ts` 22행 주석 "최저는 소수 첫째 자리 차이(0.0 이면 같은 값)" · 85행이 의도한 분기. 오늘 JPY = 1년 최저라 맞는 동작. 문장 수정 없음.
  2. 소수 규칙 · 달력 막대: builder 가 원인을 찾으면 표시 버그 단위 테스트 하나씩(값 없으면 빈 값 · 숫자 지어내지 않음)
  3. 로컬은 고친 spec 3개(`currency-fixes` · `rate-decimals` · `motion-light`) + 새 단위 테스트만 · checks.sh
- builder:
  2. `rate-decimals.spec.ts:39 · :55`: USD · JPY · EUR 상세에 보이는 "39.0원"(THB 추정) 출처를 찾아 0287 규칙(끝자리 0 없음 → "39원")으로 고침. 공용 표시 함수를 거치지 않는 곳이면 공용 함수로.
  3. `motion-light.spec.ts:59`: 달력 가장 긴 요일 막대 `translateX(${b.percent - 100}%)` 에서 transform 값이 NaN 으로 읽히는 원인(값이 숫자가 아님 · -0 · 브라우저가 none 으로 바꿔 씀 등) 확인 뒤 원인 쪽 수정. 원인은 커밋 · plan 허점에 한 줄.
  - 구현 · 타입 검사 · 바꾼 파일 lint · 푸시. 원인 위치 · 함수를 test 에게도 알림.

## 애매한 곳
- 머지: 작업서는 "gate 통과 즉시 develop 머지". 이번 세션 지시대로 lead 는 "머지해" 뒤에만 머지 · gate 통과는 바로 알림. (확인됨: 사용자 세션 지시 · 전달문)
- 1번은 테스트 수정으로 판단(위 근거). (lead 판단)

## 파일 계획
- apps/web/e2e/{currency-fixes,rate-decimals,motion-light}.spec.ts
- "39.0원" 출처: packages/shared/src/utils/format.ts(wonText · 바닥 환율 띠 · 홈 · 인트로 공용) · apps/web/src/features/home/common/destinations.ts(rateDigits 를 글과 맞춤)
- apps/web/src/features/flights/calendar/airfare-view.ts (원인 쪽 · weekBars percent)
- 새 단위 테스트 파일
- .agents/specs/0433-patch-main-gate/** · .agents/orchestration/TASKS.md

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] claude-desktop 이 #553 에 cherry-pick 뒤 main gate 에서 세 spec 통과

## 허점
- 2: wonText 가 100 미만을 toFixed(1) 로 써 끝자리 0 이 남음(0287 규칙이 공용 함수까지 닿지 않았음). 바닥 환율 띠 글도 39원으로 바뀜(0432 의 띠 제외는 접근성 범위 · 이번은 표시 규칙 버그).
- 3: (100*v)/hi 부동소수 오차로 가장 긴 막대가 100 에서 미세하게 벗어나 transform 에 지수 표기. test 가 재현 값 찾음(평균 723575.666… → 99.99999999999999 · 합 1230092 → 100.00000000000001) · 단위로 확인.
- rate-decimals · motion-light spec 은 이 작업에서 바꾸지 않아 e2e-guard 가 로컬 실행을 막음 · 우회하지 않고 #553 main gate 에서 확인.
