# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- currency-table.tsx 의 줄 링크 class 에 `max-[359px]:aria-[current=page]:[&>span:nth-child(2)]:pl-3` 하나를 더함
  - 첫째 칸의 `aria-[current=page]:[&>span:first-child]:pl-3` 과 같은 값 · GRID 는 바꾸지 않음 (머리 줄도 같이 쓰므로)
- 왼쪽 여백만 주므로 줄 높이는 바뀌지 않음

## 파일 계획
- apps/web/src/features/currencies/browse/currency-table.tsx
- storybook/web/stories/currencies/fold.stories.tsx
- .changeset/0622-narrow-amount-inset.md
- .agents/specs/0622-narrow-amount-inset/**

## 계획 밖 변경 이유
- 없음

## 위험
- 금액이 가장 긴 줄이 지금 보는 통화면 12px 만큼 자리가 줄어듦 → 270 에서 넘침을 스토리로 봄

## 검증 계획
- 작업 종류: 크기 · 간격 · 위치 · 새 e2e 없음
- fold.stories.tsx 에 스토리 하나만 더함 (270 · 지금 보는 통화 줄)
  - 금액 글(Range 로 잰 글 상자)의 왼쪽 = 국기 왼쪽 (1px 이내) · 줄 왼쪽에서 3px 보다 안쪽
  - 줄 높이 70px · 모든 줄 spill 없음 · 문서 가로 넘침 0
  - 주소: /currencies 에서 aria-current 줄이 있는지 먼저 보고 없으면 /currencies/USD
- 고치기 전 코드에서 새 스토리가 실패하는지 확인
- 통화 폴더 스토리 · typecheck · lint 는 자리에서, 전체는 CI
- 같은 모양의 다른 목록 (코드로 봄): 안쪽 그림자 선을 쓰는 목록은 이 표뿐. 다른 나라 통화 사이드바는 배경색만 쓰고, 왼쪽 테두리를 쓰는 안내 글에는 여백이 있음

## 허점
-
