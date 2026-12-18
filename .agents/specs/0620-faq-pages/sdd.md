# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
### 공통
- apps/web/src/shared/faq/faq-section.tsx(새): `FaqSection({ id, title, items })`. 나라 상세의 country-faq.tsx 와 같은 제목 · 폭 · 간격 · FaqList. 항목이 없으면 그리지 않음
  - 세 화면이 함께 쓰므로 shared 에 두고 role-boundary 허용 목록에 더함. 통화 · 나라 상세의 기존 구역은 바꾸지 않음
- 문항은 화면마다 순수 함수가 만들고, 라우트(page.tsx)의 faqLd 와 화면이 같은 함수를 씀. 앞 두 개 open
- 줄표(—)와 가운뎃점 나열 대신 온전한 문장. 조사는 @hav/shared/josa

### /flights: features/flights/flights-faq.ts `flightsFaq(air, tour)`
- 항공권은 몇 월이 가장 싼가요?
  - "통계청 국제항공료 지수의 최근 2년 같은 달 평균으로 보면 11월이 가장 낮습니다. 지수는 물가의 흐름이며 실제 항공권 요금이 아닙니다."
- 국제항공료는 작년보다 올랐나요?
  - "2026년 11월 국제항공료 지수는 120.3으로, 작년 같은 달보다 3.2% 올랐습니다. 2020년 평균을 100으로 본 값입니다." · 내렸습니다 · 반올림해 0.0 이면 "작년 같은 달과 거의 같습니다"
- 해외단체여행비는 언제 싼가요?
  - "통계청 해외단체여행비 지수의 최근 2년 같은 달 평균으로 보면 3월이 가장 낮습니다. 실제 상품 가격이 아니라 물가지수입니다."
- 계산은 기존 cheapMonth · averageYears · latestNumbers(또는 yoyChange)를 씀. 햇수는 그 지수의 averageYears. 열두 달이 다 없으면 "자료가 있는 달 중" 을 붙임. null 이면 질문을 뺌

### /budget: features/budget/budget-faq.ts `budgetFaq(view, budget, daily)`
- {manText(budget)}으로 갈 수 있는 해외여행지는 어디인가요?
  - "12월 17일 기준 5곳이며, 가장 싼 곳은 후쿠오카 66만 4천원, 오사카 70만원, 도쿄 74만원 순입니다. 왕복 항공권 최저가와 7일 체류비를 더한 어림값입니다." · 두 곳 · 한 곳이면 있는 만큼만
  - 0곳: "예산 안에 드는 곳이 없습니다. 가장 싼 곳은 후쿠오카이며 합계는 66만 4천원입니다. …"
- 체류비는 어떻게 계산하나요?
  - "하루 10만원에 나라별 물가 수준을 곱해 7일치를 더합니다. 나라 평균으로 낸 어림값이라 실제와 다를 수 있습니다." · 하루 금액은 화면의 값
- 항공권 가격은 언제 기준인가요?
  - "인천 출발 1주 왕복 최저가이며, 12월 15일부터 17일 사이에 받은 값입니다." 날짜는 기준일 줄과 같은 값. 받은 날이 하나면 그 날만
- 자료를 받지 못한 상태(view.failed)면 첫째 · 셋째 질문을 뺌
- 화면은 입력 상태로, 구조화 자료는 pageBudget ?? 기본 금액과 기본 하루 금액으로 같은 함수를 부름. 기본 하루 금액은 use-budget-rank.ts 의 값을 상수로 빼서 함께 씀
- 기본 예산 상수는 0619(PR 1)가 DEFAULT_CHIP 으로 만듦 → 여기서는 새 상수를 만들지 않고, 0619 머지 뒤 rebase 해서 그것을 씀

### /calc: features/import-calc/calc-faq.ts `calcFaq()`
- 해외직구 면세 한도는 얼마인가요?
  - "미국에서 목록통관으로 들어오는 물건은 물품가격 200달러까지 면세입니다. 다른 나라는 150달러까지입니다. 미국 물건도 일반 수입신고를 하면 150달러까지입니다. 물품가격에는 현지 세금과 현지 배송비가 들어갑니다."
- 과세환율과 매매기준율은 무엇이 다른가요?
  - "과세환율은 관세청이 주마다 정하며 세금을 계산할 때 씁니다. 매매기준율은 은행이 외화를 사고팔 때 기준으로 삼는 환율입니다. 두 값은 서로 다를 수 있습니다."
- 같은 날 여러 개 사면 세금이 합쳐지나요?
  - "같은 판매자에게 같은 날 산 물건을 나눠 들여오거나 한 운송장으로 들여온 물건을 나눠 신고하면, 값을 합쳐 한도를 넘는지 봅니다. 위 계산기에서 물건을 더해 확인할 수 있습니다."
- 200 · 150 은 shared/customs/rules.ts 의 DUTY_FREE_USD 에서. 환율을 못 받아도 세 질문은 그대로 (자료 값이 아닌 규칙)

### 자리
- /flights: main 안 맨 아래(flights-back 다음) · /budget: bud-foot 다음 · /calc: 과세환율 구역 다음
- 바깥 여백은 그 화면의 기존 구역과 같게. 기존 구역의 자리와 높이는 그대로

## 파일 계획
- apps/web/src/shared/faq/faq-section.tsx(새)
- apps/web/src/features/flights/flights-faq.ts(새) · flights-page.tsx · flights-page-view.ts · apps/web/src/app/flights/page.tsx
- apps/web/src/features/budget/budget-faq.ts(새) · budget-page.tsx · use-budget-rank.ts · budget.css · apps/web/src/app/budget/page.tsx · app/budget/[amount]/page.tsx
- apps/web/src/features/import-calc/calc-faq.ts(새) · calc-page.tsx · apps/web/src/app/calc/page.tsx
- 테스트: 새 함수 셋의 *.test.ts · apps/web/src/checks/role-boundary.test.ts 와 바뀐 화면을 기대하던 checks · e2e
- 스토리: storybook/web/stories/flights/** · budget/** · calc/**
- .changeset/0620-faq-pages.md (`"@hav/web": minor` · 사용자 답에 따라 바뀔 수 있음)
- .agents/specs/0620-faq-pages/**

## 계획 밖 변경 이유
- features/budget/budget-rank.ts: 첫 · 셋째 답에 필요한 받은 날(dates)과 기본 하루 금액 상수(DEFAULT_DAILY)를 둠. use-budget-rank.ts 는 클라이언트 모듈이라 서버 라우트가 그 값을 가져올 수 없음
- .agents/scripts/harness.test.mjs (보호 파일): web shared 부품 수 14 → 15. 질문 구역(shared/faq/faq-section.tsx)을 세 화면이 함께 씀. 숫자와 주석만 바꾸고 검사는 느슨하게 하지 않음 · harness-approved 라벨은 팀이 달지 않음
- storybook/web/stories/faq/faq-section.stories.tsx(새): 같은 검사가 부품마다 스토리 하나를 요구함
- 기본 예산은 0619 머지 전이라 CHIPS[1] 을 씀 → rebase 때 DEFAULT_CHIP 으로 바꿈

## 위험
- 0619 와 budget-page.tsx · app/budget/page.tsx 가 겹침 → 0619 머지 뒤 rebase
- /budget 의 첫 답은 금액을 바꾸면 줄 수가 달라질 수 있음 → 맨 아래라 위 요소는 움직이지 않음
- 답이 화면과 구조화 자료에서 달라지기 쉬움 → 같은 함수 하나만 씀

## 검증 계획
- 작업 종류: 숫자 · 동작
- 단위
  - flightsFaq: 값 있음 · 올랐음 · 내렸음 · 거의 같음 · 작년 값 없음 · 두 지수 중 하나만 · 둘 다 없음 · 열두 달이 안 됨
  - budgetFaq: 0 · 1 · 2 · 3곳 이상 · 받은 날 하나 · 여럿 · 자료 없음 · 하루 금액 바꿈
  - calcFaq: 한도 숫자가 rules 값 · docs/domain 과 맞는 글
- 스토리: 세 화면의 질문 3개 · 앞 둘 펼침 · 키보드로 펼침 · 270 폭 넘침 없음 · 예산을 바꾸면 첫 질문과 답이 바뀌고 위 요소 자리는 그대로
- 로컬은 새로 쓰거나 고친 것만 · 전체는 CI · 새 e2e 없음
- gate 뒤 미리보기에서 1280 · 390 캡처와, HTML 의 질문 글 = FAQPage 글 확인

## 허점
-
