# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | lead | 작업서 고정 · Full · prd · sdd | ESLint 공용 설정 · 하네스 · 보호 파일 · 화면 색 · 팀 규칙 |
| 2 | lead | barrel 은 경로 검사 | 파일 전체 내용 판단이라 ESLint 보다 단순 |
| 3 | lead | 색 검사 함수는 .agents/scripts 하나 · 테스트 · 커밋 전이 같이 씀 | 두 곳 규칙이 갈라지지 않게 |
| 4 | lead | R1: packages/ui 보관 부품 5파일 22건 · 처음 A(옮김) → B(예외)로 정정 | 쓰는 곳 없는 보관 부품을 그대로 두는 예전 결정(role-boundary.test 6·13행) · 살아 있는 코드 baseline 아님 |
| 5 | lead | checks.sh 하네스 단계를 .agents/scripts/*.test.mjs 전체로 | test 지적: 0451 precommit-scan · commit-msg-check 테스트가 CI 에서 안 돌았음 |
| 6 | test | d53e37a1 확인 통과 | node 223/223 · turbo 18/18 · 커밋 전 0.1~1.3초 · 색 전후 높이 · 계산값 같음 · 어드민 선언 차이 0 |
| 7 | 사용자 | barrel 금지 빼고 sideEffects 검사로 (#571 머지 보류) | frontend-architecture #61 · 0042 결론: 무조건 금지가 아님 |
| 8 | 사용자 | barrel 기준 확정(#570 댓글) · 검사 6가지 | 번들러가 barrel 을 건너뛰는 조건(sideEffects · 이름 내보내기 · 직접 코드 없음) 기준 · 현업 사례 |

## 허점
- 작업서 측정(위반 0 · 색 10파일)이 apps 만 · 정해 둔 색만 본 값이라 실제(ui 22건 · 어드민 42곳)와 다름
- 0451 의 새 테스트가 CI 에서 돌지 않았음(게이트가 harness.test 만 실행) · 이번에 *.test.mjs 전체로

