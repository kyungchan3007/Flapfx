# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | 점검 | develop 181412b1 의 apps/api 를 전부 읽음(소스 3,825줄 · 테스트 49개 · 525건) | frontend-architecture 저장소에 백엔드 정리가 없어 docs/architecture.md VSA · Hono 규칙과 0312 원칙을 기준으로 함 |
| 2 | 공통 자리 | env · log · validate → shared · 인증 네 곳 → shared/http/auth.ts | fx /collect 는 입력 검사를 토큰 검사보다 먼저(테스트 기대) — 미들웨어 순서를 validate → adminToken 으로 |
| 3 | sync · plain | 스크립트용 9개 파일을 features/*/sync 로 · 복사된 도구를 shared/plain 으로 | node 로 바로 도는 스크립트라 plain 은 의존 없이 .ts 상대 경로만 · script-imports.test 로 실제 시작 확인 |
| 4 | 수집 공통 | SourceError 하나 · withRun · scrubKey · sources/ · chunk · fx/deps | fx · prices 는 실행 기록 실패를 던지는 예전 동작이라 withRun 을 쓰지 않음 |
| 5 | 계산 분리 | 물가 levels.ts · 항공권 calendar.ts · 접속 기록 store.ts | 물가는 기준 나라 행을 따로 읽던 쿼리 둘을 하나로(결과 같음 · 읽는 줄 줄어듦) |
| 6 | 예약 실행 | scheduled/{cron,run-job,handler}.ts · index.ts 는 묶기만 | 로그 이벤트 이름 · 칸 순서를 예전과 같게 (scheduled 테스트가 로그 글을 봄) |
| 7 | 버그 | JSON 아닌 본문이 500 → 400 | validate("json") 전환 중 테스트가 잡음 · 공통 처리기가 HTTPException 을 500 으로 바꾸고 있었음 |
| 8 | 경계 검사 | role-boundary 7개 추가 · 일부러 어겨 보니 잡힘 | 테스트 533건 통과 · wrangler dry-run 묶음 확인 |

## 허점
<!-- 이번 작업에서 드러난 실수·구멍. 같은 허점이 두 번 나오면 하네스(검사·훅·린트)로 막는다 -->
- 공통 처리기(onError)가 400대 예외까지 500 으로 바꾸던 것이 `POST /activity` 에서 드러나지 않았습니다. JSON 이 아닌 본문을 보내는 테스트가 없었기 때문입니다. 이제 `index.test.ts` 가 막습니다.
- zsh 에서 `for f in $F` 가 글자를 나누지 않아 한 번 일괄 고치기가 아무것도 바꾸지 못했습니다. 이후에는 `xargs` 를 썼습니다.
