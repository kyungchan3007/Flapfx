# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 이름과 값은 이 문서로 고정 (test 가 먼저 씀)

## 접근
- 접은 값은 지금 요소를 CSS 로만 숨김(display: none). HTML 에 남고 접근성 트리에서는 빠짐
- 시트는 열렸을 때만 그림. 폭을 재는 새 JS 는 만들지 않음
- `packages/ui` 는 바꾸지 않음

### 1. 공통 시트
- `features/flights/detail-sheet.tsx` → `shared/sheet/detail-sheet.tsx` 로 옮김(git mv · 모양과 동작 그대로). 쓰는 세 곳은 `@/shared/sheet/detail-sheet` 로 가져옴
- `SheetButton` 의 sheet 는 `{ btnRef, open?, show }` 만 받음. open 이 없으면 aria-expanded 를 달지 않음(둘러보기 버튼용 · 열린 동안 뒤 화면은 모달이 가림)

### 2. 지표 목록 (features/currencies/fx-drivers)
- 새 `fx-row-view.ts` (순수)
  - `driverFact(card: DriverCard): string` — legend 가 있으면 " · " 로 이음, 없으면 fact, 둘 다 없으면 ""
  - `type SparkBar = { x: number; y: number; width: number; height: number; negative: boolean }`
  - `sparkBars(plot: BarPlot): SparkBar[]` — 좌표는 0 ~ 100. 칸 폭 = 100 / bars.length · 막대 폭은 칸의 0.7 · x 는 칸 왼쪽(i × 칸 폭). y · height 는 plot.bars 의 top · height 그대로(0 기준 위아래). null 은 건너뛰되 다음 막대의 칸은 그대로
  - 선은 plot.lines 의 path 를 같은 0 ~ 100 상자에 그대로 그림(later 는 그리지 않음) → 계산 없음
- 새 `fx-driver-row.tsx`: `FxDriverRow({ card, months, axis })` — li 하나
  - `useChipSheet()` 를 줄마다 씀. 버튼: testid `fx-open` · data-card=card.id · aria-haspopup="dialog" · aria-expanded · ref=btnRef · onClick=show · `press-fade` · 최소 높이 4.25rem · 모든 글 한 줄
  - 안: 이름(0.9375rem 굵게) · 설명 driverFact(0.8125rem) · 작은 그래프 52×28(aria-hidden · testid `fx-spark` · viewBox 0 0 100 100 · preserveAspectRatio none · overflow visible) · 값(1.25rem 굵게 · 없으면 "–")과 단위(0.8125rem) · 꺾쇠 8×14(aria-hidden)
  - 색: 선은 data-country 의 지금 색 · 막대는 --hav-cheap · 음수는 --hav-expensive
  - 시트: `DetailSheet` id `fx-sheet` · title=card.title. 안은 새 부품 `FxSheetBody`
- 새 `fx-sheet-body.tsx`: `FxSheetBody({ card, months, axis })`
  - 자기 `useFxDrivers(months.length)` 를 씀. 구역의 고른 달과 섞이지 않고 닫으면 처음으로 돌아감
  - `<div className="fxd fxd-sheet">` 안에 `FxDriverCard` + 그 카드만 읽는 `FxAnnounce`
- 새 `fx-announce.tsx`: `FxAnnounce({ cards, index })` — 지금 fx-drivers.tsx 의 aria-live 문단을 그대로 옮긴 부품. 구역과 시트가 함께 씀
- `fx-drivers.tsx`: .fxd-cards 앞에 `<ul data-testid="fx-list" className="fxd-list">`. 제목 · 설명 · 꼬리 글 · 값 표는 그대로
- `fx-drivers.css`
  - 기본: .fxd-list 숨김. `@variant max-sm`: .fxd-list 보임 · 구역의 .fxd-cards 숨김
  - 네 줄의 그래프 · 값 칸이 세로로 맞게 목록이 열을 정하고 li · 버튼은 subgrid: `minmax(0,1fr) 52px minmax(6.25rem,auto) 0.5rem` · column-gap 0.625rem · 줄 사이와 위아래 가는 선 --hav-line
  - .fxd-sheet: --fxd-plot-h 160px · --fxd-side 3.75rem · 카드의 테두리 · 안쪽 여백 · 바탕 없음 · .fxd-name 숨김(시트 제목과 겹침). max-sm 의 .fxd 값보다 우선해야 함
  - `@media (scripting: none)`: 휴대폰에서도 카드를 보이고 목록을 숨김
- 380 · 340 기준은 CSS 에 폭 숫자를 쓰지 않고(커밋 전 검사가 막음) tsx 의 `max-[380px]:` · `max-[340px]:` 로 씀
  - 380 미만: 작은 그래프 숨김 · 열은 이름 / 값 / 꺾쇠
  - 340 미만: 이름 · 값 · 꺾쇠가 윗줄, 설명이 아랫줄 전체 폭 · 값 1.0625rem
  - 칸 나누기는 변수(예: --fxd-cols)로 넘겨 CSS 와 tsx 가 한 곳만 정하게

### 3. 둘러보기 표 (features/currencies/browse · more)
- `rate-table.ts` 에 `BRIEF_ROWS = 5` · `isExtraRow(index: number): boolean`(index >= 5) · `allText(count: number): string`(`${count}개 통화 모두 보기`)
- `currency-table.tsx`: `CurrencyTable({ items, brief = false })`. brief 이고 줄이 5개를 넘을 때만 nav 에 `data-brief`, 순번(두 단을 이은 차례) 5 부터의 li 에 `data-extra`
- 새 `currency-table.css`: `@variant max-sm` 에서 `[data-brief] [data-extra]` 숨김 · `@media (scripting: none)` 에서는 보임
- `browse-list.tsx`: `BrowseList({ brief = false })`. 표 아래(위 간격 1.125rem) `SheetButton` testid `currency-all` · sm:hidden · 자바스크립트가 꺼진 화면에서는 숨김. 줄이 5개를 넘을 때만 그림
- `currency-detail.tsx`: 환율이 있는 화면은 `<BrowseList brief />`, 못 받은 화면은 지금 그대로 `<BrowseList />` (시트를 여는 CurrencyMore 가 없음)
- 시트 열기 연결: 시트 상태는 지금처럼 CurrencyMore 안에 둠(뒤로 가기로 통화가 바뀌면 함께 사라짐 · 공통 틀로 올리면 열린 채 남음)
  - `MoreValue` 에 `opener: RefObject<((from: HTMLElement) => void) | null>`. MoreProvider 가 만들고 use-currency-more 가 effect 로 넣고 치울 때 비움. ref 는 훅 파일(use-more-context.ts 또는 use-picked-currency.ts)에서 만듦
  - 새 `use-browse-all.ts`: `useBrowseAll()` → `{ btnRef, show }`. show 는 opener.current?.(btnRef.current)
- `use-currency-more.ts`
  - 시작 요소 ref 를 따로 둠(`from`). useSidePanel 의 origin 은 from · 큰 버튼에서 열면 from = 큰 버튼, 표 버튼에서 열면 from = 표 버튼. 닫힌 뒤 초점은 from 으로
  - 늘어나며 잠깐 보이는 글(label)은 누른 버튼의 글: 큰 버튼 MORE_TITLE · 표 버튼은 allText
  - 닫을 때 from 이 안 보이면(폭이 넓어져 display: none) moveOrigin 으로 큰 버튼에 돌려줌
  - 큰 버튼의 aria-expanded · 국기 · 고른 통화 동작은 지금 그대로
- 줄을 고르면 환율 자리까지 올라가며 바뀌는 지금 동작(use-currency-pick)은 그대로

### 4. 1년 흐름 (features/currencies/period-chart/period-mobile.tsx)
- 최고 · 평균 · 최저 dl: 세 칸 `grid-cols-[repeat(3,auto)] justify-between`, 칸마다 이름 위 · 값 아래 왼쪽 맞춤. testid 는 그대로

## 대안 · 트레이드오프
- 카드를 시트로 옮기기(시안의 mock.js 방식): 서버 HTML 과 React 가 어긋남 → 시트가 열릴 때 같은 부품을 한 번 더 그림
- 시트 상태를 MoreProvider 로 올리기: 뒤로 가기 때 열린 시트가 다음 통화 화면에 남음 → opener 연결만
- 못 받은 화면에도 시트를 따로 두기: 부품이 늘고 큰 버튼 없는 시트가 생김 → 표 전체를 보임(지금 모습)
- 작은 그래프용 축을 새로 계산: 큰 그래프와 모양이 달라질 수 있음 → 같은 좌표를 줄여 씀

## 파일 계획
- apps/web/src/shared/sheet/detail-sheet.tsx (features/flights/detail-sheet.tsx 에서 옮김)
- apps/web/src/features/flights/{window/window-months.tsx,calendar/airfare-calendar.tsx,graph/peak-sheet.tsx} (가져오는 경로만)
- apps/web/src/features/currencies/fx-drivers/{fx-drivers.tsx,fx-drivers.css,fx-row-view.ts(새),fx-driver-row.tsx(새),fx-sheet-body.tsx(새),fx-announce.tsx(새)}
- apps/web/src/features/currencies/browse/{browse-list.tsx,currency-table.tsx,currency-table.css(새),rate-table.ts}
- apps/web/src/features/currencies/more/use-browse-all.ts(새)
- apps/web/src/features/currencies/more/{more-provider.tsx,use-more-context.ts,use-picked-currency.ts,use-currency-more.ts,currency-more.tsx}
- apps/web/src/features/currencies/detail/currency-detail.tsx
- apps/web/src/features/currencies/period-chart/period-mobile.tsx
- .changeset/0629-currency-mobile.md (@hav/web minor)
- 테스트(test): apps/web/src/features/currencies/fx-drivers/fx-row-view.test.ts(새) · apps/web/src/features/currencies/browse/rate-table.test.ts · apps/web/src/checks/{role-boundary,pages-redesign}.test.ts · storybook/web/stories/currencies/** · 깨지는 기존 e2e(apps/web/e2e/**)
- .agents/specs/0629-currency-mobile/**

## 계획 밖 변경 이유
-

## 위험
- 통화 시트의 시작 요소가 둘이 됨 → 큰 버튼 쪽 지금 동작(국기 날아가기 · 고른 통화 국기 · 초점)이 그대로인지 side-panel · side-fly 스토리로 확인
- .fxd 값을 시트가 덮어써야 함 → 선택자 우선순위. 270 폭 시트에서 끝 숫자 · 말풍선이 넘치지 않는지 확인
- subgrid 안에서 폭별로 열 수가 바뀜 → 380 · 340 경계 양쪽에서 네 줄이 맞는지 확인
- code-style-baseline.json 은 보호 파일 → className 안 조건 · 삼항 안 삼항 · CSS 폭 숫자를 늘리지 않음. 막히면 멈추고 lead 에게

## 검증 계획
- 작업 종류: 숫자 · 동작 (새 동작마다 기능 테스트)
- 단위
  - fx-row-view: driverFact(범례 · fact · 미수신) · sparkBars(양수만 · 음수 섞임 · null 칸 건너뜀 · 값이 하나도 없음)
  - rate-table: isExtraRow 4 · 5 · allText
  - checks/role-boundary 허용 목록에 sheet/detail-sheet.tsx
- 스토리북 스토리
  - 지표(390 · 넘침은 270 · 320 · 339 · 340 · 379 · 380 · 390 · 639): 네 줄 · 높이 같음(전체 · 일부 실패 · 모두 실패) · 그래프가 같은 세로줄 · 넓은 글꼴에서도 안 겹침
  - 지표 시트(270 · 390): 네 개 각각 열기 · 제목 · 말풍선에 원/달러 · 끝 숫자가 시트 안 · 초점 · ✕ · 바깥 · Esc · 다시 열면 고른 달 없음 · 접근성
  - 표(390): 5줄 · 버튼 글의 숫자 = 통화 수 · 열어도 scrollY 그대로 · 25줄 · 닫으면 초점이 이 버튼 · 큰 버튼으로 열면 초점이 큰 버튼 · 오늘 환율 없음은 표 전체와 버튼 없음
  - 1년 흐름(270 · 390): 세 칸 같은 줄 · 기간을 바꿔도 높이 그대로
  - 640 · 1280: 목록 · 새 버튼 없음 · 카드 네 장 · 표 전체
  - 서버 HTML: 통화 링크 25개 · 카드 네 장 (renderToStaticMarkup)
- 깨질 것으로 보이는 기존 기대값(640 미만에서 카드 · 표 줄 · 세로 세 줄을 보던 것): fx-drivers.stories 의 270 ~ 591 묶음 · fold.stories 의 CurrentInset(지금 통화 줄이 접힘) · detail.stories · detail-marks.stories · e2e currency-switch.spec
  - 휴대폰 카드의 그래프 · 말풍선 확인은 지우지 말고 시트 안에서 보게 옮김. 넓은 폭 기대는 그대로
- e2e 새로 쓰지 않음 (team.md 의 네 경우가 아님) · 고친 spec 만 로컬에서 · 따로 만든 Playwright 스크립트 금지
- 미리보기에서 1280 · 390 확인과 시안 비교 캡처(/currencies/USD · /currencies/JPY · 시트 셋 · 270 지표 목록) (test)
- 읽기 · 찾기 · CI 로그는 자리 서브에이전트

## 계획과 달라진 점
- `use-browse-all.ts` 는 browse/ 가 아니라 more/ 에 둠: browse/ 의 훅(use-*.ts)이 5개가 되어 role-boundary("한 폴더에 4개 초과 금지")에 걸림 · 이 훅은 more 컨텍스트만 읽음
- `MoreValue.opener` 는 ref 가 아니라 `{ set, open }` 객체: 컨텍스트로 받은 ref 의 .current 를 effect 에서 바꾸면 react compiler 규칙(immutability)에 걸림 · 객체는 use-picked-currency.ts 의 useMemo 로 한 번 만들고 안쪽 ref 에 넣고 뺌 · 동작은 같음
- 리뷰 지적(꼭 고침) 반영: 표 버튼으로 연 채 폭이 640 이상이 되면 Esc 로 닫을 때 초점이 사라짐
  - 원인: Esc 는 useSidePanel 이 hide() 를 바로 불러 use-currency-more 의 close() 안 보정(moveOrigin)을 거치지 않음
  - 고침: 보정을 함수 하나로 떼어 close() 와, 열린 동안 document 의 keydown 캡처 단계 Esc 에서 함께 부름. 닫기 자체는 지금처럼 useSidePanel 이 함 · packages/ui 는 그대로
- 파일 계획 밖 추가: storybook/web/stories/sheet/detail-sheet.stories.tsx
  - 이유: DetailSheet 가 web 공통 부품이 되어 하네스가 "부품마다 스토리 하나"를 요구함
- 보호 파일(사람 승인 필요 · 승인 전에는 바꾸지 않음): .agents/scripts/harness.test.mjs 의 web 공통 부품 수 15 → 16
  - 이유: 같은 부품을 공통 자리로 옮겨 하나 늘었음 · 전례는 작업 0575 · 0620
- 270 지표 줄: 값이 이름보다 1px 위 (시안은 같은 줄). 차이가 작아 그대로 둠

## 커밋 경고 판단
- 머지 뒤 나온 경고 5건을 작업 0631(#912)에서 판단함
- 닫기 버튼(`press tap-44 grid size-11 …`): 묶음. 0631 에서 공통 부품 SheetHead 로
- `mx-auto max-w-page`: 그대로 둠. 폭은 이미 토큰
- `h-4 w-6 shrink-0`: 그대로 둠. 국기는 이미 공통 부품
- `mt-2 text-note`: 그대로 둠. 글자 모양은 이미 공통이고 위 간격만 겹침
- `text-small whitespace-nowrap text-fg-2`: 그대로 둠. 역할이 서로 다름
