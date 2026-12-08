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
- storybook/vitest.config.ts
- .agents/specs/0514-storybook-ci-fix/**

## 계획 밖 변경 이유
- storybook/vitest.config.ts: 리눅스 크롬의 글꼴 힌팅은 스토리 하나가 아니라 실행 조건이라 설정에서 끔 (처음 계획에 더함)

## 위험
- 값을 느슨하게 해서 통과시키면 확인이 사라짐 → 기대값은 그대로 두고 측정 시점 · 조건을 고침 · 기대값을 바꾸면 이유를 '허점'에
- 로컬 통과 · CI 실패라 로컬만으로는 확인 못 함 → CI storybook 잡으로 판정

## 검증 계획
- test: 고친 스토리 파일만 로컬 · 푸시 · CI storybook 잡 결과
- CI: PR gate (storybook 잡 포함)

## 허점
- 0510 이 스토리북 실패인 채 머지됨 (PR #690)
- 원인 (스토리마다)
  - prices/route '더 보기 · 접기': 같은 단추의 모양이 바뀐 직후 잼 · "움직임 줄이기" CSS 의 0.01ms 전환이 끝나기 전 값 · 두 프레임 기다림으로는 전체 실행에서 다시 실패해 값이 바뀔 때까지 확인 (0513)
  - calc-values '카운트업': 나타나기 전환이 끝나기 전에 대비 검사 (CI 로그의 옅은 글자색 · 로컬 재현 안 됨)
  - calc-roll '휴대폰': waitFor 가 DOM 이 바뀔 때마다 다시 확인 · 큰 금액에서 한 번에 약 130ms (로컬 5.9초 → 1.1초)
  - calc-values '270 가장 큰 금액' (#691 에서 시간 초과): 한 글자씩 입력이 느림 · 값을 한 번에 넣음 (로컬 3.7초 → 0.6초)
  - calc-layout '제목 270' · '칸 412': 리눅스 글꼴 힌팅으로 줄바꿈 (가정 · 412 의 해당 줄은 맥에서 여유 약 3px · CI 로 확인)
  - scroll-stable 'Jpy 270': 늦게 받는 글꼴 조각이 반영되기 전에 처음 자리를 잼 (가정 · CI 로 확인)
- 화면 쪽 관찰: 직구 412 '과세 가격' 줄은 여유가 약 3px 라 글꼴이 조금만 넓어도 두 줄 (결과 카드 안 줄 자리가 20px 움직임)
- 기대값은 바꾸지 않음
