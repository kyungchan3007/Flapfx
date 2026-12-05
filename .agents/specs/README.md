# 작업 의도 (Intent · specs)

> 무엇을 · 왜 · 어떻게 만들지 작업마다 남긴다. **모든 작업에 prd · sdd** 를 빠짐없이 쓴다

## Quick Loop · Full Loop
| 루프 | 언제 | 파일 | 게이트 | 명령 |
| --- | --- | --- | --- | --- |
| Quick | 작은 변경 · 설계 고민 적음 | prd · sdd | typecheck · lint · test | `npm run spec:new -- 이름` |
| Full | 경계·계약 변경 · 여러 세션 · 여러 에이전트 | prd · sdd · trace | Quick + build · e2e | `npm run spec:new -- 이름 --full` |

- 루프는 자동 판정: 작업 폴더에 trace.md 가 있으면 Full, 없으면 Quick (`LOOP=full` 로 강제)
- Quick 인데 바뀐 파일이 10개를 넘으면 게이트가 Full 로 올리라고 경고한다
- Quick 으로 시작했다가 커지면 trace.md 를 더하고 prd · sdd 를 채우면 된다
- 브랜치 이름에 번호를 넣는다: `task/0001-cart-qty` → 게이트가 이 번호로 작업 폴더를 찾는다

## 파일마다 하는 일
| 파일 | 답하는 질문 | 핵심 칸 |
| --- | --- | --- |
| `prd.md` | 무엇을 · 왜 | 문제 · 목표 · 비목표 · 애매한 곳 · 완료 기준 |
| `sdd.md` | 어떻게 | 접근 · 대안 · 파일 계획 · 위험 · 검증 계획 · 달라진 점 |
| `trace.md` | 어떻게 판단했나 | 단계별 판단 · 이유 · 허점 |

## 게이트가 보는 것
- 모든 작업: prd · sdd / Full: trace 도 채워져 있는가
- 파일 계획(sdd.md · 예전 작업은 plan.md) 밖 변경이 있는가 → 경고
- 요구가 바뀌면 prd · sdd · trace 에 근거와 함께 남긴다
