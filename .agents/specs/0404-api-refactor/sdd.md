# SDD — 어떻게

> 요구사항: [prd.md](prd.md)

## 기준
- 사용자 저장소 `frontend-architecture` 에는 백엔드 정리가 없습니다. 그래서 `docs/architecture.md` 의 VSA · Hono 규칙과 0312 원칙을 따릅니다.
  - 역할 분담: 라우트는 입력 · 응답 조립, store 는 D1, 계산은 순수 함수
  - 두 곳 이상 쓰면 공통으로
  - 평평하게 늘어놓지 않고 관련 폴더로 묶음
- 보호 파일(`src/db/schema.ts` · 마이그레이션 · `wrangler.jsonc` · 워크플로 · 하네스 스크립트)은 바꾸지 않습니다.
  - 그래서 `src/db/` 는 자리를 지킵니다.
  - 스크립트 시작 파일(`apps/api/scripts/*.ts`)은 워크플로가 경로로 부르므로 이름 · 위치를 그대로 둡니다.

## 점검 결과 (2026-11-29 · develop 181412b1)
1. **실행 환경이 섞임:** Worker 코드와 node 스크립트용 코드가 같은 도메인 폴더에 있습니다.
   - 스크립트용 파일: `ga4/report · clicks · engagement · human`, `geo/ask · gsc`, `ig/insights`, `tasks/sync · team-snapshot`
   - 그래서 도구를 복사해 두었습니다.
     - SQL 따옴표: 9개 파일
     - `isDate · isRec · isCount`: 3곳
     - `cmp`: 4곳
   - `ga4-sync` 가 구글 토큰 발급을 `geo/gsc.ts` 에서 가져옵니다.
2. **예약 실행:** `index.ts` 의 scheduled 가 60줄입니다.
   - 로그 포장이 6번 되풀이됩니다.
   - 환율 수집 준비물 조립이 `index.ts` 와 `fx/routes.ts` 두 곳에 있습니다.
3. **수집기 뼈대 중복:**
   - `startRun · finishRun` 형태가 Store 인터페이스 4곳에 있습니다.
   - 오류 클래스 5벌: `SourceError · KcsError · KosisError · EcosError · AirfareError`
   - 키 가리기 2벌, D1 100개 나눠 넣기 3벌
   - `indicators/collect.ts`(186줄)에 출처 셋이 한 파일에 들어 있습니다.
   - 결과 타입 이름 `CustomsResult` 를 KOSIS · ECOS 도 씁니다.
4. **계층 섞임:**
   - `prices/store.ts` 에 상대 물가 계산이 있습니다.
   - `airfare/store.ts` 에 도시별 묶기가 있습니다.
   - `admin/visits.ts` 에 SQL 과 규칙이 같이 있습니다.
   - `admin/routes.ts` 는 입력을 직접 검사합니다.
   - 인증이 네 곳에 있습니다: `src/admin.ts` · `features/admin/key.ts` · activity 라우트 · fx/prices 핸들러 안.
5. **겹치는 도구:**
   - `indicators/due.ts` 의 `monthIndex` 는 `@hav/shared/date` 에 같은 함수가 있습니다.
   - 중간값 2벌, YYYYMMDD → 날짜 2벌, 평일 판정 여러 벌
   - 다시 내보내기: `fx/sources/rate.ts` 의 `isIsoDate`, `signal.ts` 의 타입
6. **결합:**
   - `status` 가 수집 메시지 글 모양을 정규식으로 읽습니다.
   - `team_snapshots` 키 글자가 여러 파일에 흩어져 있습니다.

## 접근
```
apps/api/src/
├─ index.ts              라우트 묶기 + export default { fetch, scheduled }
├─ scheduled/            cron.ts(CRON · 상태 회차) · run-job.ts(로그 포장) · handler.ts(회차별 작업)
├─ db/                   (자리 유지) schema(보호) · health · cache · runs(RunLog 형태) · chunk(100개 나눠 넣기) · snapshot-keys(team_snapshots 키)
├─ shared/
│  ├─ env.ts · log.ts
│  ├─ http/              validate.ts · auth.ts(sameToken · bearer 미들웨어 · 어드민 열쇠)
│  ├─ collect/           source-error.ts(오류 하나 · 출처 메시지 쓰기/읽기) · run.ts(withRun: 실행 기록 + 안 던짐) · scrub.ts(키 가리기)
│  └─ plain/             의존 없는 도구 — Worker · node 스크립트 둘 다 씀 (상대 경로 · .ts 확장자만)
│                        sql.ts · guards.ts · date.ts · stats.ts · google-auth.ts
└─ features/<도메인>/
   ├─ routes.ts · store.ts · <계산>.ts
   ├─ sources/           외부 API 요청 · 해석 (fx · indicators · prices · airfare)
   └─ sync/              GitHub Actions 스크립트용 (ga4 · geo · ig · tasks)
```

**도메인별로 바뀌는 것**
- fx
  - `deps.ts`(`fxDeps(env)`)를 만듭니다. scheduled 와 ensure-today 가 같이 씁니다.
  - `sources/rate.ts` 의 오류 · 평일 판정은 공통으로 옮깁니다.
  - 수집 메시지는 `sourceMessage` 로 씁니다.
- indicators
  - `sources/{kcs,kosis,ecos}.ts` 에 주소 · 요청 · 해석을 둡니다.
  - `collect.ts` 는 묶기만 합니다(`withRun`).
  - 결과 타입 이름을 `IndicatorResult` 로 바꿉니다.
- airfare
  - `sources/serpapi.ts` 로 옮깁니다.
  - `calendar.ts`(도시별 묶기 순수 함수)를 만들고, store 는 행만 읽습니다.
- prices
  - `sources/worldbank.ts` 로 옮깁니다.
  - `levels.ts`(상대 물가 순수 함수)를 만들고, store 는 행만 읽습니다.
- admin
  - 열쇠 확인은 `shared/http/auth.ts` 로 옮깁니다.
  - SQL 은 `store.ts` 로 옮기고, 규칙은 `visits.ts` 에 남깁니다.
  - 라우트는 `validate("json")` 을 씁니다.
- ga4
  - `sync/{report,clicks,engagement,human}.ts` 로 옮깁니다.
  - 저장된 한 장을 읽는 코드와 모양은 `snapshots.ts` 로 뺍니다. Worker 와 스크립트가 같이 씁니다.
  - 행 타입은 `rows.ts` 로 뺍니다.
- geo
  - `sync/{ask,gsc}.ts` 로 옮깁니다.
  - 토큰 발급은 `shared/plain/google-auth.ts` 로 옮깁니다.
- ig: `sync/insights.ts` 로 옮깁니다.
- tasks: `sync/{items,team-snapshot}.ts` 로 옮깁니다(`sync.ts` 는 `items.ts` 로 이름을 바꿈).
- status
  - 수집 이유를 `sourceCode()` 로 읽습니다.
  - 메시지를 쓰는 쪽과 읽는 쪽이 같은 파일(`shared/collect/source-error.ts`)에 있게 됩니다.

**쿼리 방식 규칙** (문서에 적음)
- 읽기 · 쓰기의 기본은 drizzle 입니다.
- 직접 SQL 은 다음 경우에만 씁니다.
  - `limit 1` 존재 확인처럼 읽는 줄 수가 중요한 곳
  - drizzle 이 표현하기 어려운 조건: 튜플 `in`, 여러 줄 upsert
- 어느 쪽이든 store.ts 안에서만 씁니다.

## 대안 · 트레이드오프
- 스크립트용 코드를 `apps/api` 밖의 별도 패키지로 빼는 안을 검토했습니다.
  - node 의 타입 지우기 실행이 node_modules 안 .ts 를 읽지 못해서, 결국 상대 경로가 필요합니다.
  - 도메인 규칙(질문 목록 · 스냅샷 모양)은 Worker 와 같이 써야 합니다.
  - 그래서 도메인 안 `sync/` 로 두는 편이 VSA 에도 맞습니다.
- 수집기를 클래스 하나(템플릿 메서드)로 묶는 안도 검토했습니다.
  - 출처마다 다른 점이 있습니다: 품목별 반복, 도시별 반복, 예비 출처 · 재시도.
  - 그래서 `withRun` 같은 작은 도구만 공통으로 둡니다. fx · prices 는 실행 기록 실패를 그대로 던지는 지금 동작을 유지하려고 손대지 않습니다.
- `src/db/` 를 `shared/db/` 로 옮기는 안은 `schema.ts` 가 보호 파일이라 하지 않습니다.

## 파일 계획
- apps/api/src/**
- apps/api/scripts/**
- docs/architecture.md
- .agents/orchestration/TASKS.md
- .agents/specs/0404-api-refactor/**

## 계획 밖 변경 이유
<!-- 경고가 뜬 파일과 이유: - path/to/file — 이유 -->
- apps/web/src/checks/old-name.test.ts: 옛 이름 검사의 "빼는 파일" 목록이 옮긴 geo 파일(`ask.test` · `gsc` · `gsc.test`)의 옛 경로를 적고 있어 CI gate 가 실패했습니다. 새 경로(`geo/sync/`)로 고쳤습니다.
- apps/admin/src/features/log/story/story.ts: 작업실 이야기의 출처 표기가 `prices/worldbank.ts` 옛 경로였습니다. `prices/sources/worldbank.ts` 로 고쳤습니다(화면 글 한 줄).
- apps/admin/e2e/traffic.spec.ts · apps/web/src/features/flights/graph/flights-graph-view.ts: 주석 안의 옛 경로만 고쳤습니다.

## 위험
- 스크립트가 node 로 시작하지 못할 수 있습니다(0325 와 같은 사고).
  - `sync/` · `plain/` 은 패키지 가져오기 없이, 실제 `.ts` 상대 경로만 씁니다.
  - `script-imports.test` 가 실제로 시작해 확인합니다.
- 예약 실행 순서 · 로그 글이 바뀔 수 있습니다. 기존 `scheduled*.test.ts` 기대를 바꾸지 않습니다.
- 관리 경로의 검사 순서가 바뀔 수 있습니다.
  - fx `/collect` 는 지금처럼 입력 검사를 토큰 검사보다 먼저 합니다(테스트가 그렇게 기대함).
- 실행 기록 메시지 앞머리가 바뀔 수 있습니다. 출처별 오류 이름(`KcsError` 등)을 유지합니다.

## 검증 계획
- 로컬: API typecheck · lint · 단위 테스트 전부(테스트 기대는 그대로, 가져오는 경로만 고침)
- 하네스 단위 테스트
- PR CI gate
- 동작 비교:
  - 바뀐 라우트 응답 · 상태 코드는 기존 라우트 테스트로 확인합니다.
  - 예약 실행은 `scheduled*.test.ts` 로 확인합니다.

## 계획과 달라진 점
- **요청 쪽 잘못은 400 그대로 (동작 하나 바뀜)**
  - 접속 기록 라우트를 `validate("json")` 로 바꾸다가 발견했습니다. JSON 이 아닌 본문이 오면 Hono 검사기가 400 예외를 던지는데, `index.ts` 의 공통 처리기가 이것을 500 으로 바꾸고 있었습니다.
  - 이미 `validate("json")` 을 쓰던 `POST /activity` 도 같은 문제(500)가 있었습니다.
  - 처리기가 400대 예외는 `ApiError` 모양 400 으로 돌려주게 고쳤습니다. 테스트를 더했습니다(`index.test.ts`).
- **`src/db/` 는 자리 유지:** `schema.ts` 가 보호 파일이라 옮기지 않았습니다. `chunk.ts` · `snapshot-keys.ts` 도 그 옆에 두었습니다.
- **`AppType` 내보내기 지움:** Hono RPC 를 쓰지 않는다는 문서 결정(작업 0035)과 맞지 않았고, 쓰는 곳도 없었습니다.
- **오류 이름 유지:** 하나로 합친 `SourceError` 가 출처별 이름(`KcsError` · `KosisError` · `EcosError` · `AirfareError`)을 그대로 가집니다. 실행 기록 메시지 글이 바뀌지 않습니다.
- **글 정리 도구는 한 가지만 합침:**
  - tasks 의 `cleanText` 만 공통으로 옮겼습니다.
  - ga4 의 `textOf`(제어 문자를 한 글자씩 바꿈)와 gsc 의 `clean`(공백을 합치지 않음)은 결과가 달라서 그대로 두었습니다.
- **테스트 기대 바꾼 곳:** 동작 기대는 그대로입니다. 바뀐 것은 가져오는 경로 · 이름뿐입니다.
  - `KcsError` 등 → `SourceError`
  - `readAirfareCalendar` → `calendarOf(latestCalendarRows())`
  - `reasonOf` → `sourceCode`
  - `CustomsResult` → `IndicatorResult`
  - 예약 테스트를 `scheduled/` 로 옮기면서 파일 이름도 바꿨습니다.
