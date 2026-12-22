# 구조 · 경계

> 사람과 에이전트가 같이 읽는 구조 설명. **코드로 확인할 수 있는 경계는 린트로 옮기고 여기엔 이유만 남긴다.**
> 2026-10-28 합의 (작업 0012 · 이슈 #12).

## 결정 요약
| 항목 | 결정 | 상태 |
| --- | --- | --- |
| 저장소 | 모노레포 · Turborepo (`apps/*` · `packages/*`) | 확인됨 |
| 프론트 | `apps/web`(운영) · `apps/admin`(어드민) Next.js 16 · 정적 내보내기 → Cloudflare Workers 정적 자산 · 앱마다 Worker 하나 · VSA | 확인됨 (어드민 분리 2026-11-23 · 작업 0312) |
| 백엔드 | `apps/api` Hono → Cloudflare Workers · D1 · Cron Triggers · VSA | 확인됨 |
| 디자인 시스템 | `packages/ui` — 두 앱이 함께 쓰는 범용 부품 · 토큰 · 훅만 · 한 앱만 쓰는 도메인 UI 는 그 앱의 `src/shared/<도메인>` | 확인됨 (작업 0312) |
| 백엔드가 필요한 이유 | 환율 알림 · 즐겨찾기 저장 (사용자 설정 · 매일 확인 · 알림) | 확인됨 |
| 데이터 원본 | **D1** (SQLite) + **Drizzle ORM** — 나중에 Postgres 로 옮길 수 있게 (Drizzle 은 둘 다 지원) | 확인됨 (2026-10-28) |
| 수집 | `apps/api` Worker **Cron** 이 매일 수집 → 형식 검사 → D1 (스크립트 · AI 아님) | 확인됨 |
| 화면이 데이터를 읽는 법 | 빌드할 때 API 에서 받아 정적 페이지로 | 가정 |
| 공개 일지 | git 커밋 · PR · 작업 폴더 (데이터 저장 위치와 무관 · 수집 기록은 운영용) | 확인됨 |
| 로그인 · 알림 수단 | 이메일 매직 링크 · 이메일 알림 | 가정 |
| 패키지 매니저 · 이름 | npm workspaces · `@hav/<이름>` | 가정 |
| 주소 | 사이트 `flapfx.com` (Flapfx · Workers `agents-auto-web`) · 어드민 `admin.flapfx.com`(작업실 · GEO 측정 · 만드는 방식 · 알리기 · `apps/admin` · Worker `flapfx-admin` · 검색에 막음 · 작업 0302 · 0312) · API `tripfx-api.developfff.workers.dev` | 확인됨 (2026-11-17 · 작업 0190 · 옛 `tripfx.pages.dev` 는 삭제) |

## 전체 그림
```text
                 ┌──────────── Cloudflare ─────────────┐
방문자 ──▶ Pages: apps/web (정적 HTML)                   │
             │  읽기 전용 화면: 환율 · 신호 · 계산기 · 일지   │
             └──▶ Workers: apps/api (Hono)               │
                    ├─ 로그인 · 알림 설정 · 즐겨찾기 API     │
                    ├─ D1: 사용자 · 알림 조건 · 즐겨찾기     │
                    └─ Cron: 매일 환율 확인 → 알림 발송      │
                 └──────────────────────────────────────┘
```
- 화면은 백엔드 없이도 뜬다 — 백엔드는 로그인이 필요한 기능(알림 · 즐겨찾기)에만 (가정)
- 브라우저는 외부 환율 API를 직접 부르지 않는다 (API 키 노출 · CORS)

## BFF — 같은 주소의 `/bff/*` (2026-10-28 · 작업 0048 · 사용자 결정: Pages 유지 · BFF 만)
- SSR 은 하지 않음 — 하려면 Workers 로 옮겨 주소가 바뀜 → 주소(tripfx.pages.dev)와 정적 화면 유지 · 빌드 때 데이터 + 하루 한 번 재빌드 그대로
- `functions/bff/[[path]].ts` (Pages Functions) → `apps/web/src/bff/proxy.ts` → **서비스 바인딩** `API` → API Worker (인터넷을 거치지 않음)
  - 브라우저는 같은 주소만 부름 → CORS 없음 · API 주소가 화면 코드에 없음 · 캐시를 한곳에서 (작업 기록 3초 · 나머지 5분 · 실패는 캐시 안 함)
  - 읽기 경로만 허용 (`activity` · `fx/latest` · `fx/:통화/history` · `signal` · `prices/levels` · `tasks` · `status` · `geo`) · 쓰기 · 관리 경로는 404/405
- `functions/_middleware.ts` → `apps/web/src/bff/track-visit.ts`: GEO 방문 집계 · 경로는 `public/_routes.json` 으로 HTML 만 · Pages 의 D1 바인딩으로 `geo_hits` 에 바로 씀 (공개 쓰기 경로 없음 · 작업 0129)
- Pages 루트 디렉터리가 저장소 맨 위라 `functions/` · `wrangler.jsonc`(Pages 바인딩 원본)도 맨 위
- 만드는 중 페이지의 지난 작업 · 작업 이름: **GitHub Actions(`sync-tasks.yml`)** 가 자동 토큰으로 이슈 · 머지된 PR 을 받아 D1 `github_items` 에 저장 → `GET /tasks` → `/bff/tasks` (2026-10-28 · 작업 0052)
  - 처음엔 Pages 빌드에서 GitHub API 를 직접 불렀으나 빌드 서버 IP 공유로 403 → 사람이 만드는 토큰 없이 바꿈 (새 비밀값 없음 · D1 쓰기는 배포용 토큰)
  - 언제: API 배포가 끝난 뒤(머지마다) · 이슈 열림 · 제목 바뀜 · 손으로 · **저장소 주인이 연 이슈만** 이름으로 씀 (공개 저장소라 누구나 이슈를 열 수 있음)
- 순서: ① 기록 API (0046) → ② BFF (0048) → 홈 성능 → ③ 만드는 중 페이지 → ④ 🧳 3D 캐릭터

## 사이트 Worker — Workers 로 옮김 (2026-11-17 · 작업 0189 · 사용자 결정: Workers 로 새로 만듦)
- 사이트 이름이 Flapfx · 주소가 `flapfx.com` 으로 바뀜 (#208). `tripfx.pages.dev` 는 끊고, 새 Cloudflare **Workers** 프로젝트 `flapfx` 에서 배포한다 (어드민 페이지도 여기에).
- 화면은 그대로 정적 내보내기(`apps/web/out`)를 Workers 정적 자산으로. Pages Functions 자리는 `apps/web/worker/index.ts` 가 대신함
  - `/bff/*` → `src/bff/proxy.ts` (서비스 바인딩 `API`) · 페이지 → 자산 + `src/bff/track-visit.ts` (D1 `DB`)
  - Worker 를 먼저 지나는 경로는 `worker/routes.ts` → `wrangler.jsonc` `assets.run_worker_first` (이미지 · 스크립트는 Worker 를 지나지 않음)
- 설정 `apps/web/wrangler.jsonc` · Workers Builds: 루트 = 저장소 맨 위 · 빌드 `npx turbo run build --filter=@hav/web` · 배포 `npx wrangler deploy --config apps/web/wrangler.jsonc`
- 운영 빌드 지킴(`mustHave`)은 Pages(`CF_PAGES`) · Workers Builds(`WORKERS_CI`) 둘 다 main 일 때 동작
- 옛 Pages 설정(맨 위 `wrangler.jsonc` · `functions/` · `public/_routes.json`)은 Pages 프로젝트 삭제(2026-11-17)와 함께 지움 (작업 0190) · Worker 이름 `agents-auto-web` · 도메인 `flapfx.com` · `www.flapfx.com` 은 `apps/web/wrangler.jsonc` `routes` 가 원본
- 평일 다시 만들기 · 수집 뒤 다시 빌드는 Workers Builds 배포 후크(`daily-rebuild` · main) — 비밀값 이름은 그대로 `PAGES_DEPLOY_HOOK`

## 자동 배포 (2026-10-28 · 작업 0042 · 사용자 결정: CI 에서 자동 배포)
| 무엇 | 언제 | 어떻게 |
| --- | --- | --- |
| 사이트 (Pages) | main 머지마다 · PR 마다 미리보기 | Cloudflare Pages ↔ GitHub 연결 |
| API (Worker) | main 에 머지되면 (main 은 따로 검사하지 않음 · 작업 0601) | `.github/workflows/deploy-api.yml` — D1 마이그레이션 → `wrangler deploy` → `/health` 확인 |
| 사이트 다시 빌드 | 평일 03:30 UTC (수집 30분 뒤) | `.github/workflows/rebuild-site.yml` — Pages 배포 훅 |
| 스테이징 (웹 · API · D1) | 손으로 시작할 때만 | `.github/workflows/deploy-staging.yml` 또는 `npm run staging` — [staging.md](staging.md) |
| 비밀값 | 사람이 GitHub Secrets 에 | `CLOUDFLARE_API_TOKEN` · `CLOUDFLARE_ACCOUNT_ID` · `PAGES_DEPLOY_HOOK` — 없으면 건너뜀 |

## 어드민 분리 (2026-11-23 · 작업 0312 · 사용자 결정: 어드민을 apps/admin 으로 분리)
- 기준은 사용자 저장소 `kyungchan3007/frontend-architecture` 의 정리: 앱은 배포 단위 · 앱끼리 참조하지 않음 · 두 앱이 함께 쓰는 코드는 `packages/` · 한 앱만 쓰는 공통은 그 앱의 `src/shared` (자세한 근거는 `.agents/specs/0312-admin-split/sdd.md` "기준")
- `apps/admin`: 별도 Next 정적 앱 · Worker `flapfx-admin`(`apps/admin/wrangler.jsonc` · 도메인 `admin.flapfx.com` · 운영 브랜치 `admin` · 다른 브랜치 빌드 꺼 둠 · 작업 0368) · 모든 응답에 검색 막음 · `/` → `/log` · 운영 주소는 `flapfx.com` 으로 301 (`apps/admin/worker/host.ts`)
- `apps/web` Worker 는 옛 어드민 경로(`/log` · `/geo` · `/how` · `/marketing`)를 `admin.flapfx.com` 으로 301 만 (`apps/web/worker/host.ts`) · 어드민 경로 목록은 `@hav/shared/site` 의 `ADMIN_PATHS` 한 곳
- BFF 프록시는 `@hav/edge/bff` 하나 · 경로표는 앱마다(`apps/*/worker/bff-routes.ts`) — 운영은 환율 · 신호 · 물가 · 시계열, 어드민은 작업 · 상태 · GEO · 작업 기록
- 배포: Workers Builds 를 앱마다 연결(사람이 설정) · 평일 다시 빌드는 `PAGES_DEPLOY_HOOK`(운영) · `ADMIN_DEPLOY_HOOK`(어드민 · 없으면 건너뜀)

## 어드민 입구 (2026-11-23 · 작업 0326 · 사용자 요청: 지원 링크로만 들어오는 어드민)
- 어드민 Worker(`apps/admin/worker/index.ts`)가 `robots.txt` 말고 모든 요청 앞에서 판정한다 (`apps/admin/worker/gate/`: 토큰 `token.ts` · 쿠키 `session.ts` · 판정 `gate.ts` · 막는 화면 `pages.ts`). 정적 파일도 막혀 있으므로 막는 화면 · 사용할 수 없는 링크 화면은 Worker 가 HTML 로 직접 돌려준다.
- 들어오는 길: 지원 링크 `?t=토큰` → 303 으로 `?t` 를 지우고 쿠키 `__Host-admin`(HttpOnly · Secure · SameSite=Lax · 리뷰어 7일 · owner 30일) · 접힌 예비 `POST /login` · `/logout` 은 쿠키를 지움 · `GET /session` 은 {name}. 틀림 · 지움 · 기한 지남 · 쿠키 무효는 같은 화면(구분하지 않음).
- 토큰 목록(`ADMIN_TOKENS` 비밀값)은 원문이 아니라 SHA-256 해시와 기한뿐이다. 쿠키 서명 열쇠는 `ADMIN_SESSION_SECRET`. 쿠키 값은 `이름.만료.서명`(HMAC-SHA256 · 이름 · 만료 · 그 토큰의 해시에 묶임)이라 목록에서 지우거나 owner 를 다시 만들면 쿠키도 바로 무효. 비밀값이 하나라도 없으면 아무도 못 들어온다(닫힌 쪽).
- API 의 어드민 전용 경로(GET `/activity` · `/geo` · `/ga4` · `/ig` · `/status` · `/admin-visits` — `/tasks` 는 공개 저장소 PR 제목 자료라 제외)는 `x-admin-key` 가 `ADMIN_API_KEY` 와 같을 때만 답한다 (`apps/api/src/features/admin/key.ts`) — 어드민 Worker 의 BFF(`@hav/edge/bff` 의 `apiKey` 옵션)만 이 머리글을 붙인다. 키가 없으면 닫힘. 운영 사이트 경로 · 에이전트 훅의 `POST /activity`(`ACTIVITY_TOKEN`) · 관리 쓰기(`ADMIN_TOKEN` 단수)는 그대로이고 서로 다른 값이다.
- 접속 기록(작업 0403): 어드민은 접속 기록을 남기지 않는다 — Worker 는 `POST /admin-visits` 를 보내지 않는다("열람 기록이 남지 않도록" 이 사실이 되게). API 경로 `POST /admin-visits` · `GET /admin-visits` · D1 `admin_visits(name, first_at, last_at)` 는 그대로이고, 어드민 "만드는 방식" 아래 표는 owner 에게만 보이며 지난 기록만 보여 준다(새 기록은 쌓이지 않음).
- 회사 세션(owner 가 아닌 토큰 · 채용 담당자 공용 `recruiter`) 범위(작업 0403): 서버 — `apps/admin/worker/gate/owner-only.ts` 한 표에 막을 경로를 둔다(화면 `/log` · `/marketing` · `/traffic` · `/instagram` 와 변형은 302 `/geo`, 그 화면 전용 BFF `/bff/activity` · `tasks` · `ga4` · `ig` 는 403, `/` 와 `?t=` 이동 주소가 막힌 경로면 `/geo`). 화면 — 메뉴는 정적 HTML 에 여섯 개를 그리고 owner 전용 항목은 `html:not([data-viewer=owner])` 일 때 CSS 로 숨긴다(Worker 가 owner 응답의 HTML 에만 `data-viewer=owner` 를 붙임 · `worker/viewer.ts` · `Vary: Cookie`). 찾기 · 숫자 단축키 · 로고도 같은 표시를 읽는다(`useViewerOwner`). 숨김은 화면 정리일 뿐 막기는 서버가 한다.
- 관리: `npm run admin:token -- add|remove|list|init` (`scripts/admin-token.mjs` · 순수 부분 `scripts/admin-token-lib.ts`). 목록은 로컬 `.tmp/admin-tokens.json`(해시만 · git 무시)에 두고 `wrangler secret put` 으로 올린다 · 새 링크는 한 번만 출력 · `init` 은 이미 있는 비밀값을 덮어쓰지 않는다. · `add` 는 `--exp` 가 없으면 발급일 + 7일을 기한으로 넣는다(owner 는 기한 없음 · 작업 0330). 채용 담당자 공용 링크는 `add recruiter --exp YYYY-MM-DD` 로 기한을 길게(예: 1년 뒤) 줄 수 있다 · 브라우저 쿠키는 그대로 7일(작업 0403).

## 오류와 사용자 화면 (2026-11-30 · 작업 0407 · 사용자 요청: 오류를 정의하고 오류가 나올 때 사용자에게 주는 화면을 만든다 · API 계약은 바꾸지 않음)

| 번호 | 종류 | 언제 | HTTP | 사용자에게 보이는 것 |
| --- | --- | --- | --- | --- |
| 1 | 없는 주소 | 잘못된 · 옛 주소 | 404 | 전체 페이지: 안내판 "4 0 4" + 메뉴 링크 |
| 2 | 점검 중 | 사람이 점검 화면을 켬 | 503 | 점검 화면(작업 0387 · 기준 모양) |
| 3 | 화면 오류 | 브라우저에서 화면 코드가 멈춤 | 없음 | 전체 페이지: 안내판 "오류" + 다시 불러오기 |
| 4 | 자료를 받지 못함 | 빌드 때 출처 · API 실패(5xx · 시간 초과 · 연결 실패 · 응답 모양 다름) | 5xx 등 | 그 자리에 DataEmpty 카드 하나 · 기술 이유 숨김 |
| 5 | 입력 오류 | 계산기 등 잘못된 값 | 400 | 입력칸 아래 한 줄 |
| 6 | 어드민 없는 주소 | admin.flapfx.com 없는 주소 | 404 | 1번과 같은 모양 · 링크는 어드민 처음으로 |

- 401 · 관리 경로 404 는 어드민 Worker · 에이전트 훅만 받음 → 화면 없음.
- "준비 중"(출처가 아직 발표 안 함 · 노란 점)과 "받지 못함"(받으려다 실패 · 빨간 점)을 나눔 — DataEmpty 의 `kind`(`pending` · `missing`) · 없으면 점 없는 지금 모양.
- 기술 이유("연결 실패" · "HTTP 500" · "응답 모양이 다름: …")는 화면에 쓰지 않고 빌드 로그(`logFetchFailure`)에만. 화면 오류(3번)의 이유는 브라우저 console 에만.
- 안내판은 공통 부품 `@hav/ui/feedback/error-board` (`ErrorBoard`) (1 · 3 · 6번) · 글 · 링크는 `apps/web/src/shared/errors/` · 화면은 `apps/web/src/app/{not-found,error,global-error}.tsx` · `apps/admin/src/app/not-found.tsx`.

## API 버전 · 문서 (2026-12-04 · 작업 0474 · #611)

- 주소는 `/v1/*` · 버전 없는 옛 주소도 같은 처리로 답함 (부르는 쪽을 옮기고 배포가 끝난 뒤 따로 끔)
- 문서는 `/v1/openapi.json` — 슬라이스의 `createRoute` 정의에서 자동 생성 · 입력 검사와 같은 zod 스키마 · 응답 스키마는 `packages/shared/src/contracts`
- 버전(`@hav/api`)은 Changesets 로 · 응답 머리글 `x-api-version`

| 변경 | 버전 | 왜 |
| --- | --- | --- |
| 응답에 필드 추가 | minor | 기존 앱은 새 필드 무시, 안 깨짐 |
| 선택 파라미터 추가 | minor | 안 쓰면 그만 |
| 필드 이름 변경 / 삭제 | major | 그 필드 쓰던 앱 깨짐 |
| 필수 파라미터 추가 | major | 안 보내던 앱이 에러 남 |
- patch: 요청 · 응답 모양 그대로 · 안에서만 고침
- major 는 /v2 를 새로 열고 /v1 을 한동안 함께 둠

## 저장소 구조
```text
apps/
├── web/                         @hav/web — 운영 flapfx.com (Next.js 정적 + worker/)
│   └── src/
│       ├── app/                 라우트 조립만 (기능 로직 · 파일 읽기 없음 — 빌드 때 읽기는 *.server.ts)
│       ├── features/<기능>/<하위 도메인>/   화면(.tsx) · 훅(use-*.ts) · 로직(*.ts) · 테스트를 한 폴더에 (종류별 components · hooks · lib 폴더 금지)
│       ├── shared/<묶음>/       운영 앱 공통 — nav · seo · outage · signal · trip · rate · airfare · prices
│       └── checks/              사이트 전체 소스 검사 테스트
├── admin/                       @hav/admin — 어드민 admin.flapfx.com (Next.js 정적 + worker/)
│   └── src/ app/ · features/<기능>/<하위 도메인>/ · shared/<묶음>/(nav · ui · time · text · repo · clipboard · fold · live · search)
└── api/                         @hav/api — Hono (Workers) · 자세한 규칙은 아래 "백엔드 구조"
    ├── scripts/                 GitHub Actions 가 node 로 바로 돌리는 수집 스크립트 (워크플로가 경로로 부름)
    └── src/
        ├── index.ts             app.route() 로 슬라이스 묶기 · 어드민 열쇠 · 처리하지 못한 예외
        ├── scheduled/           예약 실행: cron 표 · 로그 포장(runJob) · 회차별 작업
        ├── db/                  schema(보호) · cache · runs(실행 기록) · chunk · snapshot-keys
        ├── shared/              env · log · http/(validate · auth) · collect/(SourceError · withRun · scrubKey) · plain/(의존 없는 도구)
        └── features/<기능>/     VSA 슬라이스: routes · store · 계산 · sources/(외부 API) · sync/(스크립트용) · 테스트
packages/
├── ui/                          @hav/ui — 범용 디자인 시스템: components/{layout,text,form,data,feedback,motion} · hooks/<묶음>(browser · view · motion · flap · chart · nav) · lib/<묶음>(chart · motion · text · color) · tokens.css · three/(보관)
├── shared/                      @hav/shared — contracts/ 스키마 · domain/ 업무 규칙 · utils/ 공통 도구 · site/ 주소 · client/ API 받기 (공개 이름은 exports 로 유지)
├── edge/                        @hav/edge — Worker 공용: bff(프록시 · 경로표는 앱이 넘김)
└── config/                      @hav/config — tsconfig · eslint 공용 설정
storybook/                       부품 스토리북 (워크스페이스 밖 · 아래 "스토리북" 절)
turbo.json                       작업 그래프 (build · lint · typecheck · test)
```

## 규칙
### Turborepo ([근거](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository))
| 규칙 | 이유 |
| --- | --- |
| 앱 · 서비스는 `apps/`, 나머지는 `packages/` · 중첩 glob(`apps/**`) 금지 | 공식 권장 구조 |
| 패키지마다 `package.json` · 고유 이름(`@hav/…`) · `exports` 로 진입점 지정 · barrel 파일은 아래 "코딩 규칙" 기준 | 패키지 경계를 명확히 |
| 패키지끼리 `../` 상대 경로 import 금지 → 패키지 이름으로 import | 의존성이 lock 파일 · 작업 그래프에 드러나게 |
| 루트 `tsconfig.json` 두지 않음 → 각 패키지가 `@hav/config` 를 상속 | 공식 권장 |
| 루트 `package.json` 은 `private` · 스크립트는 `turbo run …` | 게이트(`checks.sh`)가 루트 스크립트를 그대로 부름 |

### VSA — 프론트 · 백엔드 공통 ([근거](https://www.jimmybogard.com/vertical-slice-architecture/))
| 규칙 | 이유 |
| --- | --- |
| 기능(요청) 하나 = `features/<기능>/` 폴더 하나 — 화면 · 로직 · 데이터 접근 · 테스트를 같이 둠 | 변경이 슬라이스 하나에 머묾 → 이슈 하나 = 폴더 하나 = 에이전트 파일 계획 |
| 슬라이스끼리 직접 import 금지 — 함께 쓰는 것은 `packages/shared` · `packages/ui` 로 | "슬라이스 사이 결합은 줄이고, 슬라이스 안 결합은 키운다" |
| 공용 계층(repository · service)을 미리 만들지 않음 — 슬라이스마다 단순하게 시작, 복잡해지면 그 슬라이스만 나눔 | 원문: 슬라이스마다 방식이 달라도 됨 |

### Hono ([근거](https://hono.dev/docs/guides/best-practices))
| 규칙 | 이유 |
| --- | --- |
| Rails식 컨트롤러 파일을 따로 만들지 않음 — 경로 옆에 핸들러를 바로 씀 (필요하면 `hono/factory` 의 `createHandlers`) | 분리하면 경로 파라미터 타입 추론이 깨짐 |
| 슬라이스마다 `documented(...)` 로 만든 Hono 앱(`OpenAPIHono`) → `index.ts` 에서 `/v1` 한 벌로 묶음 | 공식 권장 큰 앱 구조 |
| 요청 · 응답 모양은 `@hav/shared` zod 스키마 한 곳 · API 는 `validate()` 로 요청 검사 · 실패는 `ApiError` 한 모양 400 | 사용자 결정: API 검사는 zod (작업 0033) |
| `apps/web` 은 빌드 때 fetch 로 부르고 **같은 zod 스키마로 응답을 검사** — 실패해도 빌드는 성공 · 화면은 "자료 없음" (Hono RPC `hc` 는 쓰지 않음: 타입만 주고 런타임 검사는 안 해서) | 작업 0035 · 실제 응답에서 원본 오류(짐바브웨 물가 0.0003)를 스키마가 잡음 |
| HTTP 와 예약 실행을 한 Worker 에: `export default { fetch: app.fetch, scheduled }` | [Cloudflare Hono 가이드](https://developers.cloudflare.com/workers/framework-guides/web-apps/more-web-frameworks/hono/index.md) · [Cron 예제](https://developers.cloudflare.com/workers/examples/cron-trigger/) |

### 백엔드 구조 (2026-11-29 · 작업 0404 · 사용자 결정)
- **파일 역할** — 도메인(`features/<기능>/`) 안에서
  - `routes.ts`: 입력 검사(`validate()`) · 응답 조립만 · 쿼리 없음 · 인증은 미들웨어(`shared/http/auth.ts`)
  - `store.ts`: D1 읽기 · 쓰기만 · 계산(Math · reduce · sort)은 순수 함수 파일로 (예: `prices/levels.ts` · `airfare/calendar.ts`)
  - `sources/`: 외부 API 요청 · 응답 해석 · 실패는 `SourceError` 하나 (`shared/collect/source-error.ts`)
  - `collect.ts`: 수집 묶기 — 키 확인 · 실행 기록(`withRun`) · 던지지 않음 (fx · prices 는 기록 실패를 던지는 예전 동작이라 직접)
  - `sync/`: GitHub Actions 스크립트용 — 패키지 이름 가져오기 금지 · 상대 경로는 `.ts` 까지 (node 타입 지우기 실행 · 작업 0325)
- **공통 자리**
  - 두 도메인 이상이 쓰고 Worker 만 쓰면 `src/shared/*` · 스크립트도 쓰면 `src/shared/plain/*` (의존 없음) · 두 앱(web · admin)과도 함께 쓰면 `@hav/shared`
  - 예외 한 곳: `ga4/sync/clicks.ts` 와 `scripts/ga4-sync.ts` 는 `packages/shared` 의 이벤트 표를 상대 경로로 가져옴 (node 가 node_modules 안 .ts 를 못 읽음)
- **쿼리 방식** — 기본은 drizzle · 직접 SQL 은 읽는 줄 수가 중요한 존재 확인(`limit 1`) · drizzle 로 쓰기 어려운 조건(튜플 `in` · 여러 줄 upsert)에만 · 어느 쪽이든 `store.ts` 안에서만
- **예약 실행** — `scheduled/handler.ts` 가 회차마다 작업을 고르고 `runJob` 으로 감쌈 (작업이 던져도 오류 로그만 · 다음 작업은 그대로) · cron 문자열은 `scheduled/cron.ts` = `wrangler.jsonc`

## 스토리북 — 부품 검증 (작업 0455 · [설계 #550](https://github.com/kyungchan3007/harness-auto-web/issues/550))
```text
storybook/                    npm 워크스페이스 밖 · 설치 한 벌(package.json · package-lock.json) · 루트 lockfile 은 바뀌지 않음
├── ui/     .storybook + stories   packages/ui/src/components · 테마 tokens.css
├── web/    .storybook + stories   apps/web/src/shared · 전역 스타일 · next/* 는 가짜(web/mocks)
└── admin/  .storybook + stories   apps/admin/src/shared/ui · .adm 틀 · admin.css
```
- 부품은 경로 별칭으로 가져옴 · React 등은 storybook/ 설치본 한 벌(`resolve.dedupe`) · 데이터는 스토리 안 가짜 값(API 호출 없음)
- 명령: `npm run storybook:ui | storybook:web | storybook:admin` · 검사 `npm run storybook:test` (처음 한 번 `cd storybook && npm ci`)
- 접근성 위반은 실패 · 규칙을 끄지 않고 부품을 고침 (예외 한 곳: 바닥 환율 띠 `color-contrast` · #551 시안 대기)

### 부품 검증: develop 대상 PR · 바뀐 파일과 이어진 스토리만 · 머지 막음
| 바뀐 곳 | 도는 스토리북 층 |
| --- | --- |
| `packages/ui/` · `packages/shared/` | 셋 다 |
| `apps/web/src/{shared,features,app}/` | web |
| `apps/web/src/app/pretendard.css` · `apps/web/public/fonts/` | ui · web |
| `apps/admin/src/shared/ui/` · `apps/admin/src/app/globals.css` | admin |
| `storybook/<층>/` | 그 층 |
| `storybook/` 공통 설정 | 셋 다 |

- 고른 층 안에서는 바뀐 파일과 import 로 이어진 스토리만 (`vitest related`)
- 층 전체: css(전역 스타일 · 토큰) · 글꼴 · 스토리북 설정(`.storybook`) · 공용 mock · 스토리 공용(`stories/_*`) · 공용 패키지의 `package.json` · 지운 파일
- develop 머지 뒤에는 ui · web 전체 (`develop-e2e.yml`) · admin 층은 대상 아님
- 표의 원본은 `.agents/scripts/storybook-select.mjs` · 크롬 하나

| 층 | 기본 폭(px) |
| --- | --- |
| ui | 375 |
| web | 390 |
| admin | 375 |

- 층마다 한 번만 실행 · 폭을 정하지 않은 스토리는 기본 폭 하나
- 다른 폭이 필요한 확인은 스토리가 `globals` 로 폭을 정함 (경계 폭마다 스토리 하나)
- `storybook/` 만 바뀐 변경은 운영 e2e 불필요(`quiet-paths.mjs`) · 푸시 전 검사에서도 뺌

### 브랜치 · 승격
- 스토리북 전용 브랜치 없음 · 부품과 스토리는 같은 작업 브랜치 → develop (admin 은 develop 에서 fast-forward)
- main 반영은 develop 통째에서 develop 전용 경로(`storybook/` · `docs/` · 작업 기록 등)를 뺀 커밋 하나를 더한 것 (작업 0499 · team.md "main 반영" · `DEV_ONLY_PATHS`)
- 앱 부품이 두 곳 이상에서 쓰이면 `packages/ui` 로 옮기고 스토리도 `storybook/ui` 로

## 검사 · 반영 흐름 (2026-12-07 · 작업 0499 · #671 · 사용자 결정: 검사한 코드를 그대로 운영에)
- 브랜치: task/NNNN → develop → release/(develop 통째) → main · 어드민은 develop → admin
- 단계마다 검사 · 단계를 빼서 검사가 사라지는 변경 금지 (검사표 원문: `.agents/specs/0499-release-flow/sdd.md`)
  - 로컬: 단위 · 타입 검사 · lint(훅) · 새로 쓰거나 고친 spec 만
  - develop PR: 고른 spec(연결표 `.agents/e2e-map.json` ∪ import 그래프) · 넓은 화면 + 휴대폰 · 막음 · 공통 파일 · 고르기 실패면 전체
  - develop 머지 뒤: 전체 e2e · 스토리북 · 단위 · 타입 검사 · lint 전체(`develop-e2e.yml`) · 실패하면 텔레그램
  - release → main PR: 운영 사이트 전체 e2e · 막음
  - main: 배포 · 버전 태그 · GitHub 릴리스
- 영향 범위: Turborepo `--affected` 로 타입 검사 · lint · 단위 · 빌드를 영향 패키지만 (Nx · Bazel 은 쓰지 않음)
- 흔들린 테스트는 통과로 치지 않음 · `.agents/flaky.json` 격리 목록(사유 · 기한)만 예외
- 미완성 기능은 코드에서 빼지 않고 기능 플래그(`apps/web/src/shared/flags.ts`)로 끔 · develop 은 늘 내보낼 수 있는 상태
- develop 보호 규칙 "Require branches to be up to date before merging" · 다른 PR 이 먼저 머지되면 최신 develop 으로 다시 검사 (저장소 설정 · 사용자)

## 코딩 규칙
작업 0452 · 사람 · 에이전트가 기억으로 지키던 구조 규칙을 기계가 막음. 이 절이 원문.

| 규칙 | 막는 곳 |
| --- | --- |
| `*.tsx` 에서 React 기본 훅(`useState` · `useEffect` · `useLayoutEffect` · `useReducer` · `useMemo` · `useCallback` · `useRef` · `useSyncExternalStore` · `useTransition` · `useDeferredValue`) · `fetch` 를 직접 부르지 않음 → 커스텀 훅 `use-*.ts` | ESLint (`packages/config/eslint-rules.mjs`) |
| 한 줄 300자 넘지 않음(ts · tsx · css) · 삼항 안 삼항 없음 · `className` 안에 삼항 · `&&` 없음 | 커밋 전 · 게이트 (`code-style-rules.mjs`) |
| `hooks/` 바로 아래에 `use-*.ts(x)` 를 두지 않음 → `hooks/<도메인>/` | 커밋 전 · 게이트 (`.agents/scripts/structure-rules.mjs`) |
| barrel(다시 내보내는 `index.ts(x)`): 앱(`apps/*`) 안에는 두지 않음(앱 진입점 `worker/index.ts` · `apps/api/src/index.ts` 예외) · 직접 경로 | 커밋 전 · 게이트 (`structure-rules.mjs`) |
| 공용 패키지는 루트 index 하나로 모으지 않고 `exports` 로 종류별 경로 · 루트 index 의 `export *` 금지 | 같은 곳 |
| 묶음 index 가 꼭 필요하면: 이름을 적어 다시 내보내기만(`export *` · 직접 코드 없음) · 그 패키지에 `sideEffects` · index 가 index 를 다시 내보내지 않음 | 같은 곳 |
| 묶음에서 3D · 차트 · 부수 효과 모듈은 빼기 | 같은 곳 (경고만) |
| 색은 `tokens.css` 의 토큰만 · hex · rgb(a) · hsl(a) 직접 값 금지 | 커밋 전(`.agents/scripts/raw-color.mjs`) · 단위 테스트 |
| CSS 화면 폭은 이름 붙은 기준만(휴대폰 < 640 · 태블릿 < 900 · 데스크톱) · 폭 값을 직접 쓰지 않음 | 커밋 전 · 게이트 (`.agents/scripts/code-style-rules.mjs`) |
| 움직임 줄이기(`prefers-reduced-motion`)는 토큰 층 한 곳에서만 | 커밋 전 · 게이트 (`.agents/scripts/code-style-rules.mjs`) |
| 같은 className 이 여러 파일에 반복되면 아래 "CSS 세 층" 판단 순서로 확인 · 결정은 sdd "커밋 경고 판단" 칸 | 커밋 전 경고 · develop 머지 PR 댓글 (`code-style-rules.mjs`) · 막지 않음 |

예외 고치는 법: 색은 `.agents/raw-color-allow.json` 에 파일(CSS 는 선택자까지) · 이유를 적음(값이 꼭 필요한 곳 · 일러스트 그림 색만) · 보호 파일이라 사람 승인. 코드 모양(`code-style-rules.mjs`)은 이미 있던 위반만 `.agents/code-style-baseline.json`(파일 → 규칙별 개수)에 두며, 줄이면 그 수도 줄임 (보호 파일). ESLint 예외는 쓰는 곳 없는 보관 부품뿐(목록: `packages/config/kept-parts.json` · 색 검사도 같은 목록을 뺌).

### CSS 세 층 (2026-12-16 · 작업 0578 · #817 · 사용자 결정)
"어디까지 같이 쓰이나"로 나눈다. 억지로 공통 · 토큰을 만들지 않고 이 기준에 맞지 않는 곳만 고친다.
1. 공통 기준값 = `packages/ui` 토큰: 색 · 글자 크기 · 간격 · 둥근 정도 · 화면 폭 기준 · 움직임 시간 · 움직임 줄이기 규칙
2. 공통 부품 모양 = 두 곳 이상에서 쓰는 모양(보조 설명 글 · 섹션 제목 · 카드 틀 등): 운영만 쓰면 `apps/web/src/shared` · 어드민도 쓰면 `packages/ui`
3. 그 화면만의 모양 = 기능 폴더 안 CSS · 그 안의 값은 1층 토큰을 씀
- 누르는 동안 반응은 유틸 `press`(작은 칩 · 둥근 단추) · `press-fade`(글자 링크 · 넓은 카드 · 줄) — `packages/ui/src/tokens.css` · `transition-colors` 와 같이 붙이지 않음

애매할 때 판단 순서
- 값 하나(색 · 폭 · 시간)가 겹치면 토큰
- 모양 묶음(글자 크기 + 색 + 간격)이 두 화면 이상에서 같으면 공통 부품
- 한 화면에서만 쓰면 그 기능 폴더
- 시즌 화면(블랙프라이데이 · 12월 동남아)은 기간이 끝나면 지울 수 있게 공통으로 빼지 않고 그 폴더

커밋 경고 확인: builder 가 커밋할 때 판단 순서로 확인하고 sdd "커밋 경고 판단" 칸에 결정 · 이유 한 줄 → review 가 PR 댓글의 경고 목록과 대조 → 판단 순서로 갈리지 않거나 `packages/ui` 로 올리는 것만 lead 가 정함 (자리별: `.agents/orchestration/team.md`)

## 경계 규칙 → 강제 위치
| 규칙 | 강제 | 위치 |
| --- | --- | --- |
| 슬라이스끼리 import 금지 · 앱 공통은 기능을 가져오지 않음 | 테스트 | `apps/{web,admin}/src/role-boundary.test.ts` |
| 화면(`.tsx`)은 그리기만 — 상태 · 효과 훅 직접 금지(커스텀 훅 `use-*.ts`) · 계산(거르기 · 정렬 · 자르기 · Math · 정규식 · 날짜 · 서식) 금지 · 로직 함수 export 금지 | 테스트 (작업 0125 · 0312) | `apps/{web,admin}/src/role-boundary.test.ts` · `packages/ui/src/role-boundary.test.ts` |
| 종류별 폴더(components · hooks · lib) 금지 · 한 폴더에 훅 4개까지 · 파일 읽기는 `*.server.ts` 만 | 테스트 (작업 0312 · 0137 을 뒤집음) | 같은 곳 |
| 앱 공통(`src/shared`)은 묶음 폴더 · 허용 목록 — 두 앱이 함께 쓰면 `@hav/shared` · `@hav/ui` · `@hav/edge` · 의존 방향 shared ← ui ← apps | 허용 목록 테스트 (작업 0126 · 0312) | `apps/web/src/checks/role-boundary.test.ts` |
| 숫자 · 원 · 변화율 · 날짜 · 달 번호 표기는 `@hav/shared/format` · `date` · JSON 받기는 `@hav/shared/fetched` · API 받기는 `@hav/shared/api` | 작업 0136 · 0312 | 해당 패키지 |
| 어드민 메뉴 경로 = `ADMIN_PATHS` (두 Worker 가 같은 목록) | 테스트 (작업 0312) | `apps/admin/src/shared/nav/admin-pages.test.ts` |
| 패키지끼리 `../` import 금지 | (예정) eslint `no-restricted-imports` | `@hav/config` eslint |
| `apps/web` 은 외부 환율 API를 직접 부르지 않음 | (예정) eslint · 테스트 | `@hav/config` eslint |
| API 입력은 zod 검증을 거침 | 슬라이스 테스트 | `apps/api` 테스트 |
| 토큰 없는 공개 쓰기 경로는 `writeLimit` 을 거침 · 관리 쓰기 경로는 토큰 | 단위 테스트 (작업 0590) | `apps/api/src/shared/http/write-limit.ts` |
| API 라우트에 쿼리 금지 · 쿼리는 기능별 `store.ts` | 테스트 (작업 0127) | `apps/api/src/role-boundary.test.ts` |
| API store 는 계산 없음 · 인증 머리글은 `auth.ts` 에서만 · 라우트 직접 safeParse 금지 · 도메인 오류 클래스 금지 · 도메인끼리 가져오기 금지 · `sync` · `plain` 은 패키지 없이 `.ts` 상대 경로만 · 도메인 하위 폴더는 sources · sync · collect · fixtures | 테스트 (작업 0404) | `apps/api/src/role-boundary.test.ts` |
| 로그는 JSON 한 줄 · 비밀값 가림 | 테스트 (작업 0127) | `apps/api/src/shared/log.ts` |
| 끝나지 않은 Promise 금지 | eslint (작업 0127) | `packages/config/eslint.mjs` |
| 비밀값은 `.env*` · Wrangler secret · CI Secrets 에만 | `.gitignore` + 보호 파일 | `.gitignore` · `.agents/protected.txt` |

## 아직 정하지 않은 것
| 항목 | 언제 |
| --- | --- |
| 환율 출처 (수출입은행 + Frankfurter 예비 제안) · 신호 계산 · 직구 범위 | 데이터 논의 (#4) |
| 디자인 토큰 · 컴포넌트 목록 | 디자인 논의 (#3) |
| 선 그래프 · 월 막대(SVG)의 그리기 안 좌표 계산 나누기 | 작업 0312 다음 (배치 묶음은 `lib/chart/line-chart-layout.ts` 로 옮김) |
| 로그인 · 알림 방식 · D1 테이블 | 백엔드 이슈 만들 때 |
| Cloudflare 무료 한도 (Cron 개수 등) | 설정할 때 공식 한도 페이지로 확인 (출처마다 숫자가 다름) |
