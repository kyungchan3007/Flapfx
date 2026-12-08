# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 시안: 메인 폴더 `.tmp/handoff-currency-mobile/mock.png` · `mock.html` (git 밖 · 운영 엔화 1년치로 그림)

## 접근
- 폭 나누기는 0516 과 같다: CSS `max-[360px]:` 만 (Tailwind 4 `max-[Npx]` = width < N). JS 로 폭을 재지 않는다.
  - 지금 `LineChart` 를 감싼 칸에 `max-[360px]:hidden` · 새 좁은 화면 칸은 `hidden max-[360px]:block`.
  - 제목 · 기간 알약은 두 화면이 함께 씀 (DOM 하나 · 상태 하나).
- 공통 선 경로 (0516 과 묶음)
  - 새 `apps/web/src/shared/chart/line-path.ts`: `{ x, v }[]` · 상자(폭 · 높이) · 위아래 여백 비율 · 끊는 조건(선택: 이웃 x 차이가 1 이 아니면 끊음)을 받아 SVG 경로와 점 좌표(x · y)를 돌려주는 순수 함수.
  - 0516 `metric-list-view.ts` 의 `sparkPath` 는 이 함수를 불러 같은 결과를 내게 바꿈 (24개월 자르기 · 빠진 달 끊기는 그대로). 기존 테스트 `metric-list-view.test.ts` 가 그대로 통과해야 함.
- 좁은 화면 값 계산 `period-chart/period-mobile-view.ts` (순수)
  - 입력: `shown`(기간으로 자른 일별 값) · 기간 이름 · unit · 단위 글(`unitText`).
  - 출력: `{ caption, path, area, dots: { max?, min?, now }, avgY, from, to(날짜 YY.MM.DD), now: { date: MM-DD, value }, change: { kind, text } | null, stats: [{ id: "max" | "avg" | "min", name, value }] }` · 기록이 모자라면 null.
  - 값 글은 `cardRateText` · 최고 · 최저 날짜는 `extremeDays` · 평균은 `yearStats` · 변화율은 `changeOf` · `changeText` (모두 이미 있는 함수 · 새 계산 없음).
  - 변화 글: "▼ {기간} 처음보다 -13.5%" · up ▲ · flat 은 기호 없이 "거의 그대로".
- 화면 `period-chart/period-mobile.tsx`: 시안 배치 · 선 칸 고정 높이(시안 150px) · SVG `preserveAspectRatio="none"` + `vector-effect: non-scaling-stroke` · 점은 SVG 밖 절대 위치(찌그러지지 않게) · 최고 · 평균 · 최저는 세 줄(왼쪽 이름 · 오른쪽 값 · 가로 세 칸 금지: 시안 검사에서 125% 글꼴 겹침).
  - 색은 토큰만 (선 `pin-cheap` · 최고 `pin-expensive` 계열 · 최저 `pin-ink` 계열 · 평균 점선 `fg`). 값으로 쓰는 색 없음.
  - 선 그림 · 점은 `aria-hidden`.
- 훅: `use-period-chart.ts` 가 좁은 화면 값도 함께 돌려줌 (tsx 에 로직 없음).

## 파일 계획
- builder
  - apps/web/src/shared/chart/line-path.ts (새)
  - apps/web/src/features/flights/graph/metric-list-view.ts (sparkPath 가 공통 함수를 씀)
  - apps/web/src/features/currencies/period-chart/period-mobile-view.ts (새)
  - apps/web/src/features/currencies/period-chart/period-mobile.tsx (새)
  - apps/web/src/features/currencies/period-chart/period-chart.tsx (좁은 화면 칸 넣기 · 숨김 클래스)
  - apps/web/src/features/currencies/period-chart/use-period-chart.ts
  - .agents/e2e-map.json 에 `apps/web/src/shared/chart/` 줄이 필요하면 (harness 가 요구할 때만 · 이유 적음)
- test
  - apps/web/src/shared/chart/line-path.test.ts (새)
  - apps/web/src/features/currencies/period-chart/period-mobile-view.test.ts (새)
  - storybook/web/stories/currencies/detail.stories.tsx (또는 기간 그래프가 있는 스토리 · 270 · 320 · 359 · 390 · 기간 바꾸기)
- test (추가)
  - apps/web/src/checks/role-boundary.test.ts (src/shared 허용 목록에 chart/line-path.ts 한 줄)
- lead
  - .agents/specs/0517-currency-chart-mobile/**

## 계획 밖 변경 이유
- apps/web/src/features/currencies/detail/currency-detail.tsx 2줄: 맨 위 단위 글("원 / 100엔")에 쓰는 통화 낱말을 기간 그래프로 넘김
- apps/web/src/checks/role-boundary.test.ts: src/shared 에 새 폴더(chart)를 두려면 허용 목록에 한 줄 필요 (test 담당)

## 구현에서 정한 것
- 값 글은 cardRateText 대신 rateText 의 값만 (지금 "820.1원" · 세 줄 "965.51") · 단위는 맨 위 글에 한 번. cardRateText 는 100 단위 통화에 "원 / 100"이 붙어 시안과 다르고 270 에서 넘칠 수 있음
- 거의 그대로(0.05% 미만): "1년 처음보다 거의 그대로" (기호 없음)
- e2e-map 은 안 바꿈 (apps/web/src/shared/ 줄이 이미 포함)

## 위험
- 0516 항공 작은 선 회귀: 공통 함수로 옮길 때 경로 글이 바뀌면 0516 스토리 · 단위가 깨짐 → 같은 결과를 내는지 기존 테스트로 확인.
- 숨긴 `LineChart` 가 좁은 화면에서도 렌더 · 측정을 계속함 → 화면 영향은 없지만 `period-chart` testid 를 270 에서 찾는 spec · 스토리가 있으면 test 가 확인 (fold.stories 등).
- 같은 testid 두 벌 금지: 새 칸은 `period-mobile` · `period-mobile-stats` 등 새 이름.
- 넓은 글꼴: 큰 값 "1,452.3원" 같은 긴 값 + "지금 · 12-08" 한 줄 → 270 125% 에서 확인 (시안은 엔화만 확인함 · 긴 값 통화로도 확인).
- 기간을 바꿔도 높이 같음: 줄 수 고정 · 점이 없을 때(최고 = 최저 같은 날)도 줄 수 같음.
- @hav/ui · @hav/api 안 바뀜 → 버전 등급 없음. D1 변화 없음.

## 검증 계획
- builder: 타입 검사 · 바꾼 파일 lint · 푸시
- test: 단위 두 파일 · 바꾼 스토리만 로컬 · 0516 metric-list-view.test.ts 한 번(공통 함수로 바뀐 파일의 테스트) · 새 e2e spec 없음
- lead: PR 연 직후 review 요청 · PR 최신 커밋 gate · 미리보기 /currencies/JPY · /currencies/USD 270 · 320 · 359 · 390

## 허점
- 0516 PR 을 열 때 review 요청을 빠뜨리고 gate 통과 뒤에 받음 → 이번부터 PR 연 직후 바로 요청.
