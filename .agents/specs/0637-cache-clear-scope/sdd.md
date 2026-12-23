# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근: 바뀐 자료의 경로만 비움
- `apps/api/src/db/cache.ts`
  - 자료 → 응답 뿌리 표 `DATA_CACHE_ROOTS` (도메인끼리 가져오지 않으므로 db 에 둠)

    | 자료 (키) | 비울 뿌리 | 근거 |
    | --- | --- | --- |
    | `fx` (fx_rates) | `/fx` · `/signal` · `/status` | 신호는 환율로 계산 · 상태는 최근 환율 날짜를 읽음 |
    | `indicators` (indicator_points) | `/indicators` · `/status` | 상태는 수집 기록(fetch_runs)을 읽음 |
    | `prices` (price_levels · imf_price_levels) | `/prices` · `/status` | 위와 같음 |
    | `airfare` (airfare_calendar) | `/airfare` · `/status` | 위와 같음 |

  - `clearApiCacheOf(d1, data: keyof typeof DATA_CACHE_ROOTS)`: 뿌리마다 `/v1` 붙은 주소와 옛 주소 둘 다. 뿌리 자체 · 뿌리 + `?…` · 뿌리 + `/…` 를 지움
    - `/signal` 은 뿌리 자체가 응답이고 `/signal/USD` · `/fx/USD/history?days=365` 는 아래 경로라 셋 다 필요
    - `/fx` 는 `/fx-x` 를, `/v1/…` 를 지우는 패턴은 다른 뿌리를 고르지 않아야 함 (지금 `likeLiteral` 을 그대로 씀)
  - **같은 SQL 에서 지난 날짜 줄도 지움**: `or saved_at < '오늘 UTC 날짜'`
    - 지금은 전체 비움이 지난 날짜 키를 치우는 일까지 함. 경로만 비우면 아무도 치우지 않아 표가 계속 커지고, 앞이 `%` 인 LIKE 가 표 전체를 읽으므로 비용도 커짐
    - 키에 UTC 날짜가 들어 있어 어제 저장한 줄은 다시 쓰이지 않음
  - 실패해도 던지지 않음 (`safe`)
  - `clearApiCache`(전체)는 부하 시험이 "이전"을 재현할 때 쓰므로 남김 · 파일 머리 주석을 새 규칙으로 고침
- 저장소 네 곳이 `clearApiCache(d1)` 대신 자기 자료로 부름
  - fx `saveRates` → `fx` · indicators `savePoints` → `indicators` · prices `saveLevels` · `saveImfLevels` → `prices` · airfare `saveDays` → `airfare`
- 부하 시험 (`apps/api/load/`)
  - `worker.ts`: `/__load/clear` 는 지금처럼 전체 · `/__load/clear?data=fx` 처럼 주면 `clearApiCacheOf` · 모르는 값이면 400
  - `api.k6.mjs`: 시나리오 `collect` 추가. 동시 100명 60초 동안 월 · 수 · 금 첫 회차의 저장 순서 `fx, fx, indicators, airfare × 8` 을 5초 간격으로 재현. `-e CLEAR=all`(이전 · 전체 비움) 또는 `scoped`(이후 · 자료별)
  - `cache_miss` 에 경로 태그(`name`)를 붙여 경로마다 몇 번 DB 를 읽었는지 봄
  - README 에 시나리오 한 줄

## 대안 (작업서의 세 방향)
- 저장 뒤 주요 경로 미리 채움: 고르지 않음
  - 예약 실행 한 번 안에서 `/v1/signal`(4,250줄)까지 계산하면 요청당 CPU 10ms 한도에 걸릴 수 있음 (#918 에서 순간 p99 11ms)
  - 채울 주소 목록(통화 · 기간)을 사이트와 따로 맞춰야 함
- 새 값 전까지 이전 응답: 고르지 않음
  - 사이트는 저장 직후 다시 빌드하며 API 를 한꺼번에 읽음. 이때 이전 응답이 나가면 어제 환율이 하루 동안 화면에 남음 → "새 자료가 바로 보임" 규칙이 깨짐

## 남는 것 (숨기지 않고 결과에 적음)
- 환율을 저장한 직후 환율 · 신호 응답끼리의 몰림은 남음 (하루 1~2번). 지금까지 실패 0 · p95 500ms 이하라 이번에는 받아들임
- 배포 · 날짜가 바뀐 직후도 같음

## 파일 계획
- apps/api/src/db/cache.ts (builder)
- apps/api/src/features/fx/store.ts · indicators/store.ts · prices/store.ts · airfare/store.ts (builder)
- apps/api/load/worker.ts · api.k6.mjs · README.md (builder)
- .changeset/0637-cache-clear-scope.md (builder · `"@hav/api": patch`)
- apps/api/src/db/cache.test.ts · 필요하면 sqlite-d1.testkit.ts (test)
- .agents/specs/0637-cache-clear-scope/** (lead · `results.md` 는 test)

## 계획 밖 변경 이유
- 없음

## 위험
- **표에서 빠진 응답은 새 자료가 와도 낡은 값을 하루 동안 냄** → 테스트가 `cached()` 를 쓰는 공개 자료 경로와 표를 대조
  - 자료 표와 무관한 캐시: `/tasks`(따로 비움) · `/geo` · `/ig` · `/ga4`(1시간 구간). 지금까지는 환율 저장 때 덩달아 비워졌으나 이제 구간이 끝날 때 바뀜 (최대 1시간 · 어드민 화면) → 받아들임
- D1 쓰기: 지우는 줄이 지금보다 줄어듦 · 새 쓰기 없음. 읽기: 비울 때마다 캐시 표 한 번 훑음 (하루 최대 11번 × 그날 캐시 줄 수 · 수백 줄) → 하루 한도(500만 줄)에 견줘 작음

## 검증 계획
- 작업 종류: 동작이 바뀜 → 기능 테스트
- 테스트 위치: 단위 (`cache.test.ts` · `sqliteD1`)
  1. 자료 네 가지마다: 표의 뿌리(/v1 · 옛 주소 · 뿌리 자체 · 쿼리 · 아래 경로) 키는 지워지고 나머지 키는 남음
  2. 비슷한 이름(`/v1/fx-x`)은 남음
  3. 지난 날짜에 저장한 줄은 어떤 자료를 저장해도 지워지고, 오늘 저장한 무관한 줄은 남음
  4. 지우기가 실패해도 던지지 않음
  5. 저장 함수 네 곳이 자기 자료만 비움 (실제 store 를 불러 확인 · 표가 더 필요하면 testkit 에)
- 부하 비교 (test · 이 PC 에서 다른 빌드가 없을 때)
  - 구현 커밋에서 `collect` 를 `CLEAR=all` → `scoped` 번갈아 3번씩 (한 번 60초)
  - 표: 전체 요청 · `cache_miss` 합계와 경로별 · p95 · p99 · 실패 (중앙값 · 최소~최대)
  - "경로마다 한 번이면 될 수"도 함께 적음: all 은 11 × 9 = 99 · scoped 는 비운 경로 수로 계산
  - 로컬 Worker · 로컬 D1 · 만든 자료라 운영 응답 시간이 아님을 첫머리에 적음 · 원본은 작업 폴더 `.tmp/load/`

## 허점
- 어제 분석(0635)은 "비운 직후 한 번"만 보고, 하루에 몇 번 비우는지는 세지 않았음 → 코드에서 세어 최대 11번임을 확인
