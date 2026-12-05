# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- packages/ui/src/components/motion/rolling-number.tsx 새 부품 · 계산은 순수 함수로 분리
- calc-result.tsx · calc-page.tsx 에서 세 금액을 부품으로 교체
- 참고: 로컬 .tmp 의 모션 시안 · 스크린샷 (DOM 덮어쓰기 코드는 옮기지 않음)
- 구현은 builder · 테스트는 test

## 파일 계획
- packages/ui/src/components/motion/rolling-number.tsx (새 부품)
- packages/ui/src/components/motion/*.test.ts · packages/ui/src/index.ts(내보내기)
- packages/ui/src/tokens.css 또는 부품 css (굴러가기 스타일)
- apps/web/src/features/import-calc/components/calc-result.tsx · calc-page.tsx
- apps/web/src/shared/calc-roll.test.ts (test)
- apps/web/e2e/calc-roll.spec.ts (test)
- .agents/specs/0227-calc-roll/** · .agents/orchestration/TASKS.md 는 보호 파일이라 건드리지 않음

## 위험
- 자리 수가 줄 때 사라지는 칸이 바로 없어짐 (시안은 폭 전환)
- 글자판형(통화 0231)은 아직 미지원: 옵션 추가 필요

## 검증 계획
- 단위(rolling-number) · e2e(calc-roll) · 미리보기 스크린샷 비교 (test 담당)

## 계획과 달라진 점
- packages/ui/src/lib/rolling-number.ts 새 파일: test 의 단위 계약이 위치를 정함
- 부품 css 를 따로 만들지 않고 Tailwind 클래스로 · index.ts 변경 없음
