# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 한 커밋 = 한 항목 (ㄱ · ㄴ · ㄷ · ㅁ 순)
- 세부 기준은 같은 폴더 handoff.md
- ㅁ 은 선 위치를 막대 아랫변에 묶음

## 파일 계획
- apps/web/src/features/import-calc/components/calc-form.tsx
- apps/web/src/features/travel-price/lib/price-route.ts
- apps/web/src/features/travel-price/components/price-route.tsx
- apps/web/src/features/travel-price/components/price-page.tsx
- apps/web/src/features/travel-price/components/window-months.tsx
- apps/web/src/features/travel-price/hooks/use-price-route.ts (추가 · 아래 '바뀐 것')
- apps/web/src/features/travel-price/**/*.test.ts(x) · apps/web/e2e/** (test · 깨진 것만)
- docs/design-tests-pending.md (미뤄 둔 디자인 테스트가 생기면)
- .agents/specs/0251-unslop-fix-four/** · .agents/orchestration/TASKS.md

## 위험
- lib · hooks 변경으로 디자인 PR 판정에서 빠짐: @design 실패도 막히므로 test 가 함께 맞춤

## 검증 계획
- 표시 없는 테스트 · 깨진 @design 테스트 로컬 확인 (test) · CI

## 계획과 달라진 점
- ㄴ 의 직전 방향 기억을 화면 파일 useRef 로 하자 역할 경계 테스트 실패 · `hooks/use-price-route.ts` 에 `usePlaneFlip` 추가 (파일 계획 밖)
- hooks 변경으로 평소 PR (design 라벨 없음) · 깨진 @design 테스트는 이 PR 에서 맞춤
