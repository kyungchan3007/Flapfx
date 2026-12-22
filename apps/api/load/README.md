# API 부하 테스트 (로컬 · 스테이징)

- 운영 주소에는 쓰지 않음. 스크립트는 `127.0.0.1` 과 스테이징 API 주소에서만 시작함
- 자료는 운영 값이 아니라 줄 수와 모양만 맞춘 만든 값
- 모든 wrangler 명령에 `--config load/wrangler.jsonc` 를 붙임 (빠지면 운영 설정을 읽음)
- 필요한 도구: k6 (`brew install k6`)

```bash
cd apps/api
DIR=../../.tmp/load && mkdir -p $DIR
node load/seed.mjs > $DIR/seed.sql
npx wrangler d1 migrations apply load-db --local --config load/wrangler.jsonc --persist-to $DIR/d1
npx wrangler d1 execute load-db --local --config load/wrangler.jsonc --persist-to $DIR/d1 --file $DIR/seed.sql
npx wrangler dev --config load/wrangler.jsonc --persist-to $DIR/d1 --port 8799 --ip 127.0.0.1 --log-level warn
k6 run -e SCENARIO=usual load/api.k6.mjs
```

- 시나리오: `usual`(평소 10명) · `ramp`(10 → 200명) · `clear`(캐시 비움) · `bypass`(캐시 우회)
- 읽은 행 수: 서버를 `--var COUNT_ROWS:1` 로 켜면 응답 머리글 `x-rows-read` · `x-rows-written` 에 나옴. 응답 시간을 잴 때는 끔
- 끝나면 서버를 끔

## 스테이징 (작업 0634)

- 계정 한도를 운영과 나눠 씀. 시작 직전에 `npm run cf:usage` 로 Worker 요청 예산을 보고, 상한 합계(18,300) × 1.1 보다 적으면 시작하지 않음
- 요청 상한(`plan.mjs`): usual 1,800 · ramp 9,600 · clear 1,300 × 3 · bypass 3,000
- 오류율 1% 를 넘으면 멈춤 · 결과는 `.tmp/load-staging/<시나리오>.json` (폴더를 미리 만듦 · `RUN` 은 파일 이름 뒤 번호)

```bash
cd apps/api
mkdir -p ../../.tmp/load-staging
B=https://tripfx-api-staging.developfff.workers.dev
k6 run -e BASE=$B -e SCENARIO=usual load/api.k6.mjs
k6 run -e BASE=$B -e SCENARIO=ramp load/api.k6.mjs
# clear 는 RUN=1 · 2 · 3 — 회마다 먼저 캐시를 비움
npm run --prefix ../.. staging -- clear-cache && k6 run -e BASE=$B -e SCENARIO=clear -e RUN=1 load/api.k6.mjs
k6 run -e BASE=$B -e SCENARIO=bypass load/api.k6.mjs
```
