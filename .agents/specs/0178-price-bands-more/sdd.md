# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 원인: `price-bands.tsx` 의 `onClick={() => toggle}` 가 함수를 부르지 않고 돌려주기만 함
- `onClick={toggle}` 로 수정 · 테스트 먼저

## 파일 계획
- .agents/specs/0178-price-bands-more/**
- apps/web/src/features/travel-price/components/price-bands.tsx
- apps/web/src/features/travel-price/components/price-bands.test.ts

## 위험
- 상호작용 테스트가 없어 같은 종류의 실수가 다시 게이트를 통과할 수 있음

## 검증 계획
- 단위 테스트 · 게이트 · 미리보기에서 손으로 눌러 봄

## 계획과 달라진 점
- 기록 없음
