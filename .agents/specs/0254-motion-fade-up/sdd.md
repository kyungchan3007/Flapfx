# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- packages/ui motion 부품에 관찰 로직을 두고 각 기능 components 에서 구간을 감쌈
- 한 커밋 = 한 단계(부품 → 페이지 묶음별)
- 파일이 10개를 넘을 수 있으나 화면에만 더하고 계약 · 경계가 바뀌지 않아 Quick
- 디자인 PR 목표: hooks · lib 를 바꾸게 되면 평소 PR 로 전환하고 보고
- 열린 #301 · #302 · #303 파일은 되도록 피하고 상위 파일에서 감쌈

## 파일 계획
- packages/ui/src/components/motion/** (slide-in.tsx 늘리기 또는 새 부품)
- apps/web/src/features/{home,travel-price,fx,currencies,import-calc,about}/components/** (구간 감싸기 · 위 열린 PR 파일은 되도록 제외)
- apps/web/src/app/**/page.tsx (구간이 페이지 파일에 있으면)
- apps/web/e2e/** · **/*.test.ts(x) (test · 깨진 것만)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0254-motion-fade-up/** · .agents/orchestration/TASKS.md

## 위험
- 열린 PR 과 파일 겹침으로 rebase 필요
- "보인다"를 보는 e2e 가 움직임 도중이라 깨짐
- 위치를 재는 e2e 가 등장 움직임 도중 값을 읽음

## 검증 계획
- 깨진 e2e 는 움직임이 끝나기를 기다리게 수정 · 로컬 확인
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
