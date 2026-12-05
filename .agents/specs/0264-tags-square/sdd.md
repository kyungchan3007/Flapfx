# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `rounded-pill` 등을 모서리 6px 로 교체 · 한 커밋 = 한 항목
- 두 번째 요청(가 · 나 · 다)을 같은 PR(#316)에 묶음: 같은 규칙 · PR · CI 한 번 절약
- 화면 파일 위주라 디자인 PR(`design` 라벨)

## 파일 계획
- apps/web/src/features/travel-price/components/window-months.tsx
- apps/web/src/features/travel-price/components/airfare-calendar.css
- apps/web/src/features/travel-price/components/price-route.tsx (두 번째 요청 가 · 나)
- packages/ui/src/components/data/stamp.tsx · (필요하면) signal-pin.tsx (두 번째 요청 다 · 나)
- apps/web/e2e/** (test · 깨진 것만)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0264-tags-square/** · .agents/orchestration/TASKS.md

## 위험
- airfare-calendar.css 를 열린 #315(0263)도 고침: 머지 순서대로 정리
- 공용 부품 변경이 다른 화면에 번짐

## 검증 계획
- 깨진 기능 테스트만 확인
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 두 번째 요청(남은 세 곳)이 들어와 범위 확장 · 같은 PR 로 묶음
