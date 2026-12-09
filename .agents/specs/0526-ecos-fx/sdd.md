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
- `collect/collect.ts`
  - 기존 `collectDay`(수출입은행 → 실패면 Frankfurter)는 그대로 두고, ECOS 를 따로 부르는 `collectEcosDay(store, date, opts)` 를 더한다 · 실행 기록 source 는 `"ecos-fx"` (지표 수집의 `"ecos"` 와 섞이지 않게).
  - Frankfurter 예비 줄에서 ECOS 통화(VND · PHP · TWD)는 늘 뺀다 (공식 목록이 비어도) · 상수 하나 `ECOS_CURRENCIES`.
- `collect/daily.ts` `dailyFx`
  - 출처별 판정: `hasSourceRates(date, "koreaexim")` · `hasSourceRates(date, "ecos")`.
  - 첫 예약: 둘 다 부름(서로 따로 · `Promise.allSettled` 같은 방식으로 한쪽 실패가 다른 쪽을 막지 않음).
  - 다시 하는 예약: 빠진 출처만 부름 · 둘 다 있으면 건너뜀.
  - 어느 쪽이든 새 줄을 저장하면 다시 빌드 한 번.
  - 결과 모양: 출처별 결과 둘(`koreaexim` · `ecos`)을 담음 → `routes.ts` · `scheduled/handler.ts` 의 결과 기록 · 응답이 이 모양을 씀.
- `collect/ensure.ts`: `dailyFx(today, true)` 를 그대로 쓰므로 출처별 판정이 따라옴 · 지난 예비 날 복구(`fallbackDate`)는 수출입은행만 (그대로).
- `store.ts`
  - `saveRates`: 공식 출처(koreaexim · ecos)면 덮어쓰기 · frankfurter 만 덮지 않음.
  - `hasOfficialRates(date)` → `hasSourceRates(date, source)` (기본 키 앞부분 · 한 줄 읽기).
  - `officialCurrencies` 는 수출입은행만 (그대로 · 예비가 채울 통화 목록).
- `deps.ts`: `ecosKey: env.ECOS_KEY` 를 환율 의존성에 더함.

### 계약 · 저장 모양
- `packages/shared/src/contracts/fx.ts`: `RateSource` 에 `"ecos"`.
- `apps/api/src/db/schema.ts`(보호 파일): `fx_rates.source` 의 enum 에 `"ecos"` (SQLite 칸은 text · CHECK 없음 → 타입만 바뀜 · 새 마이그레이션 필요 없음).
- 새 마이그레이션 `apps/api/drizzle/migrations/0016_fx_ecos_cleanup.sql`(보호 경로 · 새 파일): `delete from fx_rates where source = 'frankfurter' and currency in ('VND','PHP','TWD')` · 배포 때 `deploy-api.yml` 이 적용.

### 웹
- `apps/web/src/shared/rate/fx-schedule.ts`: 주는 통화 목록 22 → 25 · 머리 주석의 "수출입은행만" 설명 고침.
- 출처 표기: 환율 출처를 글로 바꾸는 곳(통화 상세 · 계산기 · FxRow 타입)에 `ecos` → "한국은행 ECOS" · 송금 칸은 지금 규칙대로 null 이면 "—" (FX-06).
- 방문자 글: about `criteria.ts` 환율 · 자료 출처 줄 · 통화 상세 FAQ 의 수집 일정 글에 "베트남 동 · 필리핀 페소 · 대만 달러는 한국은행 ECOS" 한 줄.

### 문서
- `docs/domain/fx.md`: FX-03(통화 수 · 두 공식 출처) · FX-05(공식 출처 둘 · 예비는 덮지 않음) · FX-07(출처별 다시 받기) · FX-09(예비는 ECOS 통화를 채우지 않음) 고침 · 새 줄 FX-12(ECOS 통화 · 단위 · 송금 환율 없음).

### 변경 기록
- `@hav/api` · `@hav/shared` · `@hav/web` (등급은 머지 전 사용자 확인 · lead 안: api minor · shared minor · web minor).

## 파일 계획
- builder
  - apps/api/src/shared/collect/ecos-client.ts (새)
  - apps/api/src/features/indicators/sources/ecos.ts (공통 쪽을 쓰게)
  - apps/api/src/features/fx/sources/ecos-fx.ts (새)
  - apps/api/src/features/fx/sources/rate.ts
  - apps/api/src/features/fx/collect/collect.ts · daily.ts · ensure.ts
  - apps/api/src/features/fx/store.ts · deps.ts · routes.ts
  - apps/api/src/scheduled/handler.ts (결과 기록 모양이 바뀌면)
  - apps/api/src/db/schema.ts (보호 · 사용자 승인)
  - apps/api/drizzle/migrations/0016_fx_ecos_cleanup.sql · meta (보호 경로 · 새 파일 · 사용자 승인)
  - packages/shared/src/contracts/fx.ts
  - apps/web/src/shared/rate/fx-schedule.ts · 출처 글 바꾸는 곳 · about/criteria.ts · currencies/detail/currency-faq.ts
  - docs/domain/fx.md
  - .changeset/*.md
- test
  - apps/api/src/features/fx/sources/ecos-fx.test.ts (새) · collect · daily · ensure 테스트 · store 를 흉내 내는 메모리 store
  - apps/api/src/features/indicators/ 의 ECOS 테스트 (공통으로 옮긴 뒤 그대로 통과)
  - packages/shared/src/contracts/fx.test.ts (있으면)
  - apps/web/src/shared/rate/fx-schedule.test.ts · 출처 글 테스트 · 웹 고정 자료(fixture)에 세 통화
  - e2e: 새로 쓰지 않음 (연결표가 고름) · 깨지면 그 spec 만
- lead
  - .agents/specs/0526-ecos-fx/**

## 계획 밖 변경 이유

## 위험
- 실행 기록 source: 지표 수집이 이미 `"ecos"` 를 씀 · 월간 채우기(`fillMonthly`) · 상태 화면이 source 로 판정할 수 있어 환율 쪽은 `"ecos-fx"` 로 분리.
- 상태 화면(`status.ts`)은 `koreaexim` 으로 시작하는 실행만 환율로 봄 → ECOS 실패는 상태 화면에 안 보임 · 데이터 검증(data-check)이 매일 통화 수를 보면 거기서 잡힘 · 상태 화면 확장은 범위 밖(필요하면 따로).
- ECOS 게시 시각이 문서에 없음 (12-09 는 13:50 에 있었음) → 12:00 에 빈 값이면 13:30 · 15:00 · ensure(30분마다 17:40 까지)로 메움.
- 다시 빌드 횟수: 수출입은행 12:00 · ECOS 13:30 처럼 따로 들어오면 하루 두 번 빌드 · 허용.
- 보호 파일 두 곳(schema.ts · 새 마이그레이션) → PR 에 사용자가 harness-approved 를 달아야 gate 통과.
- 마이그레이션은 운영 D1 에서 6줄 안팎 지움 · 되돌릴 수 없음 (Frankfurter 를 다시 받으면 복원 가능) · 사용자 확인 대상.
- 계약 enum 확장: 예전 웹 빌드가 `ecos` 를 모르면 zod 실패 → 웹 · api 를 같은 PR 로 내고 main 반영도 같이.
- D1 하루 양: 평일 ECOS 1회 × 3줄 쓰기 + 실행 기록 1줄 · 다시 받기 판정은 한 줄 읽기 × 하루 최대 14회 → 쓰기 하루 10줄 미만 · 읽기 수십 줄 (한도 대비 무시할 양).
- 키 노출: 주소에 키가 들어가므로 오류 글 · 실행 기록에 주소를 그대로 넣지 않음 (지표용과 같은 지우기).

## 검증 계획
- builder: 타입 검사 · 바꾼 파일 lint(git 훅) · 푸시
- test: 단위(ECOS 파싱 · 데이터 없음 · 오류 · 단위 · 키 지우기 · 한쪽 실패 · 예비 제외 · 출처별 다시 받기 · 다시 빌드 한 번) · 웹 목록 · 출처 글 · 바꾼 스토리 · 새로 쓰거나 고친 e2e spec 만 로컬
- lead: PR gate(Full) · review 요청 · 사용자 harness-approved · 등급 확인 · 머지 뒤 첫 수집(평일 12:00 KST) 결과 확인

## 허점
