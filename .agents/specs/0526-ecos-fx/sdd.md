# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 과정: [trace.md](trace.md)

## 접근
### 출처 (api)
- 새 `apps/api/src/features/fx/sources/ecos-fx.ts`: 731Y001 · D · 그 날짜 하루 · 항목 셋(0000035 · 0000034 · 0000031)을 받아 `RateRow` 로.
  - 주소 · 오류 판정은 지표용 `indicators/sources/ecos.ts` 와 같은 방식(정상 `StatisticSearch.row` · 오류는 HTTP 200 + `RESULT`). 공통 부분(주소 만들기 · RESULT 판정)은 두 곳에서 쓰게 되므로 `apps/api/src/shared/collect/ecos-client.ts` 로 뺀다 (코드 구조 기준: 2곳 이상은 공통).
  - 데이터 없음(INFO-200)은 그 날 빈 값(`[]`) · 그 밖 RESULT 는 `SourceError("ecos-fx", 코드)`.
  - 항목 → 통화 · 단위 고정표: 0000035 VND 100 · 0000034 PHP 1 · 0000031 TWD 1. 표에 없는 항목은 버림 · `DATA_VALUE` 가 숫자가 아니면 그 줄 버림 (지어내지 않음).
  - `ttb` · `tts` 는 null · `source: "ecos"`.
  - 키는 주소에만 · 오류 글에서 키를 지움(지표용 `errorText` 와 같음).
- `sources/rate.ts`: `source` 에 `"ecos"` 추가.

### 수집 (api)
- 공식 출처 상수 하나: `OFFICIAL_SOURCES = ["koreaexim", "ecos"]` · `ECOS_CURRENCIES = ["VND", "PHP", "TWD"]` (fx 기능 안 한 곳).
- `collect/collect.ts`
  - 기존 `collectDay`(수출입은행 → 실패면 예비) 흐름 그대로 · 예비 거르기는 `officialCurrencies("koreaexim")` → 수출입은행 실패 날 예비는 22개만 채움.
  - 새 `collectEcosDay(store, date, opts)`: ECOS 만 · 실행 기록 source `"ecos-fx"` (지표 수집의 `"ecos"` 와 섞이지 않게) · `opts.fallback` 이 참이고 ECOS 가 빈 값 · 오류면 예비(Frankfurter)에서 `ECOS_CURRENCIES` 만 채움 · 실행 기록 source `"ecos-fx→frankfurter"`.
- `collect/daily.ts` `dailyFx`
  - 출처별 판정: `hasSourceRates(date, "koreaexim")` · `hasSourceRates(date, "ecos")`.
  - 첫 예약(12:00): 둘 다 따로 부름 (한쪽 실패가 다른 쪽을 막지 않음) · ECOS 예비는 쓰지 않음.
  - 다시 하는 예약 · 메우기: 빠진 출처만 부름 · 둘 다 있으면 건너뜀.
  - ECOS 마지막 실패 판정: 한국 17:30 이후 실행이고 그날 수출입은행 공식 값이 있는데 ECOS 값이 없으면 `collectEcosDay(..., { fallback: true })` (영업일 확인 · 공휴일은 채우지 않음).
  - 새 줄을 저장하면 다시 빌드 한 번 · 결과는 출처별 둘(`koreaexim` · `ecos`) → `routes.ts` · `scheduled/handler.ts` 기록 모양.
- `collect/ensure.ts`: `dailyFx(today, true)` 그대로 → 출처별 · 마지막 실패 판정이 따라옴 · 지난 예비 날 복구는 그 날짜에 예비 줄이 있는 출처별로 공식 값 다시 받기(수출입은행 22개 · ECOS 3개 · 예비는 다시 받지 않음).
- `store.ts`
  - `saveRates`: 공식 출처(koreaexim · ecos)면 덮어쓰기 · frankfurter 만 덮지 않음.
  - `hasOfficialRates(date)` → `hasSourceRates(date, source)` (기본 키 앞부분 · 한 줄 읽기).
  - `officialCurrencies(source)`: 그 출처가 최근 30일에 준 통화.
  - `fallbackDate`: 그대로(예비 줄이 남은 최근 날) · 어느 출처를 다시 받을지는 그 날의 예비 줄 통화로 정함.
- `signal/signal.ts`: 공식 판정 `r.source === "koreaexim"` → `OFFICIAL_SOURCES` 포함 여부 (세 통화 신호).
- `deps.ts`: `ecosKey: env.ECOS_KEY`.

### 한 번 채우기 (api · 배포 뒤 한 번)
- 새 경로 `POST /fx/backfill` (기존 `POST /fx/collect` 와 같은 `adminToken` 보호 · 응답은 출처별 받은 줄 수 · 키 · 응답 글 없음).
  - ECOS: 731Y001 · D · 오늘 기준 최근 1년 · 항목 셋을 각각 한 번(요청 3회) → 받은 값만 저장(공식이라 덮어씀).
  - 수출입은행: 2026-04-06 · 2026-09-15 두 날짜를 `collectDay(..., { fallback: false })` 로 다시 받기 · 못 받으면 그대로(예비 줄 남음).
  - 다시 불러도 같은 결과(덮어쓰기라 줄이 늘지 않음).
- 실행 방법: `docs/domain/fx.md` 에 한 줄 · 사용자가 관리자 토큰으로 `curl -X POST <api>/fx/backfill -H "Authorization: Bearer $ADMIN_TOKEN"` 한 번 (토큰 값은 문서 · 로그에 쓰지 않음) · 끝나면 사이트 다시 빌드(기존 배포 훅 · 응답에 rebuild 결과).
- D1 양: ECOS 약 250영업일 × 3 = 약 750줄 쓰기 + 수출입은행 2일 × 22줄 · 한 번만.

### 계약 · 저장 모양
- `packages/shared/src/contracts/fx.ts`: `RateSource` 에 `"ecos"`.
- `packages/shared/src/domain/currency.ts` `SOURCE_NAME`: `{ koreaexim: "한국수출입은행", ecos: "한국은행 ECOS", frankfurter: "해외 중앙은행 공개 환율" }`.
- `apps/api/src/features/fx/sources/rate.ts` · `apps/api/src/db/schema.ts`(보호 · CHECK 없음 → 타입만) · `apps/web/src/features/currencies/detail/detail-view.ts` 의 출처 타입: `"ecos"` 추가 (`FxRate["source"]` 하나를 쓰게).
- 새 마이그레이션 `apps/api/drizzle/migrations/0016_fx_ecos_cleanup.sql`(보호 경로 · 새 파일 · 사용자 승인됨): `delete from fx_rates where source = 'frankfurter' and currency in ('VND','PHP','TWD')` · 배포 때 `deploy-api.yml` 이 적용 · 한 번 채우기보다 먼저 돎.

### 웹
- `apps/web/src/shared/rate/fx-schedule.ts`: 주는 통화 목록 22 → 25 · 머리 주석의 "수출입은행만" 설명 고침.
- 출처 표기: 환율 출처를 글로 바꾸는 곳(통화 상세 · 계산기 · FxRow 타입)에 `ecos` → "한국은행 ECOS" · 송금 칸은 지금 규칙대로 null 이면 "—" (FX-06).
- 방문자 글: about `criteria.ts` 의 "예비 출처(Frankfurter)" · "예비 Frankfurter" → "해외 중앙은행 공개 환율" · 환율 줄에 "베트남 동 · 필리핀 페소 · 대만 달러는 한국은행 ECOS" · 통화 상세 FAQ 수집 일정 글에도 같은 한 줄 · 웹에 "Frankfurter (예비)" 글자가 남지 않게.

### 문서
- `docs/domain/fx.md`: FX-03(통화 수 · 두 공식 출처) · FX-05(공식 출처 둘 · 예비는 덮지 않음) · FX-07(출처별 다시 받기) · FX-09(예비 통화 목록은 출처별 · 세 통화는 ECOS 마지막 실패 날만 예비) · 한 번 채우기 실행 방법 고침 · 새 줄 FX-12(ECOS 통화 · 단위 · 송금 환율 없음).

### 변경 기록
- `@hav/api` · `@hav/shared` · `@hav/web` (등급은 머지 전 사용자 확인 · lead 안: api minor · shared minor · web minor).

## test 가 정한 계약 (테스트 먼저 · 3381e538 · lead 받아들임)
- `DailyResult = { skipped: true } | { skipped: false, date, koreaexim: CollectResult | null, ecos: CollectResult | null, rebuild }` (null = 그 출처 건너뜀) · `DailyDeps.hasSourceRates(date, source)` · `ecosKey` · 예약 기록은 출처별 둘 · 한쪽 error 면 warn
- `features/fx/sources/official.ts`: `OFFICIAL_SOURCES` · `ECOS_CURRENCIES` · `ecos-fx.ts`: `ECOS_FX_ITEMS` · `parseEcosFx(body, fetchedAt)` · `fetchEcosFx(date, key, fetcher, now)` (항목마다 요청 하나 · 키 없으면 no-key · SourceName 에 `ecos-fx`)
- `collectEcosDay(store, date, { ecosKey, fetcher, now, fallback })` · `RateStore.officialCurrencies(source)`
- ensure 의 예비 날 복구: `deps.fallbackCurrencies(date)` 로 출처 고름 (세 통화면 ECOS · 나머지면 수출입은행)
- `backfillFx(store, { ecosKey, koreaeximKey, fetcher, now }) → { ecos, koreaexim }` (줄 수) · ECOS 한 요청 건수 한도 300 이상(1년이 100건 넘음) · `POST /fx/backfill` adminToken

## lead 결정 (test 질문 · 12-09 06:20Z)
- 바닥 띠 출처 글 `RATE_SOURCE_LABEL`: "한국수출입은행 · 한국은행 ECOS(베트남 동 · 필리핀 페소 · 대만 달러) · 해외 중앙은행 공개 환율(받지 못한 날)" 로 고침 ("예비" · "Frankfurter" 글자 없이 · 사용자 결정 2번과 같은 원칙) · `packages/shared/src/domain/currency.ts` · currency 테스트
- 17:30 이후 ECOS 예비 판정은 이번 실행에서 수출입은행을 먼저 처리한 뒤의 상태로 본다 (같은 실행에서 수출입은행을 막 받은 경우도 영업일로 확인됨 → 예비 채움) · 그 경우 테스트 하나 더
- 상태 화면(status.ts) ECOS 실패: 범위 밖 그대로
- builder 가 찾은 허점: ECOS 세 통화 중 일부만 받아도 그날 ecos 값 있음으로 봐 빠진 통화를 다시 안 받음 → ECOS 는 세 통화가 모두 있어야 있음으로 판정 · 17:30 뒤 예비는 빠진 통화만 (test · builder 합친 뒤 고침)
- 순서: builder · test 가 동시에 끝나 서로 푸시가 막힘(실패 테스트 · 옛 테스트) → test 가 builder 커밋을 자기 테스트 위에 합쳐 테스트를 맞춘 뒤 푸시

## 파일 계획
- builder
  - apps/api/src/shared/collect/ecos-client.ts (새)
  - apps/api/src/features/indicators/sources/ecos.ts (공통 쪽을 쓰게)
  - apps/api/src/features/fx/sources/ecos-fx.ts (새)
  - apps/api/src/features/fx/sources/rate.ts
  - apps/api/src/features/fx/collect/collect.ts · daily.ts · ensure.ts
  - apps/api/src/features/fx/store.ts · deps.ts · routes.ts (POST /fx/backfill 포함)
  - apps/api/src/features/fx/collect/backfill.ts (새 · 한 번 채우기)
  - apps/api/src/features/signal/signal.ts
  - apps/api/src/scheduled/handler.ts (결과 기록 모양이 바뀌면)
  - apps/api/src/db/schema.ts (보호 · 사용자 승인)
  - apps/api/drizzle/migrations/0016_fx_ecos_cleanup.sql · meta (보호 경로 · 새 파일 · 사용자 승인)
  - packages/shared/src/contracts/fx.ts · packages/shared/src/domain/currency.ts (SOURCE_NAME)
  - apps/web/src/features/currencies/detail/detail-view.ts (출처 타입)
  - apps/web/src/shared/rate/fx-schedule.ts · 출처 글 바꾸는 곳 · about/criteria.ts · currencies/detail/currency-faq.ts
  - docs/domain/fx.md
  - .changeset/*.md
- test
  - apps/api/src/features/fx/sources/ecos-fx.test.ts (새) · collect · daily(출처별 · 17:30 마지막 실패 예비 · 공휴일 안 채움) · ensure(예비 날 출처별 복구) · backfill(새) · signal 테스트 · store 를 흉내 내는 메모리 store
  - apps/api/src/features/indicators/ 의 ECOS 테스트 (공통으로 옮긴 뒤 그대로 통과)
  - packages/shared/src/contracts/fx.test.ts (있으면)
  - apps/web/src/shared/rate/fx-schedule.test.ts · 출처 글 테스트 · packages/shared currency 테스트(SOURCE_NAME) · 웹에 "Frankfurter (예비)" 글자가 남지 않는지 · 웹 고정 자료(fixture)에 세 통화
  - e2e: 새로 쓰지 않음 (연결표가 고름) · 깨지면 그 spec 만
- lead
  - .agents/specs/0526-ecos-fx/**

## 계획 밖 변경 이유
- packages/shared/src/domain/currency.ts: `OFFICIAL_RATE_SOURCES` · `ECOS_CURRENCIES` 상수를 shared 에 둠 (signal 이 fx 기능 폴더를 가져올 수 없음 · test 계약의 official.ts 대신) · `RATE_SOURCE_LABEL` 문구 · PHP 이름
- apps/api/src/features/fx/sources/frankfurter.ts: `NOTICE_UNIT` 에 VND 100 (예비도 100동 단위로 저장 · FX-04)
- store `lastFxRunAt` 이 `ecos-fx` 실행도 봄 (메우기 20분 간격)
- apps/web currencies/converter/convert.ts 주석
- packages/shared/src/domain/travel.ts: 필리핀(PHL) 통화가 null 이라 PHP 를 받아도 여행 물가 · 홈 카드에 환율이 안 나옴 → PHP (대만이 있으면 TWD) · 작업 목적(세 통화를 보이게)에 필요
- 기존 테스트 facts · sea-view · hero-pick: 베트남 동이 이제 제공 통화라 기대 글이 바뀜 (test)
- 범위 밖으로 남김: apps/admin 상태 화면(run-summary · status-text · focus-data 가 `koreaexim` 판정 · ecos-fx 실행이 안 보임) · apps/api/scripts/data-check-rules.ts(22개 기준 규칙) · status.ts

## 위험
- 실행 기록 source: 지표 수집이 이미 `"ecos"` 를 씀 · 월간 채우기(`fillMonthly`) · 상태 화면이 source 로 판정할 수 있어 환율 쪽은 `"ecos-fx"` 로 분리.
- 상태 화면(`status.ts`)은 `koreaexim` 으로 시작하는 실행만 환율로 봄 → ECOS 실패는 상태 화면에 안 보임 · 데이터 검증(data-check)이 매일 통화 수를 보면 거기서 잡힘 · 상태 화면 확장은 범위 밖(필요하면 따로).
- ECOS 게시 시각이 문서에 없음 (12-09 는 13:50 에 있었음) → 12:00 에 빈 값이면 13:30 · 15:00 · ensure(30분마다 17:40 까지)로 메움.
- 마지막 실패 판정 시각: GitHub 예약이 몇 시간 늦으면 17:30 이후 메우기가 늦게 돎 → 그만큼 예비 채움도 늦음 (지연은 고치지 않음 · 사용자 결정).
- 공식 판정에 ECOS 를 넣으며 `koreaexim` 고정을 놓치는 곳: signal · store · status 저장소의 `source = 'koreaexim'` 질의 → builder 가 `koreaexim` 글자를 저장소 전체에서 찾아 공식 판정인 곳만 바꿈(상태 화면 첫 수집 시각은 수출입은행 기준 그대로).
- 한 번 채우기 경로가 남는 것: 관리자 토큰 보호 · 덮어쓰기라 다시 불러도 해 없음 · 지우지 않음.
- 다시 빌드 횟수: 수출입은행 12:00 · ECOS 13:30 처럼 따로 들어오면 하루 두 번 빌드 · 허용.
- 보호 파일 두 곳(schema.ts · 새 마이그레이션) → PR 에 사용자가 harness-approved 를 달아야 gate 통과.
- 마이그레이션은 운영 D1 에서 6줄 안팎 지움 · 되돌릴 수 없음 (Frankfurter 를 다시 받으면 복원 가능) · 사용자 확인 대상.
- 예비 표시 이름 변경은 22개 통화 화면 글도 바뀜 (스토리 · 테스트 글 고침 필요).
- 계약 enum 확장: 예전 웹 빌드가 `ecos` 를 모르면 zod 실패 → 웹 · api 를 같은 PR 로 내고 main 반영도 같이.
- D1 하루 양: 평일 ECOS 1회 × 3줄 쓰기 + 실행 기록 1줄 · 다시 받기 판정은 한 줄 읽기 × 하루 최대 14회 → 쓰기 하루 10줄 미만 · 읽기 수십 줄 (한도 대비 무시할 양).
- 키 노출: 주소에 키가 들어가므로 오류 글 · 실행 기록에 주소를 그대로 넣지 않음 (지표용과 같은 지우기).

## 검증 계획
- builder: 타입 검사 · 바꾼 파일 lint(git 훅) · 푸시
- test: 단위(ECOS 파싱 · 데이터 없음 · 오류 · 단위 · 키 지우기 · 한쪽 실패 · 예비 제외 · 출처별 다시 받기 · 다시 빌드 한 번) · 웹 목록 · 출처 글 · 바꾼 스토리 · 새로 쓰거나 고친 e2e spec 만 로컬
- lead: PR gate(Full) · review 요청 · 사용자 harness-approved · 등급 확인 · 머지 뒤 첫 수집(평일 12:00 KST) 결과 확인

## 허점
