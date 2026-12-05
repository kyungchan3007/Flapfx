# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- emph.tsx 에 선택 값(예: `underline`)을 더해 prices-header 에서만 켬
- 움직임은 0255 의 emph-sweep 방식 재사용
- 화면 부품 · 화면 파일만이라 디자인 PR(`design` 라벨)

## 파일 계획
- packages/ui/src/components/text/emph.tsx
- packages/ui/src/tokens.css (필요하면)
- apps/web/src/features/travel-price/components/prices-header.tsx
- **/*.test.ts(x) · apps/web/e2e/** (test · 깨진 것만)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0257-prices-emph-underline/** · .agents/orchestration/TASKS.md

## 위험
- 공용 강조 부품 변경이 다른 머리에 번짐

## 검증 계획
- 표시 없는 테스트가 깨질 때만 test 가 수정
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
