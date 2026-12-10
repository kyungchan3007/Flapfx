# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- API (apps/api/src/features/prices/)
  - store.ts: `imfLevels(d1)` 읽기 추가
  - levels.ts: `relativeLevels(base, rows)` 결과에 base === "KOR" 일 때 `imfRelative(imfRows)` 한 줄을 넣음(대만이 세계은행에도 있으면 세계은행 우선 · 지금은 없음) · 정렬 그대로
  - routes.ts: 두 읽기를 합쳐 응답 · 응답 캐시: IMF 저장 때도 캐시를 비우는지 확인(없으면 saveImfLevels 에 clearApiCache)
  - 계약(PriceLevels) 모양 그대로 · 한 줄 늘어남
- 웹 기준 문구: apps/web/src/features/about/criteria.ts (+ test) · 물가 화면 빠진 나라 안내에서 대만 문구 · docs/domain/travel-price.md 화면 규칙 줄
- /budget (새)
  - apps/web/src/app/budget/page.tsx (빌드 때 api.airfareCalendar · api.priceLevels)
  - apps/web/src/features/budget/
    - budget-rank.ts (순수: 도시 → 나라(TRAVEL_CITIES 도시 이름) · 최저가(cheapestDay) · 체류비(budgetOf) · 합계 · 정렬 · 예산 안 · 밖 · 요약 문구 · 금액 표기)
    - use-budget-rank.ts (입력 상태 · 칩 · 입력 거르기 parseDaily)
    - budget-page.tsx · budget-summary.tsx · budget-row.tsx · budget-inputs.tsx (로직 없음) · budget.css
  - 국기: @hav/ui/data/flag · 나라 alpha-2 는 TRAVEL_COUNTRIES
  - sitemap: apps/web/src/shared/site.ts PUBLIC_PAGES · 메뉴(nav)는 넣지 않음
  - resp-audit: apps/web/e2e/resp-audit.spec.ts VARIANTS 에 /budget · .agents/e2e-map.json 에 "apps/web/src/app/budget/" · "apps/web/src/features/budget/"
- 높이: 순위 목록 줄 수 = 자료 도시 수 고정 · 나눔 줄은 목록 안 한 줄 · 요약 카드 두 줄 고정

## 파일 계획
- builder
  - apps/api/src/features/prices/levels.ts · store.ts · routes.ts
  - apps/web/src/app/budget/page.tsx (새)
  - apps/web/src/features/budget/** (새)
  - apps/web/src/shared/site.ts
  - apps/web/src/features/about/criteria.ts · 물가 화면 빠진 나라 안내 파일(대만 문구가 있는 곳)
  - docs/domain/travel-price.md
  - .changeset (@hav/api · @hav/web · 등급 확인 뒤)
- test (숫자 · 동작 · 사용자 조건 → 요구마다 · 새 페이지라 e2e 넘침 검사 한 줄)
  - apps/api/src/features/prices/*.test.ts (응답 대만 줄)
  - apps/web/src/features/budget/*.test.ts
  - apps/web/src/features/about/criteria.test.ts (문구)
  - storybook/web/stories/budget/*.stories.tsx
  - apps/web/e2e/resp-audit.spec.ts · .agents/e2e-map.json
- lead: .agents/specs/0537-budget-ranking/**

## 계획 밖 변경 이유
- packages/shared/src/domain/travel.ts: budgetOf · parseDaily 를 옮김 (기능 폴더끼리 가져오기 금지 · prices/budget/budget.ts 는 다시 내보냄 · 식 그대로)
- apps/web/src/shared/nav/nav-links.ts: Page 유니온에 "budget" (페이지 이름 타입 · 메뉴 배열에는 넣지 않음)

## 위험
- 물가 응답에 대만이 들어가면 /prices 목록 · 나라 페이지 · 통화 페이지에도 대만이 나옴 (사용자 결정으로 받아들임) · 화면이 깨지지 않는지 고른 spec · 전체 e2e 로 확인
- 운영 D1 에 IMF 값은 매월 1일 첫 수집 뒤 생김 → 그 전에는 대만이 예산 순위 · 물가에 없음 ("운영에 자료가 생기기 전까지…" 안내)
- 항공권 응답에는 지금 16곳(새 4곳 없음 · 파리 · 쿠알라룸푸르 포함) · 사용자 결정대로 자료 있는 도시만
- 버전: @hav/api 응답에 줄 추가(minor 제안) · @hav/web 새 화면(minor) · 머지 전 사용자 확인

## 검증 계획
- test: 단위 · 스토리 · 새 resp-audit 줄 로컬 · CI 고른 spec
