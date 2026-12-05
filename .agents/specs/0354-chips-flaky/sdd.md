# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 묶음 전 커밋(58a3381f)에서 같은 조건으로 돌려 비교 · 실패가 늘었으면 코드(builder), 아니면 테스트(test).
- 판정(currency-chips:251): 테스트 · 환경 원인. CI 기계가 느려 6배 늦춤이 실제로는 수십 배가 되어 4초 안전장치가 걸림 · 묶음 전에도 같은 조건에서 깨짐 → 기계 속도를 재어 기준 기기의 6배로 늦추게 고침 · 단언과 안전장치는 그대로.
- 판정(currency-answer-faq:75): 테스트 원인. 하이드레이션 전에 질문을 누르면 열림이 되돌려짐 → 하이드레이션 뒤에 누름.

## 파일 계획
- apps/web/e2e/** (test)
- apps/web/src/features/currencies/** (코드 원인일 때만 · builder)
- .agents/specs/0354-chips-flaky/** · .agents/orchestration/TASKS.md

## 위험
- 늦춤 배수 보정이 잘못되면 깜빡임 검사가 사실상 꺼짐.

## 검증 계획
- 두 spec 로컬 반복 실행 · #409 전체 e2e.

## 계획과 달라진 점
- FaqList 의 아주 이른 클릭이 되돌려지는 현상은 급하지 않아 후보로만 둠.
- prices-route · prices-redesign · calc-design · flights-window 의 첫 시도 실패 · 재시도 통과는 느린 CI 가 원인일 수 있어 흔들리는 e2e 후보로 기록.
