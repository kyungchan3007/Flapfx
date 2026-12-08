# SDD: 브라우저 오류 → GA4 → ga4-sync → 어드민 오류 탭 · 텔레그램 (작업 0520)

> 요구사항: [prd.md](prd.md)

## 접근

### 흐름
```
브라우저 오류 · 오류 화면 → gtag('event','exception',{description, error_kind, fatal}) (운영 주소만)
  → GA4 (하루 처리)
  → ga4-sync.yml 04:50 KST: scripts/ga4-sync.ts 가 runReport 2~3번 더 부름
  → team_snapshots key ga4-exceptions 한 장 (CHANGED: 값이 같으면 쓰지 않음)
  → API /ga4 응답의 errors 칸 → 어드민 /traffic "오류" 탭
  → 어제 1건 이상이면 같은 워크플로에서 텔레그램 한 줄
```

### web (apps/web/src/shared/seo)
- `track-exception.ts` (순수 함수 + 보내기)
  - `cleanMessage(raw)`: 제어 문자 → 공백 · 주소의 `?` `#` 뒤 지움 · `\d{3,}` → `#` · 앞뒤 공백 정리 · 100자
  - `exceptionKey(path, kind, msg)` · 페이지 한 번 연 동안의 Set · 5건 상한
  - `trackException(kind, raw)`: 서버 · 운영 주소 아님 · gtag 없음 → 아무것도 안 함 (track-click.ts 와 같은 판정 `analyticsEnabled`)
  - `fromErrorEvent(e)`: `e.filename` 이 있고 같은 출처(location.origin)가 아니면 버림 · 문구 "Script error." 버림
  - `fromRejection(e)`: reason 이 Error 면 message · 글이면 그 글 · 그 밖은 "non-error rejection"
  - 다른 출처 판정은 `isForeign` 하나: window error 는 filename · Promise 거부는 stack 에서 message 를 뺀 뒤 첫 주소 · 우리 출처가 아니거나 확장 스킴이면 보내지 않음 · 주소가 없으면 보냄 (리뷰 꼭 고침 · 외부 태그 오류가 새던 문제)
- `use-error-tracking.ts`: 운영일 때만 window error · unhandledrejection 듣기 (use-click-tracking.ts 와 같은 모양)
- `analytics-script.tsx`: `useErrorTracking()` 한 줄
- `shared/errors/use-crash-screen.ts`: 기존 console 기록 옆에 `trackException("screen", error.message)` (fatal true)
  - global-error 는 레이아웃이 없어 gtag 태그가 없을 수 있음 → gtag 없으면 조용히 건너뜀 (요구대로)

### 계약 (packages/shared/src/contracts/ga4.ts)
- `ErrorReport = { from, to, days: [{day, count}], messages: [{kind, text, count}] | null, paths: [{path, count}], yesterday: {day, count, top: string | null} }`
- `Ga4Report.errors: ErrorReport.nullable().default(null)` (예전 응답 호환 · 0349 · 0359 와 같은 방식)

### api
- `db/snapshot-keys.ts`: `ga4Errors: "ga4-exceptions"`
- `features/ga4/sync/errors.ts` (스크립트가 상대 경로로 가져옴 · 패키지 이름 가져오기 없음)
  - `errorDayRows(json)`: ["date","eventName"] × ["eventCount"] 에서 eventName === "exception" 만
  - `errorPathRows(json)`: ["date","eventName","pagePath"] × ["eventCount"]
  - `errorMessageRows(json)`: ["date","eventName","customEvent:error_kind","customEvent:description"] × ["eventCount"]
  - `errorSnapshot(days, paths, messages | null, range, yesterday)`: 위 10개 · 수 많은 순 · 같으면 글 순 · 어제 값
  - `errorSql(data, syncedAt)`: `snapshotRowSql("CHANGED", …)` · null 이면 빈 글
  - `errorAlert(data)`: 어제 1건 이상이면 한 줄 · 아니면 "" · 문구는 앞 60자
- `features/ga4/snapshots.ts`: `ErrorData` · `parseErrors(body)` (모양이 다르면 null)
- `features/ga4/store.ts`: 읽는 키 목록에 ga4Errors
- `features/ga4/summary.ts`: 응답에 `errors`
- `isErrorReport(json, dims, mets)`: 응답 모양 검사 (객체 · 요청한 차원 · 지표 이름이 헤더에 모두 있음 · rows 는 없거나 배열 · GA4 는 0건이면 rows 를 뺌) · cellsOf 는 모양이 깨져도 [] 라 정상 0건과 구분하지 못함 (리뷰 꼭 고침)
- `scripts/ga4-sync.ts`: 오류 보고서 셋을 try 로 감쌈 · 날짜 · 경로가 실패하거나 isErrorReport 를 못 넘으면 저장 · 알림 안 함(지난 값 유지) · 문구만 그러면 messages null · 알림 글은 `GA4_ERROR_ALERT_FILE` 경로가 있을 때 그 파일에 씀 (표준 출력은 SQL 그대로)
- GA4 Data API 의 eventName 필터는 코드에서 거름 (행이 적음 · dimensionFilter 를 쓰면 응답 모양 검사가 하나 더 늘어남)

### 워크플로 (.github/workflows/ga4-sync.yml · 보호)
- "GA4 → SQL" 단계에 `GA4_ERROR_ALERT_FILE: .tmp/ga4-error-alert.txt`
- "D1 에 저장" 뒤 "오류 알림" 단계: 파일이 비었거나 없으면 끝 · 있으면 data-check.yml 과 같은 curl (TELEGRAM_BOT_TOKEN · TELEGRAM_CHAT_ID · 없으면 건너뜀) · 실패해도 수집 결과는 성공(continue-on-error)
- 알림 글을 로그 · 단계 요약에 찍지 않음 (문구가 공개 Actions 로그에 남지 않게)

### admin (apps/admin/src/features/traffic)
- `traffic-tabs.tsx` + `use-traffic-tab.ts`: role=tablist · 화살표 좌우 · Home/End · aria-selected · 선택한 탭은 주소 해시(#errors) 로 기억 (새로 고침 뒤 유지 · 경로는 그대로 /traffic)
- `traffic-page.tsx`: 머리 아래 탭 · 유입 탭은 지금 `TrafficBody` 그대로 · 오류 탭은 `ErrorsBody`
- `errors-view.ts`: 응답 → 표 칸 (순수 · 날짜 최근 날부터 · 빈 상태 구분: null=받지 못함 · days 빈 배열=오류 없음 · messages null=문구 미등록 안내)
- `errors-body.tsx`: 받는 중 · 받지 못함 · 표 세 개 (같은 `useGa4Report` 응답을 씀 · 요청 하나 더 늘리지 않음)
- 로직은 ts · tsx 는 그리기만 (코드 구조 기준)

## 대안 · 트레이드오프
- 새 표(ga4_errors) + 마이그레이션: 날짜 · 문구별로 쌓기 좋지만 schema.ts · 마이그레이션(보호)이 바뀌고 쓰기가 행 수만큼 늘어남 → 고르지 않음 (28일을 매일 다시 받으므로 한 장으로 충분)
- 어드민 새 경로 /errors: 메뉴 · 접근 제한(OWNER_ONLY_PAGES) · 메뉴 테스트 · e2e 연결까지 바뀜 → 탭으로
- 오류 수집 서비스(Sentry 등): 스택까지 받지만 새 계정 · 비용 · 개인정보 검토 → 작업서가 막음
- 알림을 data-check.yml 에 붙이기: 평일만 돎 · GA4 키가 그 워크플로에 없음 → ga4-sync 에 붙임

## 파일 계획
builder (구현)
- apps/web/src/shared/seo/track-exception.ts (새)
- apps/web/src/shared/seo/use-error-tracking.ts (새)
- apps/web/src/shared/seo/analytics-script.tsx
- apps/web/src/shared/errors/use-crash-screen.ts
- packages/shared/src/contracts/ga4.ts
- apps/api/src/db/snapshot-keys.ts
- apps/api/src/features/ga4/sync/errors.ts (새)
- apps/api/src/features/ga4/snapshots.ts
- apps/api/src/features/ga4/store.ts
- apps/api/src/features/ga4/summary.ts
- apps/api/scripts/ga4-sync.ts
- .github/workflows/ga4-sync.yml (보호 · 사용자 harness-approved)
- apps/admin/src/features/traffic/traffic-page.tsx
- apps/admin/src/features/traffic/traffic-tabs.tsx (새)
- apps/admin/src/features/traffic/use-traffic-tab.ts (새)
- apps/admin/src/features/traffic/errors-view.ts (새)
- apps/admin/src/features/traffic/errors-body.tsx (새)
- .changeset/ga4-errors.md (새 · 등급은 머지 전 사용자 확인)

test (테스트)
- apps/web/src/shared/seo/track-exception.test.ts (새)
- apps/api/src/features/ga4/sync/errors.test.ts (새)
- apps/api/src/features/ga4/summary.test.ts
- packages/shared/src/contracts/ga4.test.ts (있으면 고침 · 없으면 새)
- apps/admin/src/features/traffic/errors-view.test.ts (새)
- apps/admin/src/features/traffic/use-traffic-tab.test.ts (새 · 탭 이동 계산)
- storybook/ui/stories/** 또는 어드민 스토리가 있는 곳: 오류 탭 상태별 스토리 · 탭 키보드 확인 (어드민 스토리 자리가 없으면 단위로 바꿔 확인 · trace 에 적음)
- apps/api/src/script-imports.test.ts · role-boundary.test.ts (스크립트 가져오기 목록이 새 파일을 요구할 때만)

lead
- .agents/specs/0520-ga4-errors/**

e2e: 새로 쓰지 않음 (새 페이지 아님 · 핵심 흐름 아님 · team.md 네 경우 밖)

## 계획 밖 변경 이유
- apps/admin/src/features/traffic/traffic-body.tsx: 응답(report)을 prop 으로 받음 · 두 탭이 요청 한 번을 같이 쓰려면 필요
- apps/admin/src/shared/ui/admin.css 한 줄: .adm-seg 선택 모양을 aria-selected 에도 적용 · all: unset 이라 유틸 클래스로는 안 됨
- storybook/tsconfig.json 한 줄: "@/*" 에 apps/admin/src 를 더함 · 새 어드민 오류 탭 스토리가 @/ 로 어드민 파일을 가져와 스토리북 타입 검사가 실패함 (CI · 훅 밖 검사지만 깨진 채 두지 않음)

## 위험
- 맞춤 측정기준 미등록: 문구 칸이 비어 보임 · 어드민에 등록 안내 문구 · 사용자에게 PR 회신 맨 위에 알림
- 오류 폭주: 한 페이지 5건 상한 · GA4 이벤트 수 한도(무료 속성)에 닿지 않게
- 개인정보: 문구에 입력값이 섞일 수 있음 → 숫자 가리기 · 주소 쿼리 지우기 · 100자 · 공개 로그 · 이슈에 문구를 남기지 않음
- GA4 지연: 04:50 의 어제 수가 덜 셀 수 있음 → 다음 날 28일 다시 받기로 바로잡힘
- 텔레그램 단계 실패가 수집을 실패로 만들면 안 됨 → continue-on-error
- global-error 화면에는 gtag 가 없을 수 있음 → 조용히 건너뜀 (window error 로는 잡힘)
- 운영 반영 전까지 자료 없음: 오류 탭은 "받지 못함"으로 보임 (main 반영 · 다음 04:50 뒤부터)

## 검증 계획
- 단위: web track-exception · api errors · summary · 계약 · admin errors-view · 탭 이동
- 스토리(가능하면): 오류 탭 네 상태 · 키보드 · 270 · 390 넘침
- CI gate (develop PR · 연결 spec 만)
- 머지 뒤: `gh workflow run ga4-sync.yml --ref develop` 한 번 → 성공 · D1 쓴 행 · 텔레그램(어제 0 이면 안 옴) · 어드민 미리보기에서 오류 탭
- 운영 이벤트 확인은 main 반영 뒤 (미리보기는 GA4 를 끔)

## 계획과 달라진 점
- 문구 속 이메일도 '(email)' 로 가림 (개인정보)
- 확장 프로그램 stack 에서 나온 Promise 거부는 보내지 않음 (다른 출처 오류와 같은 이유)
- GA4 가 '(not set)' 으로 준 문구 행은 버림 (맞춤 측정기준 등록 전 자료)
- 공개 Actions 요약에는 오류 건수도 남기지 않고 '받음 · 없음'만
- 버전 등급 안 (머지 전 사용자 확인): web patch · api minor(응답 칸 추가) · shared minor(계약 추가)
