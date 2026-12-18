# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
### 점 줄이기 (packages/ui)
- `lib/chart/thin-points.ts` (새 · 순수 함수)
  - `thinRun(run: { x: number; y: number }[]): { x: number; y: number }[]` · 입력은 화면 px 좌표의 이어진 선 하나
  - 점 수 ≤ 선의 가로 폭(끝 x − 처음 x)이면 받은 배열을 그대로 돌려줌
  - 많으면 가로 4px 칸마다 처음 · 가장 높은 · 가장 낮은 · 마지막 점만 원래 순서로 남김. 같은 점은 한 번 · 같은 값이면 먼저 나온 점 (`extremeIndices` 와 같은 규칙)
  - 새 점을 만들지 않음. 평균 · 보간 없음
- `lib/chart/line-chart-layout.ts`
  - `breakRuns` 로 끊은 뒤 선마다 thinRun → runs 와 d 에만 씀. 끊긴 구간을 잇지 않음
  - pts 는 원본 그대로. 최고 · 최저 점의 index, 끝 점, minY 는 pts 를 씀
  - 기억: 움직이는 동안 프레임마다 배치를 다시 계산하므로 runs · d 를 points 배열별로 기억함(WeakMap). 키는 좌표를 정하는 값(x 범위 · 축 범위 · L · PW · B · PH · maxStep). 배열마다 마지막 키 하나만 남김
### 처음 움직임 끊기 (packages/ui)
- `LineChart` 선택값 `still?: boolean` (기본 false): true 면 바로 최종 모양. `useChartTimeline(endMs, still = false)` 가 ms Infinity · state done 을 돌려줌
### 기간 칩 (apps/web)
- `use-period-chart.ts`: 기간마다 자른 날 · 그래프 값 · 휴대폰 값 · 변화를 처음 볼 때 한 번 계산해 기억. 자료가 바뀌면 새로 계산
  - 그래프 값의 points 배열이 같은 것으로 남아 위의 기억도 함께 쓰임
  - 기억하는 자리는 훅 파일의 모듈 WeakMap(자료 배열별 · 키는 기간 · 단위 · 단위 글). React 컴파일러 린트가 useMemo 안에서 캐시를 바꾸는 것을 막아 이렇게 함
- 칩을 한 번이라도 다른 기간으로 바꾸면 `still`
- 요약 숫자는 지금처럼 원본 날짜 목록으로 계산 (periodChartView · periodMobileView · detail-faq 의 계산 식은 안 바꿈)

## 파일 계획
- builder
  - packages/ui/src/lib/chart/thin-points.ts (새) · line-chart-layout.ts
  - packages/ui/src/hooks/chart/use-chart-timeline.ts
  - packages/ui/src/components/data/line-chart.tsx
  - apps/web/src/features/currencies/period-chart/use-period-chart.ts · period-chart.tsx
  - .changeset/0617-chart-thinning.md (`"@hav/ui": minor` · `"@hav/web": patch` · 사용자 답에 따라 바뀔 수 있음)
- test
  - packages/ui/src/lib/chart/thin-points.test.ts (새) · line-chart.test.ts
  - apps/web/src/features/currencies/period-chart/** 의 테스트
  - apps/web/src/checks/currency-graph.test.ts (옛 구조를 고정할 때만)
  - storybook/ui/stories/data/line-chart*.stories.tsx · storybook/web/stories/currencies/detail.stories.tsx
- .agents/specs/0617-chart-thinning/**

## 계획 밖 변경 이유
-

## 위험
- 요약 숫자를 줄인 점으로 계산하면 조용히 틀림 → 줄인 점은 runs · d 밖으로 내보내지 않음
- 기억 키에서 값 하나가 빠지면 폭이나 축이 바뀌어도 옛 선이 남음 → 폭 · 축을 바꾼 단위 테스트
- 서버 첫 그림과 첫 프레임은 폭 720 어림값으로 그림. 줄인 결과가 폭에 따라 달라도 같은 폭이면 늘 같아야 함
- 나중에 칩마다 API 를 부르면 앞선 요청 취소(AbortController)가 필요함. 지금은 범위 밖

## 검증 계획
- 작업 종류: 숫자 · 동작
- 단위
  - thinRun: 폭 이하면 같은 배열 · 많으면 점 수가 폭 + 4 이하 · 최고 · 최저 · 처음 · 끝 유지 · 순서 유지 · 남은 점이 모두 원본에 있음 · 칸 안의 튀는 값 하나가 남음 · 같은 값
  - 배치: 폭 이하 자료의 d 가 바뀌기 전 계산과 글자까지 같음 · 끊긴 구간 유지 · 점이 많아도 최고 · 최저 · 끝 점 자리는 원본 · 폭이나 축이 바뀌면 새 선
  - 요약 숫자: 점이 많은 자료에서 aria · 최고 · 최저 · 평균이 원본 계산과 같음
- 스토리
  - 처음 움직임 중에 1개월 → 3개월 → 1년 → 1개월을 이어 누름: 마지막 기간의 최종 모양 · 높이와 아래 위치 그대로
  - LineChart still: 처음부터 최종 모양
  - 점이 아주 많은 그래프 하나
- 새 e2e 없음. 로컬은 새로 쓰거나 고친 테스트 · typecheck · lint. 전체는 CI
- data 자리: 통화 상세(USD · JPY · EUR) 세 기간의 최고 · 최저 · 평균 · 변화율 · 화면 읽기 글, /flights · /calc 그래프 선을 develop 과 PR 미리보기에서 대조 → PR 댓글

## 허점
-
