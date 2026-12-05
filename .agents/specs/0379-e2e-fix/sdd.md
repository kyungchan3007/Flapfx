# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- currency-answer-faq: 한 줄 답이 오늘 값 · 1년 평균으로 바뀐 것에 맞춰 정규식 고침.
- detail-design: 끝자리 0 생략 규칙(0287)을 허용하게 자릿수 비교 고침.
- currency-fixes: 통화 전부를 도는 테스트의 시간 한도 조정.
- currency-chips · calc-design: 로컬 실행으로 원인 확인 뒤 테스트 또는 코드(코드면 builder).

## 파일 계획
- apps/web/e2e/{currency-answer-faq,detail-design,currency-fixes,currency-chips,calc-design}.spec.ts (test)
- 코드가 원인일 때: apps/web/src/features/currencies/** · packages/ui/src/lib/side-panel/** (builder · 이유 적음)
- .agents/specs/0379-e2e-fix/** · .agents/orchestration/TASKS.md

## 위험
- 테스트를 화면에 맞추다 단언이 약해질 수 있음.
- 흔들리는 테스트를 고친 것으로 착각할 수 있음.

## 검증 계획
- 고친 spec 로컬 실행 · bash .agents/checks.sh PASS.
- main 반영 PR #448 전체 e2e 재실행.

## 계획과 달라진 점
- currency-chips:192 · calc-design:70 은 재실행 재시도 뒤 통과(흔들림 · calc-chart:136 도) · 훅이 바꾸지 않은 spec 로컬 실행을 막아 원인 확인 못 함 · 고치지 않음.
