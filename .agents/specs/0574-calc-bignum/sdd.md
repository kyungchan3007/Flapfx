# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 작업 종류 (team.md test 절)
- 사용자가 "끝까지 보인다(넘치지 않는다)" 조건을 붙인 버그 → 그 요구마다 기능 테스트를 새로 씀
- 테스트 위치: 화면 부품의 폭별 넘침 → 스토리북 스토리 (e2e · 따로 만든 Playwright 폭 훑기 스크립트는 쓰지 않음)

## 접근
- 큰 숫자 칸(calc-tag-top)을 모든 폭에서 크기 기준 칸(@container)으로 두고, 큰 숫자 글자 크기를 "지금 크기"와 "칸 폭 ÷ 금액 글자 폭(amountEm)" 중 작은 값으로
  - 지금 크기: 390 이하 기존 규칙 그대로 · 그 위는 clamp(2.25rem, 6vw, 3.5rem) 그대로
  - 보통 금액은 칸 폭에 넉넉히 들어가 작은 값이 지금 크기 → 모양 그대로
  - 줄 높이 칸은 그대로 두어 글자가 줄어도 카드 높이 같음
- 계산은 기존 amountEm · fitVars (calc-copy.ts) 를 씀 · tsx 에 새 로직 없음

## 파일 계획
- builder
  - apps/web/src/features/import-calc/calculator/calc-result.tsx
- test
  - storybook/web/stories/calc/calc-layout.stories.tsx (1024 · 1200 · 1340 큰 금액 스토리 · 보통 금액 글자 크기 그대로 확인)
- .agents/specs/0574-calc-bignum/**

## 위험
- 391 ~ 640 · 640 ~ 1023 폭에서 글자 크기가 바뀌면 높이 · 디자인 테스트가 깨질 수 있음 → 보통 금액은 칸 폭보다 작아 그대로 · 기존 높이 스토리(Fixed1024 · FixedWide · MinWide 등)로 확인
- 넓은 글꼴에서 amountEm 이 모자라면 여전히 잘림 → amountEm 은 넓은 글꼴까지 넉넉히 잡은 값 (작업 0506)

## 검증 계획
- test: 새 스토리 먼저(구현 전 FAIL) → 구현 뒤 로컬은 calc-layout.stories.tsx 만
- CI gate (develop PR 의 storybook · 단위 · build)

## 허점
- 기록 없음
