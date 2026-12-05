# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 추정 원인: 둥근 모서리 + `overflow:hidden` 안에 필터 · 섞기 모드 등 따로 합성되는 자식이 있으면 사파리가 모서리 자르기를 놓침
- 재현 결과에 따라 택일: 자르는 칸에 `clip-path: inset(0 round …)` 또는 `-webkit-mask-image` 지정 · 또는 `translateZ(0)` 등으로 자체 합성 층
- builder(수정)와 test(Playwright webkit 재현)를 나란히 진행
- 화면 파일만 바뀌면 `design` 라벨

## 파일 계획
- apps/web/src/features/travel-price/components/window-months.tsx
- (같은 방식으로 자르는 곳이 있으면) 해당 components 파일 · 보고에 적음
- apps/web/e2e/** (test)
- .agents/specs/0258-window-clip-ios/** · .agents/orchestration/TASKS.md

## 위험
- WebKit 재현 불가 시 수정 효과를 팀이 직접 확인할 수 없음

## 검증 계획
- Playwright webkit 으로 수정 전 · 뒤 캡처 비교(가능하면)
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
