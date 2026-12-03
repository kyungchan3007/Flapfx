# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | lead | 작업서 고정 · Full · prd · sdd | ESLint 공용 설정 · 하네스 · 보호 파일 · 화면 색 · 팀 규칙 |
| 2 | lead | barrel 은 경로 검사 | 파일 전체 내용 판단이라 ESLint 보다 단순 |
| 3 | lead | 색 검사 함수는 .agents/scripts 하나 · 테스트 · 커밋 전이 같이 씀 | 두 곳 규칙이 갈라지지 않게 |
| 4 | lead | R1: packages/ui 보관 부품 5파일 22건 · 처음 A(옮김) → B(예외)로 정정 | 쓰는 곳 없는 보관 부품을 그대로 두는 예전 결정(role-boundary.test 6·13행) · 살아 있는 코드 baseline 아님 |
| 5 | lead | checks.sh 하네스 단계를 .agents/scripts/*.test.mjs 전체로 | test 지적: 0451 precommit-scan · commit-msg-check 테스트가 CI 에서 안 돌았음 |

## 허점
