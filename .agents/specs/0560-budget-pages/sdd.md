# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 라우트: app/budget/[amount]/page.tsx (새)
  - generateStaticParams 로 50 · 100 · 200 · 300 · dynamicParams = false (다른 금액 404)
  - generateMetadata: pageMeta({ path: "/budget/100", title: "100만원으로 갈 수 있는 해외여행지 · 항공권 + 7일 체류비 · Flapfx", description: 금액 넣은 한 문장 })
  - breadcrumb: 예산으로 여행지 찾기 > 100만원
  - 자료 받기는 /budget 과 같음 (api.airfareCalendar · api.priceLevels · 빌드 때 한 번)
- 금액 목록은 CHIPS 한 곳에서: CHIPS 에 경로 조각(50 · 100 · 200 · 300) 더함 · 라우트 · 사이트맵 · 칩 링크가 모두 이것을 씀
- BudgetPage 에 initialBudget 받음 → useBudgetRank(initial) 초기값
- 첫 문장: rankBudget 결과에 answer(문자열 | null) 더함
  - "12월 14일 기준 100만원으로 갈 수 있는 곳 7곳" · 날짜는 항공권 받은 날(dateLinesOf 와 같은 자료) · 실패 · 날짜 없음이면 null
  - 받은 날이 도시마다 다르면 가장 늦은 날을 씀 (dateLinesOf 의 last)
  - 문장은 요소 하나에 한 번만 (휴대폰용 짧은 문장을 따로 두지 않음 · 짧게 써서 한 줄)
  - 자리: h1 아래 bud-lede 줄 위치에 한 줄 · 자리는 늘 잡아 둠(null 이어도 높이 같게 · 빈 줄은 aria-hidden)
- 칩: button → 링크(next/link) · 같은 class · 모양 그대로 · 지금 페이지 금액이면 aria-current="page"
  - 직접 입력은 지금처럼 그 자리 계산 (주소 안 바뀜)
- 사이트맵: PUBLIC_PAGES 는 그대로 · sitemap.ts 에 /budget/<금액> 네 줄 (예산 페이지와 같은 날짜 규칙)
- geo-visit: /budget/50 · 100 · 200 · 300 도 그 주소 그대로 저장 (지금은 null 이라 새 페이지 봇 방문이 빠짐) · test 가 테스트 추가
- Dataset (seo.ts rateDatasetLd)
  - description: 통화 이름 · 기준일 · 매매기준율 · 출처 · 최근 90일 비교를 쓰는 페이지라는 설명으로 50자 이상 (받은 값만)
  - license: 출처별 이용 조건 주소를 공식 문서에서 확인한 경우만 · 확인 못 하면 넣지 않고 허점에 적음

## 파일 계획
- builder
  - apps/web/src/app/budget/[amount]/page.tsx (새)
  - apps/web/src/app/budget/page.tsx
  - apps/web/src/features/budget/budget-page.tsx
  - apps/web/src/features/budget/budget-inputs.tsx
  - apps/web/src/features/budget/use-budget-rank.ts
  - apps/web/src/features/budget/budget-rank.ts
  - apps/web/src/features/budget/budget.css
  - apps/web/src/features/budget/load.ts (새 · /budget 과 /budget/<금액> 이 같은 자료 받기를 두 벌 쓰지 않으려고 더함)
  - apps/web/src/app/sitemap.ts · apps/web/src/shared/seo/sitemap-entries.ts (필요한 쪽만)
  - apps/web/src/shared/seo/seo.ts
  - apps/web/src/shared/seo/geo-visit.ts
  - .changeset/*.md (web minor)
- test
  - apps/web/src/features/budget/budget-rank.test.ts (첫 문장 · 자료 없음)
  - apps/web/src/checks/sitemap-budget.test.ts (네 주소)
  - seo Dataset 테스트 (description 50자 이상 · 지어낸 값 없음)
  - apps/web/src/shared/seo/geo-visit.test.ts (/budget/<금액>)
  - 예산 페이지 e2e 또는 스토리 (칩 링크 · aria-current · 높이 그대로 · 404)
  - .agents/e2e-map.json (새 e2e spec 을 예산 · seo 파일과 잇는 두 줄)
  - storybook/web/stories/budget/budget-page.stories.tsx (칩이 링크로 바뀌어 기존 검사 8건 실패 · CI 에서 드러남)
- .agents/specs/0560-budget-pages/**

## 위험
- 같은 내용 페이지 다섯 개 → canonical 각자 · 제목 · 첫 문장이 금액마다 달라 중복 아님
- 칩을 링크로 바꾸면 페이지가 바뀌어 입력해 둔 하루 쓰는 돈이 초기값으로 돌아감 → 받아들임 (고정 페이지는 기본값 기준)
- 첫 문장 자리를 안 잡으면 자료 유무 · 입력으로 높이가 바뀜 → 자리 고정
- license 를 추측해 넣으면 사실과 다름 → 확인된 것만
- 휴대폰에서 첫 문장 줄바꿈 → 짧은 문장 · 390 · 270 폭 확인

## 검증 계획
- 단위: budget-rank · sitemap · seo
- 빌드 결과에 /budget/50 · 100 · 200 · 300 HTML · 첫 문장 · canonical
- 접근성: 링크 이름 · aria-current · 키보드 · 첫 문장이 읽기 프로그램에 읽힘 · 대비 기존 토큰
- 높이: 칩 · 입력 · 자료 없음에서 hero 높이 같음
- 리뷰(review 자리) · CI gate

## 허점
- license 는 한국수출입은행 환율만 (공공데이터포털 '이용허락범위 제한 없음' 확인) · 한국은행 ECOS 로 받는 통화는 작성 기관이 달라 비상업 조건이라 넣지 않음 → 그 통화 페이지는 license 경고가 남음
- e2e 높이 검사는 정상 자료에서 입력할 때만 · 자료 없음 상태의 높이는 단위로만 봄 (리뷰 권함 · 자료 없음 화면은 목록 자체가 없어 비교 대상이 다름)
- 봇 방문 기록이 Worker 경로 목록에 막혀 새 주소 · /budget · /flights 가 쌓이지 않음 (보호 파일 · #783 으로 분리)
