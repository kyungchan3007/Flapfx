# PRD: 무엇을 · 왜

## 문제
- 0429 · 0430 main 반영 브랜치의 gate e2e 판정이 "필요"
- 원인: apps/web/playwright.responsive.config.ts 가 0430 에서 더한 apps/*/e2e-responsive/ 밖
- 이 파일은 운영 사이트 반응형 점검(test:responsive) 전용이라 gate e2e 와 무관
- 게이트 시간이 불필요하게 길어짐

## 목표
- e2e 불필요 목록에 apps/*/playwright.responsive.config.ts 추가
- main 반영 PR(0429 · 0430 · 0431)이 e2e 없이 판정

## 비목표
- 일반 playwright.config.ts 판정 변경

## 애매한 곳
- 머지 시점: 사용자 결정에 따라 "머지" 지시 뒤에만 머지
- 예전 방식 판정(e2e-needed)도 같은 목록을 써서 함께 불필요가 됨 (확인됨)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (harness-approved 라벨 뒤 새로 돈 gate)
- [ ] develop 머지 뒤 release 브랜치 cherry-pick · main PR 이 e2e 없이 판정
