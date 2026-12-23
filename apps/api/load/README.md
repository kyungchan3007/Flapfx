# API 부하 테스트 (로컬 전용)

- 운영 주소에는 쓰지 않음. 스크립트가 `127.0.0.1` 이 아니면 시작하지 않음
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

- 시나리오: `usual`(평소 10명) · `ramp`(10 → 200명) · `clear`(캐시 비움) · `bypass`(캐시 우회) · `collect`(수집 첫 회차의 저장 순서 · `-e CLEAR=all` 전체 비움 · `scoped` 자료별)
- 읽은 행 수: 서버를 `--var COUNT_ROWS:1` 로 켜면 응답 머리글 `x-rows-read` · `x-rows-written` 에 나옴. 응답 시간을 잴 때는 끔
- 끝나면 서버를 끔
