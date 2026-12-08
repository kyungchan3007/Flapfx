# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 시안: 메인 폴더 `.tmp/handoff-flights-mobile/mock.png` · `mock.html` (git 밖)

## 접근
- 화면 폭 나누기는 CSS 만 쓴다 (`max-[360px]:` 변형 · Tailwind 4 의 `max-[Npx]` 는 width < N 이라 `max-[359px]` 로는 359 폭이 빠짐 · builder 컴파일 확인). JS 로 폭을 재지 않는다 → 정적 빌드 · 첫 화면에서 높이가 흔들리지 않음.
  - 지금 그래프 묶음(`FlightsGraph`)과 오른쪽 칸(`yoy-cards`)은 `max-[360px]:hidden` (오른쪽 칸은 `yoy-cards` 를 감싼 칸째 숨겨 빈 점선 칸이 남지 않게).
  - 새 목록(`FlightsMetricList`)은 `hidden max-[360px]:block`. 360 이상 DOM 모양 · 클래스는 그대로라 넓은 화면 변화 없음.
- 목록 줄 계산은 순수 함수 `metric-list-view.ts` 에 둔다 (tsx 에 로직 없음 · 코드 구조 기준).
  - 입력: 국제항공료 · 해외단체여행비 지수(`air` · `tour`) · 원/달러 월평균(`fxMonthly`) · 가장 저렴한 달 카드(`cheaps`).
  - 줄: `{ id, name, value, change: { kind: "up" | "down" | "flat" | "none", text } | null, note?, spark: string(경로) }`
    - air · tour: 이름 · 달 · 값은 기존 `yoyCard` · `latestNumbers` 와 같은 값을 쓴다 (계산을 새로 만들지 않음 · 같은 기준선 `YOY_EDGE`).
    - 오름 = "▲ 작년보다 +N.N%" · 내림 = "▼ 작년보다 -N.N%" · 기준 안 = 기호 없이 글자만 · 작년 값 없음 = "작년 값 없음".
    - fx: 이름 "원/달러 · N월 평균" · 값 "1,323원" (fxText 는 앞에 "원/달러"가 붙어 쓰지 않음) · change 없음 · note "최근 2년 흐름".
    - 자료가 없는 지표는 줄 없음.
  - 작은 선: 최근 24개월(받은 만큼) 값을 0~100 × 0~36 상자로 정규화한 SVG 경로 문자열. 값이 하나 이하면 선 없음.
  - 숫자판: 좁은 화면은 `cheaps` 의 첫 달만 ("3월" · 두 칸). 라벨 · 안내 글은 `cheaps.label` · `cheaps.note` 그대로.
- 화면(tsx) `metric-list.tsx`: 줄마다 grid(왼쪽 이름 · 값 · 변화 글 / 오른쪽 작은 선 고정 폭) · 이름 `whitespace-nowrap` · 작은 선 `aria-hidden` · 숫자판은 기존 `MiniBoard` 재사용.
  - 색: 바탕 · 글자 · 선은 기존 토큰(`cheap` · `band` · `fg-2` · `pin-expensive` 등)만. 값으로 쓰는 색 없음.
  - 원/달러 선은 지금 그래프처럼 점선.
  - 고정 폭 작은 선(약 84px) + `min-w-0` 로 270 에서도 넘치지 않게 · 값 글자는 지금 오른쪽 칸보다 작게(시안 1.5rem).
- 훅 `use-metric-list.ts`: 순수 함수 결과를 `useMemo` 로 넘김 (tsx 는 그리기만).

## 파일 계획
- builder
  - apps/web/src/features/flights/graph/metric-list-view.ts (새 파일 · 순수 계산)
  - apps/web/src/features/flights/graph/use-metric-list.ts (새 파일 · 훅)
  - apps/web/src/features/flights/graph/metric-list.tsx (새 파일 · 목록 화면)
  - apps/web/src/features/flights/flights-page.tsx (목록 넣기 · 360 미만 숨김 클래스)
- test
  - apps/web/src/features/flights/graph/metric-list-view.test.ts (새 파일 · 단위)
  - storybook/web/stories/flights/flights.stories.tsx (270 · 320 · 359 넘침 · 높이 · 390 그래프 그대로)
- lead
  - .agents/specs/0516-flights-mobile-list/**

## 시안과 다른 점
- 가장 저렴한 달 줄: 숫자판 오른쪽 "같은 달 평균 기준"을 숫자판 아래로 쌓음 (360 미만 전 폭). 한 줄이면 270 넓은 글꼴에서 여유 0px · CI(ubuntu 글꼴)에서 넘침 · flex-wrap 은 폭마다 높이가 달라져 쓰지 않음 (PR #700 1차 CI 실패)

## 계획 밖 변경 이유

## 위험
- 360 경계: Tailwind `max-[359px]` 와 실제 359.x 소수 폭 · 확대 비율 → 스토리에서 359 · 360 두 폭 확인.
- 숨긴 쪽(`hidden`)의 `CountUp` · `SlideIn` 이 계속 돌아도 화면 영향 없음. 단 e2e 가 `yoy-cards` · `travel-graph` 를 찾는 spec(flights-window 등)은 기본 폭(390 이상)에서 돌므로 영향 없음 · 270 에서 그것을 찾는 테스트가 있으면 test 가 확인.
- 같은 testid 가 두 벌 생기지 않게 새 목록은 새 testid(`metric-list` · `metric-row` · `metric-cheap-board`)만 씀.
- 넓은 글꼴(글자 크기 키움)에서 이름 한 줄 유지: 이름이 가장 긴 "해외단체여행비 · 11월" 기준 270 폭 확인.
- 카드 높이 고정: 줄 수는 자료로만 정해지고 폭으로 바뀌지 않아야 함 (줄 꺾임 금지).
- 변경 기록: @hav/ui · @hav/api 안 바뀜 → 버전 등급 없음. 운영 Changesets 는 main 반영 때.
- D1: 읽기 · 쓰기 변화 없음 (정적 화면).

## 검증 계획
- builder: 타입 검사 · 바꾼 파일 lint · 푸시
- test: 단위(metric-list-view.test.ts) · 바꾼 스토리만 로컬 · 새 spec 없음(e2e 는 CI 연결표)
- lead: PR 최신 커밋 gate · 미리보기 /flights 270 · 320 · 359 · 390

## 허점
- 0511 에서 쓴 `max-[359px]` 11곳은 359 폭을 빼먹음 (Tailwind 4: width < 359). 0511 sdd 는 "360 미만"이 목표였으므로 따로 고칠 거리 · 이번 작업 범위 밖.
