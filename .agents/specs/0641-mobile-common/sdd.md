# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 이름과 값은 이 문서로 고정 (test 가 먼저 씀)
> 시안: 메인 폴더 `.tmp/mock-1224/` 의 `mock.css` · `mock.js` · `dock-*.png` · `new-*.png` (모양 참고용 · 코드는 옮기지 않음)

## 접근
- 폭 나누기는 CSS 만 (`max-sm` = 639px 이하). 새 폭 숫자 · 새 색 값 없음. 옅은 유리는 토큰에 `color-mix` 를 씀
- 두 폭의 요소를 모두 서버 HTML 에 그리고 CSS 로 숨김(display: none → 낭독 · 초점에서도 빠짐)

### 1. 하단 탭 바 `apps/web/src/features/tab-bar/`
- `tabs.ts` (순수): `TABS: { id, href, label }[]` 다섯 칸 · `activeTab(pathname: string): TabId | null`
  - 홈 `/` home · 환율 `/currencies/USD` rate · 여행 `/flights` trip · 물가 `/prices` prices · 직구 `/calc` calc
  - 켜짐: `/` 는 똑같을 때만 · `/currencies` 와 그 아래 · `/flights` 또는 `/budget` 과 그 아래 · `/prices` 와 그 아래 · `/calc` · 나머지 null. 끝 `/` 는 무시. `/pricesx` 처럼 이름만 앞이 같은 주소는 켜지지 않음
- `tab-bar.tsx`: `TabBar()` — 레이아웃에 한 번 (`FixedTicker` 다음 · `BackToTop` 앞)
  - 여백 `<div aria-hidden className="tab-spacer" data-testid="tab-spacer">` + `<nav aria-label="주요 페이지" data-testid="tab-bar" data-small>` 안에 링크 다섯
  - 링크: 그림(aria-hidden svg 22px · 모양은 mock.js TABS) + 글자. 켜진 탭만 `aria-current="page"`. 일반 `<a href>` (지금 메뉴와 같은 이동)
  - 그림은 `tab-icon.tsx` 로 나눔
- `use-tab-bar.ts`: `{ active, small }` — usePathname + 스크롤 방향. `data-small` 은 작을 때만 붙음(없으면 속성 없음)
  - 스크롤 판정은 지금 환율 띠의 것을 옮겨 씀: `shared/ticker/ticker.ts` 의 `nextTickerScroll` · `TICKER_TOP` · `TICKER_STEP` · `TickerScroll` 과 `use-ticker-away.ts` 를 이 폴더의 `tab-scroll.ts`(`nextScroll` · `SCROLL_TOP` · `SCROLL_STEP` · `ScrollState`) · `use-scroll-small.ts` 로 git mv. 판정 규칙은 그대로
- `tab-bar.css`
  - 변수는 `:root` 에: `--tab-h: 66px`(테두리 포함 높이) · `--tab-gap: 10px`(화면 아래 간격)
  - 기본 숨김, max-sm 에서만 보임. 폭 값: 양옆 12px · 아래 `calc(var(--tab-gap) + env(safe-area-inset-bottom, 0px))` · fixed · z-index 46 (위로 가기 45 위 · 메뉴 50 · 시트 70 · 인트로 아래)
  - 모양: 모서리 28px · 안쪽 6px · 칸 5등분(사이 0) · 칸 최소 높이 52px · 모서리 22px · 글자 11.5px 600 · 그림과 글자 사이 3px
  - 바탕 `color-mix(in srgb, var(--hav-card) 82%, transparent)` + blur 22px saturate 180% · 테두리 `--hav-fg` 10% · 그림자는 있는 토큰 중 가장 가까운 것
  - 글자 `--hav-fg-2` · 켜진 탭 글자 `--hav-figure` + 바탕 `--hav-figure` 10%
  - `prefers-reduced-transparency: reduce` 또는 backdrop-filter 를 못 쓰면 불투명한 `--hav-card`
  - `data-small`: `transform: scale(0.95)` · 360px 이상은 0.9 (폭 숫자는 tsx 의 `min-[360px]:` 로 변수만 넘김). 기준점은 아래 가운데. 전환은 transform 만 · `--duration-quick`. 키보드 초점이 안에 있으면 줄이지 않음. 움직임 줄이기에서는 전환도 크기 변화도 없음
  - `.tab-spacer`: max-sm 에서만 높이 `calc(var(--tab-h) + var(--tab-gap) * 2 + env(safe-area-inset-bottom, 0px))`
  - max-sm 의 `html` 에 `scroll-padding-bottom` 을 여백과 같은 값으로 (Tab 으로 간 요소가 탭 바 뒤에 숨지 않게)

### 2. 휴대폰에서 빼는 것
- 햄버거: `packages/ui` NavBar 에 `phoneMenu?: boolean`(기본 true = 지금 그대로). false 면 버튼 · 덮개를 그리지 않고 목록은 `hidden sm:flex`. SiteNav 가 false 를 넘김. 링크 여섯은 HTML 에 남음. 메뉴 띠 높이 그대로
- 바닥 환율 띠: `ticker.css` 의 max-sm 에서 `.rt[data-variant="fixed"]` · `.rt-spacer` 를 display: none. 휴대폰 숨김 동작(`data-away` · FixedTicker 의 away · RateTicker 의 away prop)은 쓰는 곳이 없어지므로 지움
- 홈 첫 장 안 환율 줄(variant hero)은 그대로

### 3. 위로 가기
- `style.bottom` 대신 변수 `--btt-bottom` 으로 넘기고 `back-to-top.css` 가 `bottom: var(--btt-bottom)`. max-sm 은 `calc(var(--tab-h) + var(--tab-gap) + 12px + env(safe-area-inset-bottom, 0px))`
- 640 이상 위치와 `backToTopBottom` 은 그대로

### 4. 더 보기 묶음 `apps/web/src/shared/more/`
- `more-section.tsx` (부품 하나로 셈)
  - `MoreSection({ children })`: `<section aria-labelledby>` + h2 "더 보기" + ul. testid `more-section`. 640 이상 숨김
  - `MoreRow({ id, title, note, children })`: li + 버튼(testid `more-row` · data-row=id · aria-haspopup="dialog" · aria-expanded) — 제목 16px 600 · 설명 13px `--hav-fg-2` · 둘 다 한 줄(넘치면 말줄임) · 화살표 aria-hidden · 최소 높이 60px · `press-fade`
  - 누르면 `useChipSheet` + `DetailSheet`(id `more-${id}` · title). children 은 열렸을 때만 그림
- `more.css`: 묶음 모양(카드 바탕 · 가는 선 · 모서리 18px) · 접는 칸 표시 `[data-phone-fold]`
  - max-sm 이고 스크립트가 켜져 있으면 `[data-phone-fold]` 는 display: none. 시트 안에 다시 그린 것은 이 표시를 달지 않음
  - `@media (scripting: none)`: 접은 칸은 보이고 더 보기 묶음은 숨김
- 묶음 위아래 여백 24px · 좌우 여백은 쓰는 곳이 정함
- 이 작업에서는 부품과 스토리까지. 페이지에 넣는 것은 0642 · 0643

### 5. 여행 전환 `apps/web/src/shared/nav/trip-switch.tsx`
- `TripSwitch({ page }: { page: "flights" | "budget" })`: `<nav aria-label="여행 보기" data-testid="trip-switch">` 링크 둘("여행 타이밍" /flights · "예산 여행지" /budget) · 지금 것에 aria-current="page" · 640 이상 숨김
- 모양: `--hav-surface-2` 바탕 알약 · 칸 최소 높이 44px · 14px 600 · 켜진 칸은 `--hav-card` 바탕과 `--hav-fg` 글자 · 270px 에서도 한 줄
- 넣는 곳: FlightsPage · BudgetPage 의 main 맨 위 (/budget/금액 도 같은 부품)

### 6. 자주 묻는 질문 `apps/web/src/shared/faq/`
- `FaqSection` 하나로 모음: `{ id, title, items, linkText?, track?, testId?, className? }`. country-faq · currency-detail 의 직접 그린 구역도 이 부품을 씀 (track · testid · 폭 · 글은 지금 그대로)
- `use-faq-items.ts`: `usePhone()`(shared/sheet/use-chip-sheet) 이 true 면 모든 항목의 open 을 false 로. 문항을 만드는 순수 함수와 구조화 자료는 그대로
- 첫 그림: 서버 HTML 은 처음 두 개가 open → 구역에 `data-boot` 를 달고 max-sm · 스크립트 켜짐일 때 CSS 가 답을 접힌 모양(높이 0 · + 표시)으로 그림. usePhone 이 true 가 되면 data-boot 를 뗌. 스크립트가 늦거나 실패하면 5초 뒤 CSS 가 풀어 줌 (globals.css 의 dest-list 와 같은 방식)
- 휴대폰에서 문항이 바뀌어도(예산 입력) 새 문항은 닫힌 채
- 여백: 구역 위 `mt-16` → max-sm 24px

## 대안 · 트레이드오프
- 햄버거 메뉴 코드를 지우기: @hav/ui 가 깨지는 변경(major)이 되고 되돌리기 어려움 → 선택값
- 질문을 휴대폰용 · 데스크톱용 두 벌로: 같은 글이 HTML 에 두 번 → 한 벌 + 첫 그림 CSS
- 접은 칸을 시트로 옮기기: 서버 HTML 과 어긋남 → 0629 처럼 열릴 때 한 번 더 그림
- 탭 바를 packages/ui 로: 운영만 씀 → 기능 폴더 (skip-link · back-to-top 과 같은 자리)

## 파일 계획
- apps/web/src/features/tab-bar/**
- apps/web/src/features/back-to-top/**
- apps/web/src/app/layout.tsx
- apps/web/src/shared/ticker/**
- apps/web/src/shared/nav/{site-nav.tsx,trip-switch.tsx}
- apps/web/src/shared/more/**
- apps/web/src/shared/faq/**
- apps/web/src/features/flights/flights-page.tsx
- apps/web/src/features/budget/{budget-page.tsx,budget.css}
- apps/web/src/features/prices/country/{country-faq.tsx,country-page.tsx}
- apps/web/src/features/currencies/detail/currency-detail.tsx
- packages/ui/src/components/layout/nav-bar.tsx
- .changeset/0641-mobile-common.md (@hav/web minor · @hav/ui minor)
- 테스트(test): apps/web/src/checks/** · storybook/web/stories/** · storybook/ui/stories/layout/** · apps/web/e2e/** · apps/web/e2e-responsive/**
- 보호 파일(사람 승인 뒤에만): .agents/scripts/harness.test.mjs 의 web 공통 부품 수 16 → 18 (more-section · trip-switch)
- .agents/specs/0641-mobile-common/**

## 계획 밖 변경 이유
- apps/web/src/features/currencies/search/use-search-stuck.ts — 휴대폰에 바닥 환율 띠가 없어져 검색 목록의 아래 경계를 탭 바로 재게 함 (위험 칸에 적어 둔 확인 결과)

## 위험
- 탭 바가 시트 · 인트로 · 항공 도시 시트(z-50) 위로 올라오면 안 됨 → z 46 · 인트로는 형제를 inert 로 막음(use-intro-modal). 스토리로 확인
- 위로 가기 버튼은 `header button[aria-expanded]` 로 메뉴 열림을 봄 → 버튼이 없어져도 동작 그대로인지 확인
- 붙는 검색 칸(use-search-stuck)이 --rt-h · 띠 높이를 읽으면 휴대폰 계산이 달라짐 → builder 가 확인
- 하이드레이션 뒤 질문의 open 이 바뀌며 높이가 움직이면 안 됨 → 첫 그림 CSS 의 높이와 닫힌 높이가 같아야 함
- code-style-baseline.json · raw-color-allow.json 은 보호 파일 → 막히면 멈추고 lead 에게

## 검증 계획
- 작업 종류: 숫자 · 동작 (새 동작마다 기능 테스트)
- 단위
  - tabs: 다섯 칸 주소 · 이름 · activeTab(각 칸 · 아래 주소 · 끝 `/` · /about · /updates · /pricesx)
  - tab-scroll: 옮긴 기존 테스트 그대로 (이름만)
  - checks/role-boundary 허용 목록: more · trip-switch · faq 훅
- 스토리북 스토리 (web)
  - 탭 바 270 · 390 · 639: 다섯 칸 한 줄 · 넘침 없음 · 줄어든 상태의 칸 44 × 44 이상 · 파랑 · 남색 · 흰 바탕 위 글자 대비 · 켜진 탭 · 내리면 data-small, 올리면 없음 · 문서 높이와 본문 위치 그대로 · 움직임 줄이기 · 초점이 안에 있으면 줄지 않음 · 접근성
  - 탭 바 640 · 1280: 없음 · 여백 없음
  - 시트가 열리면 탭 바 자리의 맨 위 요소가 시트 · 인트로가 열리면 탭 바가 inert
  - 위로 가기 390 · 412: 탭 바와 12px 떨어짐 · 640 이상 지금 그대로
  - 더 보기 270 · 390: 완료 기준의 줄 · 시트 · 초점 · Esc · 높이 · 긴 글 한 줄 · 640 에서 없음
  - 접는 칸 표시: 390 에서 안 보이고 renderToStaticMarkup 에 있음 · 640 에서 보임
  - 여행 전환 270 · 390 · 640
  - 질문 270 · 390: 처음부터 모두 닫힘 · 누르면 열림 · 문항이 바뀌어도 닫힘 · data-boot 상태와 닫힌 상태의 구역 높이가 같음 · 서버 HTML 에 답 글 · 1280 은 처음 두 개 펼침
  - SiteNav: 휴대폰 "메뉴 여섯 펼침" 스토리는 "버튼 없음 · 메뉴 띠 높이 그대로"로 바꿈 · 640 이상은 그대로
- 스토리북 스토리 (ui): NavBar phoneMenu=false · 기본값 스토리(nav-bar-menu)는 그대로
- 깨질 것으로 보이는 기존 테스트
  - e2e-responsive/responsive.spec.ts 28 ~ 45 (햄버거) → 탭 바 다섯 칸이 화면 안
  - e2e/helpers.ts openMenuIfCollapsed 를 쓰는 pages · home · airfare-bars (휴대폰 이동)
  - ticker-away.stories 의 390 다섯 개 → 지우고, 640 · 1280 "늘 보임"은 남김 · fixed-ticker.stories Phone · page-checks 의 390 띠 확인 → 탭 바 여백 확인으로
  - back-to-top.stories PlacePhone · 질문 270 스토리 네 개(faq-section · budget · flights · calc)
  - e2e/rate-ticker.spec.ts 의 자바스크립트 꺼짐 (휴대폰 프로젝트)
- e2e 는 새로 쓰지 않음 (team.md 의 네 경우가 아님 · 자바스크립트를 끈 화면은 있는 spec 안에서 탭 바 링크 확인만 더함)
- 미리보기에서 390 · 270 · 1280 확인: 여섯 페이지 + /budget/금액 · /about · 홈 인트로. 시안 `dock-*.png` 와 나란히 비교 캡처 (test)
- 읽기 · 찾기 · CI 로그는 자리 서브에이전트

## 계획과 달라진 점
- 탭 바의 움직임 줄이기는 tab-bar.css 가 아니라 tab-bar.tsx 의 motion-reduce 클래스로 함 (기존 코드 규칙)

## 커밋 경고 판단
- `mx-auto max-w-page`: 그대로 둠. 폭은 이미 토큰
- `bg-surface text-fg`: 그대로 둠. 페이지 바탕 토큰 두 개뿐
- `mt-2 text-note`: 그대로 둠. 글자 모양은 이미 공통이고 위 간격만 겹침
