# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test 가 스토리마다 원인 확인: CI 로그 값과 로컬 값 비교 · 필요하면 리눅스 크롬과 같은 조건(글꼴 · 기기 배율)으로 재현
- 테스트 탓(고정 대기 · 글꼴 로드 전 측정 · 애니메이션 끝나기 전 대비 검사 등)이면 스토리 · play 를 고침
- 화면 탓이면 builder 에 넘김 (파일 계획 밖이면 이 문서에 이유)

## 파일 계획
- storybook/web/stories/calc/calc-layout.stories.tsx
- storybook/web/stories/calc/calc-roll.stories.tsx
- storybook/web/stories/calc/calc-values.stories.tsx
- storybook/web/stories/shell/scroll-stable.stories.tsx
- storybook/web/stories/prices/route*.stories.tsx
- storybook/web/stories/_play/**
- .agents/specs/0514-storybook-ci-fix/**

## 계획 밖 변경 이유

## 위험
- 값을 느슨하게 해서 통과시키면 확인이 사라짐 → 기대값은 그대로 두고 측정 시점 · 조건을 고침 · 기대값을 바꾸면 이유를 '허점'에
- 로컬 통과 · CI 실패라 로컬만으로는 확인 못 함 → CI storybook 잡으로 판정

## 검증 계획
- test: 고친 스토리 파일만 로컬 · 푸시 · CI storybook 잡 결과
- CI: PR gate (storybook 잡 포함)

## 허점
- 0510 이 스토리북 실패인 채 머지됨 (PR #690)
