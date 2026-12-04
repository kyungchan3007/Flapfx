# 계획

## 무엇을 · 왜
- main 반영 PR #609 전체 e2e 실패 29개 고침
- develop 은 e2e 를 건너뛰어(0295) #592 · #605 뒤 옛 테스트가 main PR 에서 처음 드러남
- 1 · 2 · 3 묶음: 바뀐 동작이 맞음 → 같은 요구를 새 방식으로 확인하게 테스트 맞춤 (test)
- 4 묶음: 화면 문제인지 테스트 한도 문제인지 측정 뒤 판단 (test 측정 → 화면이면 builder)

## 애매한 곳
- 4 묶음 판단 기준: 화면이 실제로 커졌거나 겹치면 화면을 고침 · 한도가 옛 기준이면 근거를 적고 한도 조정 (확인됨: 작업서 원칙)
- 운영 화면 동작 · 문구는 새로 바꾸지 않음 (확인됨: 작업서 원칙)
- flaky 3건(intro:537 · home-bars:181 · home:97)은 고칠 대상 아님 (확인됨: 작업서)

## 파일 계획
- apps/web/e2e/calc-gap.spec.ts
- apps/web/e2e/calc-design.spec.ts
- apps/web/e2e/currency-redesign.spec.ts
- apps/web/e2e/prices-redesign.spec.ts
- apps/web/e2e/currency-table.spec.ts
- apps/web/e2e/rate-decimals.spec.ts
- apps/web/e2e/currency-chart.spec.ts
- apps/web/src/features/** (4 묶음이 화면 문제로 판단될 때만 · 그 경우 아래에 이유)

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 고친 spec 로컬 통과 (test 포트 4499)
- [ ] 4 묶음 판단 근거 기록 (화면 · 한도 중 무엇이고 왜)
- [ ] #609 gate 에서 29건 통과는 claude-desktop 이 같은 파일 옮긴 뒤 확인

## 허점
- develop gate 가 e2e 를 건너뛰어 동작 · 이름 바꾼 PR 의 옛 e2e 가 main PR 에서야 실패함
