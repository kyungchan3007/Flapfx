# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
### A. 통화 상세 첫 질문 (currency-faq.ts)
- currencyFaq · answerLine 에 windowDays 를 넘김: detail-faq.ts 가 신호 응답의 rule.windowDays 를 씀. 90 을 글에 박지 않음
- 글(a)
  - 싼 편: "네, 최근 90일 중에는 싼 편입니다." · 보통: "최근 90일 중에는 보통입니다." · 비싼 편: "최근 90일 중에는 비싼 편입니다."
  - 방향이 다름 = 싼 편인데 1년 평균보다 높음, 또는 비싼 편인데 낮음: "오늘 1,349.9원이며, 다만 1년 평균보다는 6% 낮습니다."
  - 그 밖(같은 방향 · 보통 · 거의 같음 · 신호 없음 · 1년 기록 없음): 뒤 문장은 지금 그대로
- 화면(answer.verdict): "최근 90일 중 싼 편입니다." · "최근 90일 중 보통입니다." · "최근 90일 중 비싼 편입니다." · 근거 줄은 그대로
- 한 줄 답(answerLine): 방향이 다를 때만 "다만 1년 평균보다는 6% 낮습니다." · 한 줄이 안 되면 원래 글로 두고 허점에 적음

### B. 환전 답 (country-model.ts)
- 문장용 함수를 웹에 따로 둠(country-view.ts): "최근 90일 중 72%의 날보다 낮습니다 · 높습니다" · "가장 낮습니다 · 가장 높습니다" · "최근 90일 중간 수준입니다". 백분위가 없으면 null → 문장을 뺌
- 반올림 · 기준은 shared 의 percentileText 와 같게. percentileText 자체와 화면 칩은 그대로
- 같은 문장을 쓰는 FAQ · 설명 메타 · 사이드바가 함께 바뀜

### C. 겹치는 주소
- pageMeta 에 선택값 canonical: 주면 alternates.canonical 과 og:url 이 그 주소. 안 주면 지금과 같음
- /currencies → `/currencies/${DEFAULT_CODE}` · /budget → budgetPath("100"). 기본 예산 칩이 100 이 맞는지 코드에서 확인하고 상수로 이음
- sitemap.ts: /currencies 와 /budget 을 뺌. PUBLIC_PAGES 를 쓰는 다른 곳은 그대로. 경로 이동 표시(BreadcrumbList)도 그대로
  - 환율을 못 받거나 비었으면 통화 페이지는 DEFAULT_CODE 하나만 만들어짐 → 사이트맵에도 그 주소를 날짜 없이 넣음 (리뷰 꼭 고침 · 대표 주소가 빠지지 않게)
- 통화별 물가 첫 제목: prices-copy.ts 에 순수 함수 currencyHeadline(통화 이름, 값 있는 나라 줄, 자료 없는 나라 수)
  - 값 있는 나라 1곳: "엔화 쓰는 일본은 한국보다 12% 비쌉니다" (기준 · 비슷함 문장은 pickedHeadline 과 같음)
  - 2곳 이상 · 자료 없는 나라 0곳: "유로 쓰는 나라 중 포르투갈이 가장 저렴합니다" (조사 이/가)
  - 2곳 이상 · 자료 없는 나라 있음: 가장 낮은 나라를 1곳일 때의 문장으로
  - 0곳: "엔화 쓰는 나라 물가"
- price-page.tsx: currency 가 있으면 위 제목을 쓰고, PricesHeader 의 rows 도 그 통화 나라만 넘김 → 고른 나라가 그 통화를 쓰지 않으면 제목이 다른 나라로 바뀌지 않음. 예산 카드는 그대로

### D. 나라 링크 (price-bands.tsx)
- 접힌 상태에서 구간마다 앞 2곳 뒤의 나라를 `<li hidden>` 안에 이름 링크만 그림. hidden 이라 화면 · 화면 읽기 · 초점에서 빠짐
- 보이는 마지막 줄의 아래 선 없애기(last-child)가 숨은 줄 때문에 풀리지 않게 함
- 펼친 목록 · 통화별 페이지 · 사이드바 순서 · "나라 더 보기 (N곳)" 은 그대로

### E. 크기 맞춤용 숫자 (calc-result.tsx)
- 숨긴 층(ghost)의 금액과 "적용 환율" 글을 data-text 속성에 두고 CSS ::before 의 content: attr(data-text) 로 그림. 글꼴 · 줄 높이 · 줄바꿈 조건은 그대로
- 카드 높이가 1px 라도 달라지는 폭이 있으면 되돌리고 허점에 적음

## 파일 계획
- apps/web/src/features/currencies/detail/currency-faq.ts · detail-faq.ts
- apps/web/src/features/prices/country/country-view.ts · country-model.ts
- apps/web/src/shared/seo/seo.ts · apps/web/src/app/sitemap.ts · app/currencies/page.tsx · app/budget/page.tsx
- apps/web/src/features/prices/prices-copy.ts · price-page.tsx · bands/price-bands.tsx
- apps/web/src/features/import-calc/calculator/calc-result.tsx
- 테스트: 위 파일의 *.test.ts(currency-faq · detail-faq · country-view · country-model · prices-copy · price-bands) · apps/web/src/shared/seo/*.test.ts · apps/web/src/checks/** 와 apps/web/e2e/** 가운데 바뀐 글 · 주소를 기대하던 것
- 스토리: storybook/web/stories/currencies/** · prices/** · calc/**
- .changeset/0619-geo-copy.md (`"@hav/web": patch` · 사용자 답에 따라 바뀔 수 있음)
- .agents/specs/0619-geo-copy/**

## 계획 밖 변경 이유
- features/budget/budget-rank.ts · budget-page.tsx: 기본 금액 상수(DEFAULT_CHIP)를 화면과 대표 주소가 함께 씀
- features/prices/bands/bands.ts: 접힌 나라 줄 계산(foldedRows) — tsx 는 계산하지 않음

## 위험
- 대표 주소를 옮기면 /currencies · /budget 은 검색 결과에서 빠질 수 있음 (의도)
- /prices 목록은 나라 수를 DOM 에서 세는 테스트가 있을 수 있음 → 보이는 것만 세게 고침
- pickedHeadline 은 브라우저에서 바뀌므로 통화별 페이지 제목은 고른 나라가 있는 상태도 확인

## 검증 계획
- 작업 종류: 숫자 · 동작 (문장은 기존 단위를 고침)
- 단위
  - 첫 질문: 신호 셋 × 1년 평균보다 높음 · 낮음 · 거의 같음, 신호 없음, 1년 기록 없음. 방향이 다른 둘만 "다만"
  - 환전 문장: 낮음 · 높음 · 가장 낮음 · 가장 높음 · 중간 · 백분위 없음
  - 대표 주소: canonical 과 og:url · 안 준 페이지는 그대로 · 사이트맵에서 두 주소만 빠짐
  - currencyHeadline: 접근 C 의 네 경우 · 비슷함 · 조사
- 스토리: 첫 질문 결론 270 폭 한 줄 · 한 줄 답 상자(기존) · 통화별 물가 제목 270 폭 넘침 없음 · 닫힌 링크가 초점 · 낭독에서 빠지고 구간 높이 그대로 · 직구 카드 높이(기존)와 숨긴 층 글
- 로컬은 새로 쓰거나 고친 것만 · 전체는 CI · 새 e2e 없음
- gate 뒤 미리보기 HTML 에서 완료 기준의 글 · 링크 수를 다시 셈

## 허점
- 한 줄 답의 "다만 1년 평균보다는 N% 낮습니다." 는 270 폭에서 두 줄(상자 49.5 → 75px)이라 적용하지 않고 원래 글로 둠 (320 · 390 은 한 줄)
