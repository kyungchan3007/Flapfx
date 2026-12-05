# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 한 커밋 = 한 항목(팝업 → 달력 문장)
- 닫는 움직임은 가능하면 CSS(`starting:` · `transition-discrete` · `data-*` 상태) · 부품 안에서 처리, hooks · lib 를 바꾸면 평소 PR 로 전환
- 0251(PR #301, hooks 변경으로 평소 PR)과 묶지 않고 따로 디자인 PR

## 파일 계획
- packages/ui/src/components/form/pick-trip.tsx
- apps/web/src/features/travel-price/components/airfare-calendar.tsx
- apps/web/src/features/travel-price/components/airfare-calendar.css
- apps/web/e2e/** · packages/ui/src/**/*.test.tsx · apps/web/src/**/*.test.ts(x) (test · 깨진 것만)
- docs/design-tests-pending.md (미뤄 둔 디자인 테스트가 생기면)
- .agents/specs/0252-unslop-fix-two/** · .agents/orchestration/TASKS.md

## 위험
- 닫힌 직후 "없다"를 보는 테스트가 닫는 움직임 도중이라 깨짐

## 검증 계획
- 깨진 테스트는 움직임이 끝나기를 기다리게 수정 · 로컬 확인
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 작업 폴더 번호를 0251 에서 0252 로 옮김(spec:new 가 열린 PR 번호와 겹침)
