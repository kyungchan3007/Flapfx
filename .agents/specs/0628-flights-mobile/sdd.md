# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 이름과 값은 이 문서로 고정 (test 가 먼저 씀)

## 접근
- 접은 값은 지금 요소를 CSS 로만 숨김(display: none). HTML 에 그대로 남고, 넓은 화면과 같은 한 벌이라 같은 내용이 HTML 에 두 번 생기지 않음
- 시트는 열렸을 때만 그림(도시 시트와 같음). SidePanel 의 closed 는 쓰지 않음
- 폭을 재는 새 JS · 새 폭 숫자는 만들지 않음. 폭 나누기는 있는 CSS 기준(591.98 블록 · max-sm)만

### 1. 공통 시트
- `packages/ui` SidePanel 에 `fit?: boolean`(기본 false). layout="sheet" 일 때 높이를 h-(--sheet-h) 대신 max-h-(--sheet-h) 로 두어 내용 높이만큼만 올라옴. 다른 화면은 값을 주지 않아 그대로
- `apps/web/src/shared/sheet/use-chip-sheet.ts`
  - `pick` 을 선택 인자로: `useChipSheet(pick?)`. 고를 것이 없는 시트(요일 · 최고 최저)도 씀
  - 시트가 열린 채 폭이 바뀌어 연 버튼(btnRef)이 안 보이게 되면(display: none) 닫음. resize 때 버튼의 보임을 봄 · 폭 숫자를 쓰지 않음. 도시 시트의 지금 닫기 규칙은 그대로
- 새 `apps/web/src/features/flights/detail-sheet.tsx` (그리기만)
  - `SheetButton({ sheet, testId, className?, children })`: type="button" · ref=sheet.btnRef · aria-haspopup="dialog" · aria-expanded=sheet.open · onClick=sheet.show · "다시 보기" 와 같은 알약 모양 · min-h-11
  - `DetailSheet({ sheet, id, title, children })`: sheet.mounted 일 때만 SidePanel layout="sheet" fit sheetHeight={80}
    - testId=id · backdropTestId=`${id}-backdrop` · 닫기 testid=`${id}-close` · 제목 id=`${id}-title`
    - 머리 · 닫기 모양은 city-sheet.tsx 와 같음 · 본문은 [data-scroll-ok] · 아래 안전 영역만큼 여백

### 2. 월별 막대 (features/flights/window)
- window-months-view.ts: `WindowMonth` 에 `key: boolean`(= tone !== null || now). windowMonths 가 채움
  - 최저 · 최고 · 이번 달이 모두 다르면 3개 · 이번 달이 최저나 최고면 2개 · nowMonth 가 null 이면 2개
- 새 month-bars.tsx: 지금 window-band 안 버튼 묶음을 옮긴 부품. 구역과 시트가 함께 씀
  - 구역: testid 는 지금 그대로(window-band · window-month) · 묶음에 `data-brief` · 버튼에 `data-key`(key 일 때만)
  - 시트: window-sheet-band · window-sheet-month · data-brief 없음. wm-line · wm-slide 는 구역에만
- window-months.css 의 있는 591.98 블록 안에만 더함: `.wm-band[data-brief] .wm-btn:not([data-key])` 숨김 · 12달 버튼 보임. 블록 밖 기본은 12달 버튼 숨김
- 버튼 줄: SheetButton "12달 모두 보기"(testid window-all) + 지금 "↻ 다시 보기" 를 flex-wrap 한 줄로. 넓은 화면에서 다시 보기 단추와 설명 글의 자리 · 크기는 지금 그대로
- use-window-months.ts 가 `sheet`(useChipSheet)를 돌려줌. 고르면 sheet.choose → 닫힌 뒤 pick(달). 시트 id window-sheet

### 3. 요일별 (features/flights/calendar)
- .af-side 를 max-sm 에서 숨김. airfare-motion 의 화면 관찰은 바꾸지 않음
- 요일 줄을 새 week-bars.tsx 로 뺌: `WeekBars({ bars, grown, testId })`. 구역은 지금 testid 그대로 · 시트는 airfare-week-sheet-row 이고 grown 을 true 로 주어 처음부터 끝 모양
- "가장 저렴한 요일" 의 dd.big 안에 값과 SheetButton "요일별 보기"(testid airfare-week-open · sm:hidden). max-sm 에서만 양끝 배치 · 버튼은 본문 글꼴
- 시트 id airfare-week-sheet · 값은 view.weekBars(지금 고른 도시)
- 시트는 .af 밖(portal)이라 .af-sheet 처럼 색 이름을 다시 정하는 규칙이 필요함(--blue · --ink · --sub · --line · --face)

### 4. 지표 목록 · 최고 최저 (features/flights/graph)
- metric-list.tsx: 줄을 두 칸 격자로. 왼쪽 이름과 작년 대비(또는 안내 글), 오른쪽 그래프(약 52×28) → 값(약 1.25rem). 그래프가 비어도 줄 높이는 같음
  - 360 미만은 max-[360px]: 로 그래프와 안내 글(note)을 숨김. 작년 대비 글은 숨기지 않음
  - 글자판 묶음(metric-cheap-board)은 목록에서 빼 시트로 옮김. useMetricList 는 rows 만
- 새 peak-sheet.tsx: 목록 아래 가는 선과 SheetButton "최고 · 최저 보기"(testid peak-open), 시트 id peak-sheet
  - metric-list 안이 아니라 그 다음 형제로 둠
  - 시트: 글자판(이름 · MiniBoard · "같은 달 평균 기준", testid metric-cheap-board) → 최고(peak-max) → 최저(peak-min). 원/달러 없음
  - 글자판 자료는 metricCheap(cheaps) · 최고 최저는 strip. 한쪽이 없으면 그 부분만 빼고, 둘 다 없으면 버튼도 없음(지어내지 않음)
- 새 strip-stat.tsx: 점 · 큰 글 · 작은 글 한 묶음. 지금 flights-strip 세 칸과 시트가 함께 씀
- flights-page.tsx: FlightsMetricList 다음에 PeakSheet · flights-strip 에 max-sm:hidden. 넓은 화면 카드는 그대로

### 5. 환율 띠 (shared/ticker)
- ticker.ts 순수 함수
  - `TICKER_TOP = 120` · `TICKER_STEP = 8` · `type TickerScroll = { y: number; away: boolean }`
  - `nextTickerScroll(prev: TickerScroll, y: number, max: number): TickerScroll`
    1. y 를 0 ~ max 로 자름 (iOS 끌어당김에 흔들리지 않음 · max 가 음수면 0)
    2. y <= TICKER_TOP 이면 { y, away: false }
    3. |y - prev.y| < TICKER_STEP 이면 prev 그대로 (천천히 움직여도 쌓여서 판정됨)
    4. 그 밖은 { y, away: y > prev.y }
- 새 use-ticker-away.ts: `useTickerAway(pathname)` → boolean. scroll 을 passive + rAF 로 묶어 읽음 · 방향이 바뀔 때만 다시 그림 · 주소가 바뀌면 지금 자리에서 보임으로 다시 시작
- fixed-ticker.tsx 가 RateTicker 에 `away` 를 넘기고 RateTicker 는 `data-away` 만 달음(숨길 때만 · 보일 때는 속성 자체가 없음). hero 는 넘기지 않음
- ticker.css, max-sm 에서만
  - 고정 띠 transition: transform (토큰 --duration-quick · --ease-out-soft)
  - `.rt[data-variant="fixed"][data-away]:not(:has(:focus-visible))` → translateY(calc(100% + 24px)). 24px 은 위쪽 그림자까지 감추는 값
  - 움직임 줄이기: 이 파일에 이미 있는 블록 안에 transition: none 을 더함(블록을 새로 만들지 않음)
- rt-spacer · 맨 위로 단추의 위치는 그대로 (단추가 따라 움직이지 않음)
- use-search-stuck.ts: 목록 최대 높이를 띠의 지금 top 이 아니라 "화면 높이 - 띠 높이(offsetHeight)" 로 계산. 띠가 숨거나 움직이는 중에도 목록 높이가 그대로이고 다시 나온 띠와 겹치지 않음

## 대안 · 트레이드오프
- 시트 내용을 closed 로 미리 그림: 같은 값이 HTML 에 두 번 들어가고 testid 도 겹침 → CSS 로 숨긴 원래 요소로 충분
- 시트 높이를 고정 %로: 짧은 시트 아래에 빈 칸이 남아 시안과 다름 → fit 추가 (@hav/ui 등급이 생김)
- useSidePanel 을 바로 씀: 닫힌 뒤 초점 되돌리기를 다시 만들어야 함 → use-chip-sheet 의 pick 을 선택으로
- 고른 달 줄도 보이게: 달마다 줄 수가 바뀌어 아래가 밀림 → 하지 않음
- 띠 초점을 JS 로 판단: :focus-visible 한 줄이면 되고 손가락 누름에는 걸리지 않음

## 파일 계획
- packages/ui/src/components/layout/side-panel.tsx
- apps/web/src/shared/sheet/use-chip-sheet.ts
- apps/web/src/shared/ticker/{ticker.ts,fixed-ticker.tsx,rate-ticker.tsx,ticker.css,use-ticker-away.ts(새)}
- apps/web/src/features/currencies/search/use-search-stuck.ts
- apps/web/src/features/flights/{flights-page.tsx,detail-sheet.tsx(새),strip-stat.tsx(새)}
- apps/web/src/features/flights/window/{window-months.tsx,month-bars.tsx(새),window-months-view.ts,use-window-months.ts,window-months.css}
- apps/web/src/features/flights/calendar/{airfare-calendar.tsx,week-bars.tsx(새),airfare-calendar.css}
- apps/web/src/features/flights/graph/{metric-list.tsx,use-metric-list.ts,peak-sheet.tsx(새)}
- .changeset/0628-flights-mobile.md (@hav/web) · .changeset/0628-side-panel-fit.md (@hav/ui · 새)
- 테스트(test): apps/web/src/shared/ticker/ticker.test.ts · apps/web/src/features/flights/window/window-months-view*.test.ts · apps/web/src/checks/{role-boundary,flights-window}.test.ts · storybook/web/stories/{flights,ticker,shell}/** · storybook/ui/stories/layout/side-panel.stories.tsx
- .agents/specs/0628-flights-mobile/**

## 계획 밖 변경 이유
-

## 위험
- 띠는 홈 밖 모든 화면에 있음 → 여백(rt-spacer)과 문서 높이는 건드리지 않고 transform 만
- use-chip-sheet 는 통화 칩 · 도시 칩도 씀 → pick 을 주는 지금 쓰임은 동작이 같아야 함. 두 화면의 버튼은 열린 동안에도 보이므로 새 닫기 규칙에 걸리지 않음
- window-band 를 부품으로 옮기며 넓은 화면 모양이 달라질 수 있음 → 구조 · class 그대로 옮김
- code-style-baseline.json 은 보호 파일 → 새 폭 숫자 · 움직임 줄이기 질의 · className 안 조건을 CSS · tsx 에 늘리지 않음. 막히면 멈추고 lead 에게

## 검증 계획
- 작업 종류: 숫자 · 동작 (새 동작마다 기능 테스트)
- 단위
  - window-months-view: key 가 3개 · 2개(이번 달 = 최저 · 이번 달 = 최고) · nowMonth null 2개 · 달 순서 그대로
  - ticker: nextTickerScroll 의 네 규칙 · 천천히 8px 쌓임 · 맨 위 120 · 음수와 max 넘는 값
  - checks/role-boundary 허용 목록에 ticker/use-ticker-away.ts · flights-window 의 testid 위치 변화 반영
- 스토리북 스토리
  - flights(390 · 넘침은 270 · 320 · 360 · 390): 시트 세 개 열기 · 초점 · ✕ · 바깥 · Esc · 초점 되돌아옴 · 접근성
  - 12달 시트에서 달을 고름 → 닫히고 window-value 가 그 달 · 아래 위치 그대로
  - 도시를 바꾼 뒤 요일 시트 값이 그 도시
  - 목록 한 줄 배치 · 359 에서 그래프와 안내 글 숨김 · 360 에서 보임
  - 1280: 새 버튼 없음 · 12달 막대 · 요일 막대 · flights-strip 보임 / 600: 세로 막대 12개 · 12달 버튼 없음
  - 접은 값이 서버 HTML 에 있음(renderToStaticMarkup)
  - ticker(390): 내리면 숨음 · 올리면 나옴 · 초점이 있으면 보임 · 움직임 줄이기는 전환 없음 · 문서 높이 그대로 / 1280: 내려도 보임
  - side-panel: fit 이면 내용 높이 · 넘치면 최대 높이에서 스크롤 · 기본은 지금 그대로
- 깨질 것으로 보이는 기존 기대값: window.stories.tsx:290 · 307-311 · flights.stories.tsx:49-52 · 395-474 · shell/page-checks.stories.tsx:286-306 (휴대폰 폭에서 바뀐 요구에 맞게 고침 · 넓은 폭 기대는 그대로)
- e2e 새로 쓰지 않음 (team.md 의 네 경우가 아님) · 로컬 e2e 없음 · 따로 만든 Playwright 스크립트 금지
- 미리보기에서 1280 · 390 확인과 시안 비교 캡처 (test)
- 읽기 · 찾기 · CI 로그는 자리 서브에이전트

## 계획과 달라진 점
- `useTickerAway(pathname)` → `useTickerAway()`: role-boundary 가 .tsx(fixed-ticker)의 next/navigation 훅 직접 호출을 막아, 주소는 use-ticker-away.ts 안에서 읽음 (동작 같음)
- `flights-window.test.ts` 는 window-band · window-month · "달 고르기" 를 window-months.tsx 에서 찾음 → 부품(month-bars.tsx)으로 옮겨 2건 실패 · 테스트 쪽 수정 필요 (builder 는 테스트를 고치지 않음)
- 지표 목록 360 미만(ListWideFont 270 넓은 글꼴에서 이름 넘침): 이름이 두 칸을 쓰는 윗줄, 아랫줄은 왼쪽 작년 대비 · 오른쪽 값(원/달러는 값만 오른쪽) · 360 이상은 시안 그대로 · metric-list.tsx 의 max-[360px]: 만 씀

## 커밋 경고 판단
- 경고만 남음(차단 없음): airfare-calendar.tsx 의 className 안 조건이 3 → 2 로 줄어 기준을 낮추라는 안내 — code-style-baseline.json 은 보호 파일이라 건드리지 않음(lead 판단) · 같은 className 반복 경고는 기존 문구라 그대로
