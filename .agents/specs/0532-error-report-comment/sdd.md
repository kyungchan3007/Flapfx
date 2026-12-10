# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 자료 넘기기: ga4-sync.ts 가 오류 보고 결과를 파일(GA4_ERROR_REPORT_FILE · runner 임시 폴더)로 씀
  - `{ status: "ok", days, paths, kinds | null }` 또는 `{ status: "missing", reason: "request" | "shape" }`
  - kinds 는 문구 행에서 day · kind · count 만 남김 · description 은 파일에도 쓰지 않음
  - 스크립트가 앞 단계(날짜별 · 유입 등)에서 죽어 파일이 없으면 "요청 실패"로 봄
- 종류는 문구와 따로 받음: GA4 요청 하나 더(["date","eventName","customEvent:error_kind"]) · 문구 요청은 지금처럼 어드민용으로만
  - 문구 행에서 종류를 뽑으면 문구가 "(not set)"인 행이 빠져 종류 건수가 줄어듦
- 순수 함수 계약 (새 모듈 apps/api/src/features/ga4/sync/error-report.ts · test 는 이 계약으로 먼저 씀)
  ```ts
  export type ErrorKindRow = { day: string; kind: string; count: number }; // "(not set)" 은 "" 로
  export type ErrorReportFile =
    | { status: "ok"; days: ErrorDayRow[]; paths: ErrorPathRow[]; kinds: ErrorKindRow[] | null } // kinds null = 종류 요청 실패
    | { status: "missing"; reason: "request" | "shape" };
  export type DayReport = { day: string; count: number; kinds: { kind: string; count: number }[] | null; paths: { path: string; count: number }[] };
  export const errorKindRows: (apiJson: unknown) => ErrorKindRow[];          // exception 행만 · errorPathRows 와 같은 방식
  export const cleanPath: (path: string) => string;                          // "?" · "#" 뒤 제거 · 빈 값이면 "/"
  export function reportedDates(bodies: string[]): { ok: Set<string>; missing: Set<string> }; // <!-- error-auto D --> · <!-- error-auto-missing D -->
  export function datesToWrite(yesterday: string, written: Set<string>, windowDays?: number): string[]; // 기본 7 · yesterday 포함 지난 7일 중 written 에 없는 날 · 오래된 날 먼저
  export function dayReport(file: Extract<ErrorReportFile, { status: "ok" }>, day: string): DayReport; // 건수 = days 합 · 경로는 cleanPath 뒤 합쳐 많은 순 위 5 · 종류는 합쳐 많은 순
  export function errorComment(r: DayReport): string;
  export function missingComment(day: string, reason: "request" | "shape"): string;
  export function plannedComments(file: ErrorReportFile | null, yesterday: string, bodies: string[]): { day: string; body: string }[];
  ```
- 댓글 본문 (첫 줄은 머리 주석 · 둘째 줄 제목)
  - 있음: `## YYYY-MM-DD 브라우저 오류` · `- 오류 N건` · `- 종류: 화면 a건 · 스크립트 b건 …`(error_kind 값 그대로 · 빈 값은 "종류 없음") · `- 많이 난 경로` 아래 `  - /path N건` · 끝에 `- 오류 문구는 어드민 유입 화면 "오류" 탭에서 봅니다`
  - 없음: 제목 + `- 오류 없음` (status ok · 그날 0건일 때만)
  - 종류 null: `- 종류 자료를 받지 못함` · 종류가 모두 빈 값: `- 종류 값이 비어 있음 (맞춤 측정기준 미등록일 수 있음)`
  - 그날 0건이면 종류 null · 빈 값과 관계없이 `- 오류 없음` 만 (종류 줄 없음)
  - 오류는 있는데 그날 종류 행이 0개면 `- 종류 값이 비어 있음 …` (test 가 정함 · 받아들임)
  - 건수가 같으면 종류 · 경로 글자 순 (errors.ts 의 summed 와 같음)
  - 못 받음: `<!-- error-auto-missing D -->` · 제목 · `- GA4 오류 자료를 받지 못함 (요청 실패 | 응답 모양 다름)` · 0건이라고 쓰지 않음
  - 종류 · 경로 값의 `@` · `<` 는 비슷한 글자로 바꿈: GA4 에는 누구나 값을 보낼 수 있어 공개 댓글에서 사람 알림 · HTML 이 되지 않게 (builder 제안)
  - 문구(description) 원문 · 건수 외 숫자 · 내부 절차 문장은 쓰지 않음
- plannedComments
  - file null → missing(request) 로 봄
  - missing → 어제만 · 어제의 ok 나 missing 머리가 이미 있으면 빈 목록
  - ok → datesToWrite(yesterday, ok 날짜) 마다 errorComment(dayReport) · missing 만 있던 날도 다시 씀
- 새 스크립트 apps/api/scripts/ga4-error-comments.ts: 보고 파일 · 기존 댓글 JSON 을 읽어 댓글 본문을 출력 폴더에 파일로 씀 (설치 없이 node --experimental-strip-types)
- ga4-sync.yml
  - permissions 에 issues: write
  - "GA4 → SQL" 단계에 GA4_ERROR_REPORT_FILE
  - 새 단계 "이슈 706 댓글": `if: ${{ !cancelled() && steps.secrets.outputs.ok == 'true' }}` (always 가 아님: concurrency 로 취소된 실행이 "못 받음" 댓글을 쓰지 않게 · builder 제안) · continue-on-error
    - `gh api --paginate repos/{owner}/{repo}/issues/706/comments --jq '[.[].body]'` → 기존 본문 → 스크립트 → 파일마다 `gh issue comment 706 --body-file`
  - D1 저장 실패와 관계없이 댓글은 GA4 응답 기준

## 파일 계획
- builder
  - apps/api/src/features/ga4/sync/error-report.ts (새)
  - apps/api/scripts/ga4-error-comments.ts (새)
  - apps/api/scripts/ga4-sync.ts (보고 파일 쓰기)
  - .github/workflows/ga4-sync.yml (보호 · 사용자 작업서 요청)
- test
  - apps/api/src/features/ga4/sync/error-report.test.ts (새)
- lead
  - .agents/specs/0532-error-report-comment/**

## 계획 밖 변경 이유
- apps/api/src/features/ga4/sync/errors.ts: exceptionCells · summed 를 export 만 함 (builder) · 종류 행 · 그날 합치기에 같은 코드를 다시 쓰지 않으려고 · 동작 변화 없음

## 위험
- 보호 파일(.github/workflows/ga4-sync.yml): 사용자 작업서 요청 · PR 에 harness-approved 는 사용자가 닮
- 공개 이슈에 오류 문구가 새는 위험: 보고 파일 단계에서 description 을 빼고, 테스트로 본문에 문구가 없음을 확인
- 경로에 쿼리 · 조각으로 개인 값이 섞이는 위험: cleanPath
- 예약 실행은 main 의 워크플로 → 운영 반영 전까지는 develop 손 실행으로만 확인
- 버전: 운영 Worker 동작 변화 없음(스크립트 · 새 순수 모듈) → @hav/api 기록 없음 제안 · 머지 전 사용자 확인

## 검증 계획
- test: error-report.test.ts · 단위 · typecheck · lint (바꾼 파일)
- 게이트 PASS · develop 머지 뒤 workflow_dispatch 2회(두 번째는 건너뜀 확인)

## 허점
- GA4 는 하루 자료가 늦게 확정될 수 있어 04:50 KST 의 어제 값이 나중 값보다 작을 수 있음 · 한 번 쓴 날은 고치지 않음 (작업서 범위 · 지금은 받아들임)
