# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- apps/api/src/features/indicators/sources/ecos-macro.ts (새)
  - `ECOS_MACRO_SERIES`: 지표 6개 { series, table, item } · series 이름 `ecos-macro:kr-base-rate` · `ecos-macro:us-policy-rate` · `ecos-macro:current-account` · `ecos-macro:foreign-portfolio` · `ecos-macro:kr-cpi` · `ecos-macro:us-cpi`
  - 요청은 기존 `ecosStatUrl` · `fetchEcosJson` (shared/collect/ecos-client) · 주기 M
  - `parseEcosMacro(body, item)`: TIME YYYYMM · DATA_VALUE 쉼표 제거 · 부호 있는 수 · 다른 항목 코드 줄은 버림 · 0 · 음수 허용
- collect.ts: `collectEcosMacro(store, opts)`
  - 지표마다 따로 요청 · 최근 24개월 · 실패한 지표는 메시지에 모음 · 하나라도 받으면 ok (KOSIS 여러 항목 방식과 같음)
  - 실행 기록 source "ecos-macro" · 저장 source 는 "ecos" (표의 출처 enum 그대로)
- scheduled/handler.ts: 평일 월간 채우기에 한 줄
  - `fillMonthly(cron, env, "ecos_macro", "ecos-macro:current-account", ECOS_MACRO_PUBLISH_DAY, …)`
  - `ECOS_MACRO_PUBLISH_DAY` = 32 (due.ts) → monthlyDue 의 기대 달이 늘 두 달 전 · 두 달 늦게 올라오는 지표에 맞춤
- docs/domain: 새 문서 `docs/domain/fx-drivers.md` (용어 · 지표 표 · 불변식: 원값만 · 해석 문구 없음 · 받지 못한 달 행 없음)

## D1 양
- 받는 날: 6지표 × 24개월 = 144행 덮어쓰기 · 한 달에 받는 날은 보통 며칠 (최신 달이 채워지면 멈춤) · 판단 읽기는 하루 1행

## 파일 계획
- builder
  - apps/api/src/features/indicators/sources/ecos-macro.ts (새)
  - apps/api/src/features/indicators/collect.ts
  - apps/api/src/features/indicators/due.ts
  - apps/api/src/scheduled/handler.ts
  - docs/domain/fx-drivers.md (새)
- test (작업 종류: 숫자 · 동작이 바뀜 → 요구마다 단위 테스트)
  - apps/api/src/features/indicators/sources/ecos-macro.test.ts (새) · 고정 자료(실제 응답 모양)
  - apps/api/src/features/indicators/collect.test.ts · due.test.ts
  - scheduled 테스트(채우기 한 줄 · 필요한 것만)
- lead
  - .agents/specs/0535-ecos-macro-indicators/**

## test 가 정한 것 (79dbbd34 · 받아들임)
- parseEcosMacro(body, item) → { period: YYYY-MM, value }[] · 오류 응답 · 모양 다름은 실패 · 빈 row 는 []
- collectEcosMacro(store, { key, fetcher, now }) → IndicatorResult · 실패 메시지에 지표 이름 · 전부 실패 error · 전부 빈 목록 empty · 저장 실패도 다음 지표 계속
- 예약은 평일 첫 회차에서만(재시도 회차 · 매달 1일 회차는 부르지 않음) · 과세환율 뒤

## 계획 밖 변경 이유
- docs/domain/README.md: 기능 목록에 fx-drivers.md(ID DRV) 한 줄 (builder) · 새 규칙 문서를 목록에서 찾게

## 위험
- 표 코드는 12-10 샘플 키 항목 목록으로 확인 · 실제 키로 6개 모두 받히는지는 첫 운영 실행 기록으로 확인 (사용자)
- 경상수지 단위 백만 달러 · 정책금리 연% · 지수 · 단위가 섞여 있어 화면 작업에서 지표별로 표시 (이 작업은 원값만)
- 첫 수집: 운영 반영 뒤 첫 평일 12:00 회차 (지금 자료 없음 → 바로 받음)
- 버전: @hav/api 수집 추가 · 응답 모양 그대로 → 등급은 머지 전 사용자 확인 (제안 minor)

## 검증 계획
- test: 단위 · typecheck · 테스트 파일 lint · e2e 없음(화면 변화 없음)
- 게이트 PASS · 머지

## 허점
- 받을지 판단이 경상수지 하나: 경상수지만 받고 다른 지표가 실패하면 다음 달 몫이 나올 때까지 다시 받지 않음 · 값을 지어내지는 않고 늦게 채워짐 · 실행 기록 메시지에 실패 지표가 남음 (지금은 받아들임 · 되풀이되면 지표별 판단으로)
