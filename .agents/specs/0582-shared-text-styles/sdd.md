# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `packages/ui/src/tokens.css` 에 Tailwind `@utility` 둘
  - `text-note`: 작은 글 크기 · 줄 높이(`--text-small` · `--text-small--line-height`) + 색 `--color-fg-2`
  - `mid-line`: `absolute inset-x-0 top-1/2 -z-10 h-px bg-on-band` 와 같은 값
  - 어드민 · 운영 둘 다 이 파일을 불러오므로 양쪽에서 씀
- `apps/web/src/shared/text/heading.ts` 새 파일: 섹션 제목 className 상수 셋
  - `SECTION_TITLE` = `font-display text-[1.75rem] leading-tight font-extrabold tracking-display text-fg sm:text-[2.25rem]`
  - `SUB_TITLE` = `text-[1.375rem] font-bold tracking-display text-fg sm:text-[1.75rem]`
  - `SHEET_TITLE` = `text-[1.25rem] font-bold text-fg`
  - Tailwind 가 `.ts` 상수 안 클래스도 찾는지 빌드 CSS 로 확인
  - 앱 공통 허용 목록(`apps/web/src/checks/role-boundary.test.ts`)에 `text` 묶음 추가 (test)
- 각 tsx 는 이름으로 바꿈 · 간격(`mt-*`) 등 나머지 클래스는 그대로 이어 붙임
- 건드린 줄 중 300자 넘는 줄은 같은 뜻으로 나눔

## 파일 계획
- packages/ui/src/tokens.css
- packages/ui/src/components/feedback/empty-state.tsx
- packages/ui/src/components/data/faq-list.tsx
- packages/ui/src/components/data/stat-tile.tsx
- packages/ui/src/components/motion/rolling-number.tsx
- apps/web/src/shared/text/heading.ts
- apps/web/src/app/design/page.tsx
- apps/web/src/features/home/destinations/destination-table.tsx
- apps/web/src/features/prices/side/country-side.tsx
- apps/web/src/features/prices/country/next-cards.tsx
- apps/web/src/features/prices/country/compare-list.tsx
- apps/web/src/features/prices/country/country-faq.tsx
- apps/web/src/features/currencies/period-chart/period-mobile.tsx
- apps/web/src/features/currencies/period-chart/period-chart.tsx
- apps/web/src/features/currencies/fx-drivers/fx-drivers.tsx
- apps/web/src/features/currencies/chips/more-sheet/chip-more-sheet.tsx
- apps/web/src/features/currencies/more/currency-more.tsx
- apps/web/src/features/currencies/detail/currency-detail.tsx
- apps/web/src/features/currencies/detail/range/range-card.tsx
- apps/web/src/features/currencies/converter/result-board.tsx
- apps/web/src/features/flights/flights-page.tsx
- apps/web/src/features/flights/mini-board.tsx
- apps/web/src/features/flights/calendar/city-sheet.tsx
- apps/web/src/features/flights/graph/metric-list.tsx
- apps/web/src/features/flights/graph/flights-graph.tsx
- apps/web/src/features/import-calc/import-price/import-price-section.tsx
- apps/web/src/features/import-calc/calculator/calc-form.tsx
- apps/web/src/features/import-calc/customs/customs-board.tsx
- apps/web/src/shared/trip/pick-trip.tsx
- apps/web/src/shared/trip/trip-switcher.tsx
- apps/web/src/checks/class-names.test.ts
- apps/web/src/checks/role-boundary.test.ts
- .changeset/0582-shared-text-styles.md
- .agents/specs/0582-shared-text-styles/prd.md
- .agents/specs/0582-shared-text-styles/sdd.md
- .agents/specs/0582-shared-text-styles/trace.md

## 계획 밖 변경 이유
<!-- 경고가 뜬 파일과 이유: - path/to/file — 이유 -->

## 위험
- 클래스 순서 · 덮어쓰기: 같은 요소에 다른 글자 크기 · 색 클래스가 함께 있으면 `@utility` 와 우선순위가 달라질 수 있음 → 그런 곳은 바꾸지 않고 sdd 에 적음
- 상수 안 클래스를 Tailwind 가 못 찾으면 스타일이 빠짐 → 빌드 CSS 확인 · 스토리북 폭별 스토리
- 소스 글자를 검사하는 기존 테스트가 옛 className 을 찾을 수 있음 → test 가 확인

## 검증 계획
- 작업 종류: 보이는 값 · 문구 (화면 모양 그대로 · 이름만 바뀜) → 새 화면 테스트 없음 · 기존 스토리북 · e2e 그대로 통과
- 테스트 위치: 단위
  - `apps/web/src/checks/class-names.test.ts`: 다섯 모양의 className 문자열이 `tokens.css` · `heading.ts` 밖 tsx 에 직접 없음 · `tokens.css` 에 `@utility text-note` · `@utility mid-line` 있음
  - 기존 소스 검사 테스트 중 옛 className 을 찾는 곳은 새 이름도 받게
- 따로 만든 Playwright 스크립트 금지
- 커밋 경고 판단: (builder 가 커밋 경고를 보고 채움 · 경고 없으면 지움)

## 허점
-
