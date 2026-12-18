# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- packages/ui/src/lib/chart/thin-points.ts · thin-points.test.ts 지움
- line-chart-layout.ts: `breakRuns(pts, step).map(thinRun)` → `breakRuns(pts, step)`. thinRun import 와 "점을 줄인" 설명을 고침
  - drawnByPoints · drawnLine 은 남김: use-period-chart.ts 가 기간별 points 배열을 기억하므로, 돌아온 기간은 선도 다시 계산하지 않음
- line-chart.test.ts 의 0617 묶음: 줄이기를 보는 것(점이 많으면 줄임 · 줄인 뒤에도 끊김)만 지움. 다시 계산하지 않음 · 값이 바뀌면 새 선은 남기고 묶음 이름을 맞춤
- line-chart.stories.tsx: ManyPoints 와 그것만 쓰던 import · 자료를 지움
- .changeset/0617-chart-thinning.md: "통화 상세에서 기간을 바꾸면 처음 움직임 없이 바로 바뀝니다." 만 남김. 등급과 파일 이름은 그대로

## 파일 계획
- packages/ui/src/lib/chart/thin-points.ts(지움) · thin-points.test.ts(지움) · line-chart-layout.ts · line-chart.test.ts
- storybook/ui/stories/data/line-chart.stories.tsx
- .changeset/0617-chart-thinning.md
- .agents/specs/0621-no-thinning/**

## 계획 밖 변경 이유
- apps/web/src/features/currencies/period-chart/period-chart-view.test.ts: 첫 줄 주석의 '점을 줄임' 설명만 고침 (테스트 내용은 그대로)

## 위험
- 지금 점 수는 모두 폭 이하라 thinRun 은 받은 배열을 그대로 돌려줌 → 빼도 선 글자가 같음

## 검증 계획
- 작업 종류: 정리 (새 테스트 없음)
- 남은 line-chart 단위 · 선 그래프 스토리 · 통화 상세 기간 스토리 · 전체는 CI
- data 자리 숫자 대조는 생략 (작업서)

## 허점
-
