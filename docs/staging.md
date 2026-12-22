# 스테이징

운영과 같은 Cloudflare 계정 안의 이름이 다른 한 벌. 운영 자료에 닿으면 안 되는 시험을 여기서 한다. (작업 0632)

## 어디서 무엇을 확인하나

| | develop 미리보기 | 스테이징 |
| --- | --- | --- |
| 쓰임 | 화면 확인 | 쓰기 · 감시 · LLM · 부하 시험 |
| API · D1 | **운영**을 읽음 | 스테이징만 |
| 자료 | 운영 값 | 시험 자료 (`apps/api/load/seed.mjs`) |
| 언제 바뀌나 | 푸시마다 | 손으로 배포할 때만 |

| 무엇 | 이름 |
| --- | --- |
| 주소 | `https://staging.flapfx.com` (검색엔진 제외) |
| 웹 Worker | `agents-auto-web-staging` (`apps/web/wrangler.staging.jsonc`) |
| API Worker | `tripfx-api-staging` (`apps/api/wrangler.staging.jsonc`) |
| D1 | `hav-db-staging` |

시험 자료 값은 달러가 100 안팎이다. 1,000 이 넘으면 운영 자료를 보고 있는 것이다.

감시 코드는 `https://flapfx.com/` 를 보도록 고정돼 있어, 스테이징에서 돌려도 운영 화면을 본다. 어드민 스테이징과 예약 실행은 없다.

## 처음 만들기

`staging` · `cf:usage` 명령은 저장소 맨 위 `.env.staging`(git 무시 · 사용자가 만듦)이 있으면 읽는다. 키 값은 여기에만 둔다.

1. (사용자) `npx wrangler d1 create hav-db-staging` 으로 D1 을 만들고 id 를 두 `wrangler.staging.jsonc` 의 `database_id` 에 적는다. 2026-12-22 에 만든 id 는 그날 D1 을 지워 더는 쓰지 못하니 새 id 로 바꾼다.
2. `npm run staging -- check` — 설정에 운영 값이 섞이지 않았는지 본다 (네트워크 없음).
3. `npm run staging -- migrate`
4. `npm run staging -- api`
5. `npm run cf:usage` — 시험 자료를 넣어도 되는지(그날 남은 쓰기 양) 보는 용도다. 이때의 부하 예산은 쓰지 않는다.
6. `npm run staging -- seed` — 운영의 그날 마지막 수집(15:00 KST)이 끝난 뒤에 한다. 쓰기 한도 때문에 운영 수집이 막히지 않게.
7. `npm run staging -- web`
8. 실제 주소 확인: 화면의 값 · 응답 머리글 `X-Robots-Tag` · `/robots.txt`.
9. (사용자) Cloudflare Access 는 **오늘(2026-12-22) 성능 측정(#919)과 부하 시험(#918)이 끝난 뒤에** `staging.flapfx.com` 에 건다. 먼저 켜면 k6 · Lighthouse 가 로그인 화면을 잰다. 그 전까지는 검색 제외만 되어 있고 자료는 만든 값이다. 켠 뒤에는 브라우저로 확인한다.

저장소의 `CLOUDFLARE_API_TOKEN` 에 사용자 지정 도메인을 붙일 권한이 있는지는 첫 배포에서 확인한다.

## 평소 배포

PC 에서 손으로 한다. wrangler 에 로그인한 상태에서 `npm run staging -- api` · `npm run staging -- web`.

`wrangler` 를 손으로 부르지 않는다. `--config` 를 빠뜨리면 운영에 배포되거나 운영 D1 에 쓴다.

## 비밀값

`.env.staging` 에 `STAGING_*` 값을 적고 `npm run staging -- secrets`.

| 환경 변수 | 스테이징 API Worker 비밀값 |
| --- | --- |
| `STAGING_ADMIN_TOKEN` | `ADMIN_TOKEN` |
| `STAGING_TELEGRAM_BOT_TOKEN` | `TELEGRAM_BOT_TOKEN` |
| `STAGING_TELEGRAM_CHAT_ID` | `TELEGRAM_CHAT_ID` |

`SERPAPI_KEY`(유료 한도)와 `PAGES_DEPLOY_HOOK`(운영 사이트를 다시 빌드하게 됨)은 넣지 않는다.

## 자료 다시 넣기

- `npm run staging -- clear-cache` 는 스테이징 D1 의 `api_cache` 만 비운다 (부하 시험의 캐시 비움용).
- `npm run staging -- seed` 는 표에 자료가 있으면 멈춘다.
- `npm run staging -- seed --reset` 은 시험 자료 표 5개와 `api_cache` 를 비우고 다시 넣는다.
- 시험 자료 날짜는 넣은 날 기준이라 시간이 지나면 최신 날짜가 뒤처진다. 필요할 때만 다시 넣는다.

## 한도와 주의

한도는 **계정 전체 합계**이고 매일 09:00 KST 에 초기화된다. 스테이징에서 쓴 만큼 운영이 쓸 몫이 준다.

| 한도 | 하루 |
| --- | --- |
| Worker 요청 | 100,000건 |
| D1 쓰기 | 100,000줄 |
| D1 읽기 | 5,000,000줄 |
| 예약 실행 | 계정 5개 (스테이징은 0개) |

- 시험 자료 한 번에 약 4만 9천 줄을 쓴다. `--reset` 은 지우기도 세어 약 7만~9만 7천 줄이다.
- 넣기 전에 `npm run cf:usage` 로 그날 쓴 양을 보고, 하루 한 번만 넣는다.
- `cf:usage` 는 환경 변수 `CF_ANALYTICS_TOKEN`(Account Analytics 읽기) · `CLOUDFLARE_ACCOUNT_ID` 가 필요하다.
- `cf:usage` 는 지난 7일 + 오늘의 사용량과 부하 예산(한도 − 지난 7일 운영 최대값 × 2 − 오늘 계정이 쓴 양)을 보여 준다. 값이 하나라도 없으면 예산도 "없음"이다.
- 부하는 #918 에서 정한 양으로만 준다.
- 부하 예산은 **#918 시작 직전에 다시 읽은 값만** 쓴다. 그 결과의 오늘 스테이징 D1 쓰기에 시험 자료(약 4만 9천 줄)가 보이는지 먼저 확인한다. 안 보이면 집계가 늦은 것이니 기다렸다 다시 읽는다.

## 지우는 방법

(사용자) 아래 순서로 지운다. 운영 이름(`-staging` 이 없는 것)은 건드리지 않는다.

1. `npx wrangler delete --config apps/web/wrangler.staging.jsonc`
2. `npx wrangler delete --config apps/api/wrangler.staging.jsonc`
3. `npx wrangler d1 delete hav-db-staging`
4. Cloudflare Access 설정과 PC 의 `.env.staging`

## 지금 상태

- 2026-12-22 측정을 마치고 위 1 ~ 3 순서로 내림: 웹 · API Worker 와 D1 `hav-db-staging` 없음
- 시험 자료도 함께 지워짐 · 다시 올리면 `처음 만들기` 1번부터 하고 `seed` 로 다시 넣음
- Cloudflare Access 는 걸지 않았음 · `.env.staging` 의 분석 토큰은 2026-12-23 에 끝남
