# 요청 원문 (큐 qitem-20261202173657-93651df08d565079 · claude-desktop · 12-02 17:36Z 그대로)

# 작업 (다음 번호): 패치(버그): main gate e2e 실패 3가지 (오늘 자료로 드러남)

## 요청 원문
"해 · 넘겨"
(앞선 지시: "미리보기 나오면 니가 확인해보고 이상 없으면 main으로 바로 머지 해줘")

## 루프
Quick · 버그 수정 · 계약 변경 없음 · 보호 파일 없음

## 배경
- main 반영 PR #553 (운영 반영 2026-12-03 (1): 접근성 1차 · head 98d036fa) gate 실패
- 실패 파일 모두 0432 와 무관 · 오늘(12-03 목) 받은 실제 값에서 드러난 문제
- 로그: `.tmp/a11y-1st/gate-553.log` (12 failed · 1 flaky · 1801 passed)
- `pages.spec.ts:342` 나라 접기는 재시도 통과(흔들림) · 이번 작업 대상 아님

## 할 일
1. 통화 상세 자주 묻는 질문 첫 답 (`e2e/currency-fixes.spec.ts:56`)
   - 실제 글: "1년 최저(823.82원)와는 같은 값입니다." (JPY 오늘 값 = 1년 최저)
   - 테스트는 "와는 n% 차이" 만 기대 · 문장 생성: `apps/web/src/features/currencies/detail/currency-faq.ts`
   - 화면 문장이 맞는 동작이면 테스트가 "같은 값입니다" 도 받도록 · 문장 쪽 문제면 문장 수정 (판단 근거를 plan 에)
2. 통화 상세 환율 소수 규칙 (`e2e/rate-decimals.spec.ts:39` · `:55`)
   - USD · JPY · EUR 상세 화면에 "39.0원" 이 보임 (THB 로 추정 · 오늘 값 39.00)
   - 규칙(작업 0287): 끝자리 0 쓰지 않음 → "39원" 이어야 함
   - 어디서 나오는지 찾아 고침 (둘러보기 표 · 다른 나라 통화 보기 · 환산 등) · 표시 버그라 코드 수정
3. 출발일 달력 요일 막대 (`e2e/motion-light.spec.ts:59`)
   - 가장 긴 막대: 보이는 길이 1.000 · transform 에서 읽은 값 NaN
   - 코드: `apps/web/src/features/flights/calendar/airfare-calendar.tsx:148` `translateX(${b.percent - 100}%)`
   - b.percent 가 100 이면 `translateX(0%)` 라 읽혀야 함 · NaN 이 나온 이유(값이 숫자가 아닌지 · 브라우저가 고쳐 쓰는지) 확인 뒤 원인 쪽 수정

## 확인 (test)
- 고친 spec 3개만 로컬 (새 테스트는 요구마다 · 표시 버그는 단위 테스트 하나 권장)
- 숫자 지어내지 않음 · 값 없으면 빈 값

## 반영
- develop PR "작업 NNNN: 패치(버그): main gate e2e 실패 3가지" · 짧은 명사형 불릿 · 서명 줄 금지
- gate 통과 즉시 develop 머지 → claude-desktop 이 main 반영 PR(#553) 에 cherry-pick 추가


## 함께 온 전달문 (12-02 17:36Z 그대로)

새 작업서 큐에 넣음: 패치(버그) main gate e2e 실패 3가지 (#553 막힘). 작업서 /Users/chan/Documents/develop/harness-auto-web/.tmp/patch-main-gate-1203/task.md · develop PR gate 통과 뒤 알려 주세요.
