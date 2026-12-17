# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 작업 목록 경로에 공통 캐시: `apps/api/src/features/tasks/routes.ts` 의 GET `/` 에 `cached({ bucketMs: TASKS_BUCKET_MS })` · `TASKS_BUCKET_MS = 5 * 60_000`
  - 구간 5분 이유
    - 작업 · 팀 스냅숏은 동기화(한 시간에 한 번)에 바뀌고, 막힘은 활동 기록 때 바뀜 → 두 경우 모두 아래 무효화로 바로 비우므로 구간은 "놓친 변경의 최대 지연"만 정함
    - 상태 API(STATUS_BUCKET_MS)와 같은 5분 · 어드민 화면은 열 때 한 번 받음 → 5분이면 보는 사람이 많아도 세 표 읽기는 대개 5분에 한 번 (같은 구간 첫 요청이 동시에 오면 각각 읽음 · 공통 cached() 동작 그대로)
    - 더 길게(1시간) 하면 무효화가 빠진 경로(예: 사람이 D1 을 손으로 고침)가 오래 남음
- `cache-control: public, max-age=60` 은 캐시에서 답할 때도 붙어야 함
  - 지금은 핸들러 안에서 붙임 → 캐시에서 답하면 핸들러가 돌지 않아 빠짐
  - 방법은 builder 가 정함 (예: 캐시 앞에 머리를 붙이는 작은 미들웨어 · `cached()` 공통 동작은 바꾸지 않음)
- 키만 지우는 공통 함수: `apps/api/src/db/cache.ts`
  - 키 = `버전|구간|경로?쿼리` · 작업 목록은 `/v1/tasks` 와 옛 주소 `/tasks` 두 경로로 같은 응답이 나감 → 둘 다 지움
  - 경로를 받아 그 경로(쿼리 붙은 것 포함)의 키만 고르는 조건 한 곳: `key like '%|<경로>' or key like '%|<경로>?%'`
    - `%|/tasks` 는 `|/v1/tasks` 로 끝나는 키를 고르지 않음 (앞 글자가 `|` 여야 함) · `/tasks-x` 같은 다른 경로도 고르지 않음
  - 두 모양으로 내보냄
    - Worker 안: `clearApiCacheFor(d1, paths)` · `safe` 로 감싸 실패해도 던지지 않음
    - 동기화 스크립트용: 같은 조건으로 만든 SQL 문자열 (`delete from api_cache where ...;`) · 스크립트가 node strip-types 로 import 하므로 cache.ts 는 타입 import 만 유지
  - 작업 목록 경로 목록(`TASKS_CACHE_PATHS = ["/v1/tasks", "/tasks"]`)은 tasks 기능 쪽 한 곳에 두고 세 곳(경로 · 스크립트 두 개 · 활동 기록)이 씀
- 동기화 무효화: `apps/api/scripts/tasks-sql.ts` · `team-snapshot-sql.ts` 출력 SQL 끝에 지우는 한 줄씩
  - 작업서는 tasks-sql 하나였으나, 워크플로가 tasks.sql → team.sql 을 따로 실행 → 둘 사이 요청이 옛 팀 스냅숏을 5분 캐시에 넣을 수 있어 둘 다 넣음
  - 워크플로(보호 파일)는 그대로
- 막힘 무효화: `apps/api/src/features/activity/store.ts` 의 `add()` 에서 task_snags 를 쓴 경우만(`snag && e.task`) 지움
  - 활동 기록 자체(activity_events)는 작업 목록 응답에 없음 → 모든 기록마다 지우지 않음 (쓰기 줄이기)
  - 지우기가 실패해도 기록은 성공 (`safe`)
- 전체 삭제 `clearApiCache` 는 쓰지 않음 (환율 · 신호 캐시까지 비워 오히려 읽기가 늘어남)

## 예전 시도와 다른 점
- 같은 일을 한 적 있음: 커밋 9e19c713 (당시 번호 0557 · PR 없이 멈춤 · 번호는 뒤에 다른 작업이 씀)
  - 그때 구간은 1시간 · review 꼭 고침: 늦게 끝난 조회가 지운 뒤 낡은 응답을 다시 저장하는 경합 → "세대" 줄을 키에 넣는 방식으로 고침
- 이번에는 세대 방식을 쓰지 않음 (결정)
  - 구간이 5분이라 경합이 나도 낡은 응답은 그 구간 끝까지만 남음(최대 5분) · 어드민 BFF 60초 캐시와 비슷한 크기
  - 경합은 조회 하나가 동기화(한 시간에 한 번) · 막힘 기록과 몇 ms 안에 겹칠 때만 남
  - 세대 방식은 요청마다 읽기 한 줄 · cached() 선택지 · clearApiCache 가 세대 줄을 남기는 예외가 더 붙음
  - 경합 테스트는 쓰지 않음 · 위험 칸에 남김
- 예전 시도에서 가져온 것: 옛 주소 /tasks 키도 지움 · 경로 끝 또는 `?` 앞까지만 고르는 조건 · 캐시에서 답할 때 cache-control

## D1 하루 양
- 읽기: 작업 목록 요청마다 api_cache 한 줄 · 세 표 통째 읽기는 구간(5분)마다 경로당 대개 한 번 + 무효화 뒤 한 번 · 첫 요청이 동시에 겹친 만큼 더 (어드민은 열 때 한 번 · 동시 요청 드묾 · 단일화는 하지 않음)
- 쓰기: 캐시 저장 경로당 5분에 한 줄 이하(하루 최대 288 × 2) · 지우기 동기화 하루 24회 × 2 · 막힘 기록 때마다 1회 · 하루 10만 한도에 비해 작음

## 파일 계획
- apps/api/src/db/cache.ts
- apps/api/src/db/cache.test.ts
- apps/api/src/features/tasks/routes.ts
- apps/api/src/features/tasks/*.ts (경로 목록 상수를 둘 곳 · builder 가 고름)
- apps/api/src/features/tasks/tasks.test.ts
- apps/api/src/features/tasks/sync/*.test.ts
- apps/api/src/features/activity/store.ts
- apps/api/src/features/activity/activity.test.ts
- apps/api/scripts/tasks-sql.ts
- apps/api/scripts/team-snapshot-sql.ts
- .changeset/tasks-response-cache-0607.md (등급 사용자 확인 뒤)
- .agents/specs/0607-tasks-response-cache/**

## 계획 밖 변경 이유
- apps/api/src/db/sqlite-d1.testkit.ts (새) — test 가 만든 테스트용 D1 (api_cache · 세 표를 메모리 SQLite 로)
- 경로 상수 TASKS_CACHE_PATHS · TASKS_BUCKET_MS 는 tasks 폴더가 아니라 db/cache.ts 에 둠 — activity 가 tasks 를 가져오면 기능끼리 가져오기를 막는 구조 테스트에 걸림 (파일 계획 안)

## 위험
- 운영 키 모양이 코드와 다르면 지우는 조건이 아무것도 못 고름 → 옛 목록이 최대 5분 남음 · data 자리가 운영 D1 `select key from api_cache where <조건> limit 20` 으로 머지 전 확인 (읽기만)
- LIKE 의 `_` 는 한 글자 와일드카드 · 지금 경로에는 `_` 없음 · 경로에 `_` 가 들어가면 escape 필요 (테스트로 다른 키가 남는지 묶음)
- 캐시에서 답할 때 `cache-control` 빠짐 → 어드민 BFF · 브라우저 캐시 동작이 바뀜 · 테스트로 묶음
- 늦게 끝난 조회가 지운 직후 낡은 응답을 저장하는 경합 → 그 구간 끝까지(최대 5분) 낡은 목록 · 받아들임 (위 "예전 시도와 다른 점")
- 동기화 워크플로는 main 코드로 SQL 을 만듦 → 동기화 뒤 지우기는 운영 반영 뒤부터 · API(캐시)도 운영 반영 때 함께 나가므로 그 전에는 영향 없음
- 동기화 SQL 이 실패해 지우는 줄까지 못 가면 옛 응답이 구간 동안 남음 · 5분 뒤 저절로 새로 읽음

## 검증 계획
- 작업 종류: 숫자 · 동작 (캐시 · 무효화 동작이 바뀜) → 요구마다 기능 테스트 하나 이상
- 테스트 위치: 단위(소스 옆 *.test.ts) · e2e 없음 (API 내부 · 화면 변화 없음)
  - tasks.test.ts: 같은 구간 두 번 → 두 번째 `x-cache: hit` · 세 표 읽기 한 번 · 캐시에서 답해도 `cache-control: public, max-age=60` · 응답 값 같음
  - cache.test.ts: 경로 지정 삭제가 `/v1/tasks` · `/tasks` · 쿼리 붙은 키만 지우고 `/v1/fx/...` · `/v1/signal` · `/v1/tasks-x` 같은 다른 키는 남김 · 실패해도 던지지 않음
  - sync 테스트: tasks-sql · team-snapshot-sql 출력 끝에 지우는 SQL 한 줄
  - activity.test.ts: 막힘 · 실패 기록 뒤 작업 목록 키만 지워짐 · 일반 기록은 지우지 않음 · 지우기 실패해도 add 성공
  - 기존 tasks · team-snapshot · write-less · cache · activity 테스트 통과
- 로컬: 새로 쓰거나 고친 단위만 · 전체는 CI

## 허점
- review 권함: 동시 첫 요청은 각각 읽음 → 비용 설명을 실제 보장 범위로 좁힘 (코드 그대로)
