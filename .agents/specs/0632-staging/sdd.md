# SDD — 어떻게

> 요구사항: [prd.md](prd.md)

## 접근

### 1. 설정 파일
운영 `wrangler.jsonc` 는 건드리지 않고 옆에 `wrangler.staging.jsonc` 를 둔다.

| | API (`apps/api/wrangler.staging.jsonc`) | 웹 (`apps/web/wrangler.staging.jsonc`) |
| --- | --- | --- |
| name | `tripfx-api-staging` | `agents-auto-web-staging` |
| main | `src/index.ts` (운영과 같은 코드) | `worker/staging.ts` (운영 진입점을 감쌈) |
| D1 | `DB` → `hav-db-staging` | `DB` → `hav-db-staging` (같은 id) |
| 서비스 | 없음 | `API` → `tripfx-api-staging` |
| 주소 | `workers_dev: true` · `preview_urls: false` | `staging.flapfx.com`(custom_domain) · `workers_dev: false` · `preview_urls: false` |
| 예약 | `triggers.crons: []` | 없음 |
| 자산 | 없음 | `../../.tmp/staging-web` · `run_worker_first` 는 운영과 같은 목록 |

- compatibility_date · flags · version_metadata · observability 는 운영과 같은 값
- `BROWSER` 는 넣지 않음: 예약 실행이 없어 쓰이지 않음
- `crons` 는 빈 배열로 적음: 생략하면 이미 걸린 예약이 남고, 빈 배열은 모두 지움 (Cloudflare 문서)
- 웹의 workers.dev 를 끔: Cloudflare Access 는 `staging.flapfx.com` 에 걸리므로 다른 입구를 남기지 않음
- API 의 workers.dev 는 켬: 웹 빌드가 자료를 받는 주소 · 만든 값만 있음
- D1 id 는 사용자가 전달할 때까지 `STAGING_D1_ID_TODO` 로 두고, 이 값이면 스크립트가 멈춤

### 2. 검색 제외
- `apps/web/worker/staging.ts`: 운영 진입점(`./index`)을 부르고 모든 응답에 `X-Robots-Tag: noindex, nofollow` 를 붙임 · `/robots.txt` 는 직접 `User-agent: *` / `Disallow: /`
- Worker 를 거치지 않는 페이지 · 파일: 복사본의 `_headers` 끝에 같은 머리글 규칙(`/*`)을 덧붙임
- 두 곳에 두는 이유: `_headers` 는 Worker 코드가 만든 응답에 적용되지 않음 (Cloudflare 문서)
- 접근 막기는 Cloudflare Access (사용자)

### 3. 스테이징 명령 `npm run staging -- <일>`
`apps/api/scripts/staging.ts`(실행) + `staging-plan.ts`(순수 판정 · 명령 목록). 모든 wrangler 호출에 `--config wrangler.staging.jsonc` 를 스크립트가 붙인다 (빠지면 운영 설정을 읽음).

| 일 | 하는 것 |
| --- | --- |
| `check` | 설정 검사만 · 네트워크 없음 |
| `migrate` | 스테이징 D1 마이그레이션 |
| `seed` | 시험 자료 넣기 · 표에 자료가 있으면 멈춤 · `--reset` 이면 시험 자료 표 5개와 `api_cache` 를 비우고 다시 |
| `api` | API 배포 → `/v1/health` 확인 |
| `web` | 스테이징 API 상태 확인 → `TRIPFX_API_URL` 을 스테이징으로 두고 웹 빌드 → `apps/web/out` 을 `.tmp/staging-web` 로 복사 · `_headers` 덧붙임 → 배포 |
| `secrets` | 환경 변수 `STAGING_*` 를 스테이징 API Worker 에 |

- 모든 일은 먼저 `check` 를 지남. 멈추는 조건: 운영 DB id · 운영 Worker 이름 · 운영 도메인 · 어드민 도메인이 있음 · 예약이 있음 · D1 id 가 UUID 가 아님 · 웹과 API 의 D1 id 가 다름
- 운영 값은 운영 설정 파일에서 읽어 비교 (손으로 옮겨 적지 않음)
- 넣을 수 있는 비밀값은 정해진 셋만: `STAGING_ADMIN_TOKEN` → `ADMIN_TOKEN` · `STAGING_TELEGRAM_BOT_TOKEN` → `TELEGRAM_BOT_TOKEN` · `STAGING_TELEGRAM_CHAT_ID` → `TELEGRAM_CHAT_ID`
  - `SERPAPI_KEY` 는 넣지 않음 (유료 한도) · `PAGES_DEPLOY_HOOK` 은 넣지 않음 (스테이징 수집이 운영 사이트를 다시 빌드하게 됨)
  - 값은 표준 입력으로 넘기고 출력하지 않음 · 없으면 "없음" 한 줄
- `out` 을 복사해 쓰는 이유: 스테이징용 `_headers` 가 운영 배포가 읽는 폴더에 남지 않게

### 4. 손으로 시작하는 워크플로 `.github/workflows/deploy-staging.yml`
- `workflow_dispatch` 만 · 입력: 무엇(`all` · `api` · `web`) · 시험 자료 다시 넣기(기본 꺼짐)
- 위 명령을 차례로 부르기만 함 · 비밀값은 `CLOUDFLARE_*` 와 `STAGING_*` 만 env 로
- 기본 브랜치가 `main` 이라 이 파일이 main 에 들어가기 전에는 Actions 화면에 실행 버튼이 없음 → 그 전에는 같은 명령을 PC 에서 실행 · 문서에 적음
- 보호 파일(`.github/workflows/**`) → PR 에 사용자의 `harness-approved` 필요

### 5. 운영 하루 사용량 `npm run cf:usage`
`apps/api/scripts/cf-usage.ts`(요청 · 출력) + `cf-usage-report.ts`(순수: 조회문 · 합계 · 표)
- `https://api.cloudflare.com/client/v4/graphql` · 최근 7일 (UTC 하루 = 09:00 KST 시작)
- Worker 요청: `workersInvocationsAdaptive` `sum.requests` · `scriptName` 별
- D1: `d1AnalyticsAdaptiveGroups` `sum.rowsRead` · `sum.rowsWritten` · `date` · `databaseId`
- 한도가 계정 합계라 Worker · DB 전체를 받아 날마다 합계와 한도 대비 비율, 운영 · 스테이징 몫을 함께 보여 줌
- 환경 변수 `CF_ANALYTICS_TOKEN`(Account Analytics 읽기) · `CLOUDFLARE_ACCOUNT_ID` · 없으면 이름만 알리고 종료 1
- 응답에 `errors` 가 있거나 값이 없으면 0 으로 채우지 않고 "없음" · 오류로 표시. 받은 줄 수가 조회 상한에 닿으면 잘렸다고 알림
- `sum` 에 `rowsRead` · `rowsWritten` 을 쓰는 예제는 문서에서 못 찾음(필드 이름만 확인) → 토큰이 등록되면 실제 응답으로 확인

- 운영 몫의 최근 7일 최대값(오늘 제외) · 오늘 계정이 이미 쓴 양 · 부하 예산(한도 − 운영 최대값 × 2 − 오늘 쓴 양)을 함께 보여 줌 (#918 이 오늘 씀) · 값 하나라도 없으면 예산도 "없음"
- 두 명령 모두 저장소 맨 위 `.env.staging`(git 무시 · 사용자가 만듦)이 있으면 읽음

### 6. 문서 `docs/staging.md`
- 표: develop 미리보기(화면 확인 · 운영 API 와 운영 D1 을 읽음) / 스테이징(쓰기 · 감시 · LLM · 부하 시험 · 시험 자료)
- 처음 만들기 순서(사용자 할 일 포함) · 평소 배포 · 자료 다시 넣기 · 한도와 주의 · 지우는 방법
- 부하는 #918 에서 정한 양으로만 준다고 적음
- `docs/architecture.md` "자동 배포" 표에 한 줄과 링크

## D1 양
시험 자료 한 번 (색인마다 쓴 줄이 하나씩 더 붙음 · 기본 키 색인을 포함해 크게 잡은 추정)

| 표 | 줄 | 한 줄당 | 쓴 줄 |
| --- | --- | --- | --- |
| fx_rates | 약 7,525 | 3 (표 + 기본 키 + 색인) | 약 22,600 |
| airfare_calendar | 11,880 | 2 | 23,760 |
| price_levels · imf_price_levels | 960 | 2 | 1,920 |
| indicator_points | 104 | 2 | 208 |
| 합계 | 약 20,470 | | 약 48,500 |

- `--reset` 은 지우기도 쓰기로 세므로 약 7만~9만 7천 줄 → 운영 몫과 합치면 하루 한도에 닿을 수 있음
- 첫 넣기도 한도의 절반 → `cf:usage` 로 그날 쓴 양을 보고, 하루 한 번만. 스크립트가 시작 전에 예상 줄 수를 출력
- 시험 자료 날짜는 넣은 날 기준이라 시간이 지나면 최신 날짜가 뒤처짐 → 필요할 때만 다시 넣음

## 오늘(12-22) 순서 — 사용자 결정으로 #918 · #919 를 오늘 끝냄
1. 구현 · 단위 테스트 통과 → 푸시 · PR (gate · 리뷰는 아래와 나란히)
2. D1 id 를 받으면 작업 브랜치에서 바로 첫 배포: `migrate` → `api` → `cf:usage` → `seed` → `web`
   - develop 머지를 기다리지 않음: 스테이징은 운영과 이름이 달라 머지와 상관없음
   - `seed` 는 운영 마지막 회차(15:00 KST)가 끝난 것을 보고: 쓰기 한도 때문에 운영 수집이 막히지 않게
   - `--reset` 은 오늘 쓰지 않음
   - 이때의 `cf:usage` 는 시험 자료를 넣어도 되는지 보는 용도 · 부하 예산으로 쓰지 않음
   - 부하 예산은 #918 시작 직전에 다시 읽은 값만 씀 · 그 결과의 오늘 스테이징 D1 쓰기에 시험 자료(약 4만 9천 줄)가 보이는지 먼저 확인 · 안 보이면 집계가 늦은 것이라 기다렸다 다시 읽음
3. 실제 주소 확인 → #919 측정 → #918 부하 (둘 다 따로 맡음)
4. Access 는 두 측정 뒤에 켬: 켜면 k6 · Lighthouse 가 로그인 화면을 재게 됨 · 그 전까지는 noindex 만 · 자료는 만든 값

## 대안 · 트레이드오프
- `env.staging` 을 운영 `wrangler.jsonc` 에: 보호 파일을 바꾸게 되고, 바인딩은 환경마다 다시 적어야 해 빠뜨리기 쉬움 → 고르지 않음. 별도 파일의 단점은 공통 값이 두 벌 → 단위 테스트가 같은지 비교
- `run_worker_first: true` 로 머리글을 한 곳에서: 정적 파일까지 요청 한도에 들어가고 운영과 측정 조건이 달라짐 → 고르지 않음
- 운영 진입점에 스테이징 분기: 운영 코드가 바뀜 → 감싸는 파일로

## 파일 계획
- apps/api/wrangler.staging.jsonc
- apps/web/wrangler.staging.jsonc
- apps/web/worker/staging.ts
- apps/api/scripts/staging.ts
- apps/api/scripts/staging-plan.ts
- apps/api/scripts/cf-usage.ts
- apps/api/scripts/cf-usage-report.ts
- package.json (`staging` · `cf:usage` 명령)
- .github/workflows/deploy-staging.yml (보호 파일 · 승인 필요)
- docs/staging.md
- docs/architecture.md
- 테스트: apps/api/scripts/staging-plan.test.ts · apps/api/scripts/cf-usage-report.test.ts · apps/web/worker/staging.test.ts
- .agents/specs/0632-staging/**

## 계획 밖 변경 이유
-

## 위험
- `--config` 를 빠뜨리면 운영에 배포 · 운영 D1 에 씀 → 손으로 wrangler 를 부르지 않고 스크립트만 · 시작 전 검사
- 시험 자료 쓰기가 운영 수집의 쓰기 한도를 잠식 → 위 "D1 양"
- 스테이징 Worker 요청도 계정 합계 → 부하는 #918 전까지 주지 않음
- 저장소의 `CLOUDFLARE_API_TOKEN` 에 사용자 지정 도메인을 붙일 권한이 있는지 모름 → 첫 배포에서 확인 · 실패하면 사용자에게
- Access 를 켜면 바깥에서 실제 주소 확인이 막힘 → 켜기 전에 확인하거나 사용자가 브라우저로 확인

## 검증 계획
- 작업 종류: 숫자 · 동작 (새 배포 경로 · 요구마다 기능 테스트)
- 테스트 위치: 단위만 · 스토리와 e2e 없음 (화면 변경 없음)
  - `staging-plan.test.ts`: 실제 설정 파일이 검사를 통과(D1 id 자리 표시만 예외) · 운영 값을 하나씩 넣으면 멈춤 · 공통 값이 운영과 같음 · 예약 0개 · 비밀값 목록이 셋뿐 · 모든 wrangler 명령에 스테이징 설정이 붙음
  - 운영 설정 값: 이름 · D1 id · 도메인 · 예약 4개 · 서비스 연결이 지금 값 그대로
  - `staging.test.ts`: 자산 응답 · `/bff/*` · 넘기기 응답에 noindex · robots.txt 전부 막음 · 상태 코드와 본문 유지 · `run_worker_first` 가 `routes.ts` 와 같음
  - `cf-usage-report.test.ts`: 날짜별 합계 · 한도 비율 · 오류와 빈 응답은 0 이 아니라 "없음" · 토큰이 출력에 없음
- 로컬 확인 (test · 한 번): 로컬 D1 에 시험 자료 → 로컬 API → 그 주소로 웹 빌드 → 홈 · 통화 · 물가 · 계산기 · 항공료 · 예산이 외부 키 없이 뜨는지 · 빌드 한 번의 D1 읽은 줄(`COUNT_ROWS`)
- 실제 주소 확인 (D1 id 와 첫 배포 뒤): prd 완료 기준의 실제 주소 항목
- 머지 전 `git diff origin/develop -- '**/wrangler.jsonc' .github/workflows/deploy-api.yml` 이 비었는지
- 버전 기록(changeset): 방문자에게 보이는 변화가 없어 쓰지 않음

읽기 · 찾기 · CI 로그는 자리 서브에이전트

## 계획과 달라진 점
-
