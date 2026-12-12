# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 띠 span 하나에 숫자 줄 전체를 속성(data-strip 등)으로 두고 ::before 생성 글자 하나로 세로로 그림
  - 예: 줄바꿈 넣은 속성 + white-space: pre · 또는 폭 1ch + 글자마다 줄바꿈
  - 줄 높이 1.18em · board.row 높이와 같게 · transform 이동량 그대로
- 일반형 · 글자판형(board) 둘 다 · 방식은 builder 판단

## 파일 계획
- packages/ui/src/components/motion/rolling-number.tsx (builder)
- packages/ui/src/lib/motion/rolling-number.ts (필요하면 띠 글자 만들기)
- apps/web/e2e/calc-roll.spec.ts · storybook 스토리 · rolling-number-ssr.test.ts (띠 읽는 방식 · test)
- .changeset/*.md (@hav/ui 등급 · 사용자 확인)
- .agents/specs/0556-roll-strip-one-node/**

## 위험
- board 칸의 줄 높이가 class 로 정해짐 → 생성 글자 줄 높이를 board.row 와 맞춰야 함
- 띠의 지금 보이는 숫자를 읽던 테스트(줄 요소 위치) 깨짐 → test 가 data-digit · transform 으로 읽게

## 검증 계획
- 단위 · 스토리(calc-roll · converter · calc-values · calc-layout · ui rolling-number) · 굴림 전후 칸 높이 · 시간

## 계획과 달라진 점
- 기록 없음
