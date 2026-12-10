# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 새 표 `imf_price_levels` (새 마이그레이션 0017 · schema.ts)
  - country text · year integer · level real · source text · fetched_at text · 키 (country, year)
  - 지금 표(price_levels)는 건드리지 않음 · 기존 자료 옮김 없음
  - 지금 표의 키를 (나라 · 연도 · 출처)로 바꾸는 안은 버림: SQLite 는 표를 새로 만들어 옮겨야 하고, 같은 나라 · 연도 두 줄이 되면 지금 읽기(relativeLevels)가 바뀜
- sources/imf.ts (새)
  - 주소 `https://www.imf.org/external/datamapper/api/v1/<지표>` · NGDPD · PPPGDP 두 번
  - 응답 `{ values: { <지표>: { <나라>: { "<연도>": 수 } } } }` · zod 로 모양 확인 · 다르면 실패
  - TWN · KOR 만 · from ≤ 연도 ≤ to - 1 (to = 올해) · 두 값 다 있고 > 0 · level = NGDPD ÷ PPPGDP (소수 넷째 자리) · isPlausibleLevel 범위 안
  - source `imf:NGDPD/PPPGDP`
  - User-Agent 같은 머리글을 붙이지 않음: 브라우저 머리글이면 IMF(Akamai)가 403 (12-10 확인 · 기본 머리글은 200)
  - 응답은 나라를 걸러 주지 않아 약 160KB 씩 · 월 1회라 괜찮음
- collect.ts
  - `collectPriceLevels` 끝에 IMF 수집을 따로 돌림 (자기 실행 기록 "imf") · 결과 모양(PriceCollectResult)은 그대로 · IMF 오류는 실행 기록에만
  - store 에 `saveImfLevels(rows)` 추가
- levels.ts
  - `imfRelative(rows)`: 대만 IMF ÷ 같은 연도 한국 IMF · 둘 다 있는 가장 최근 연도 하나 · 없으면 null · 돌려주는 모양은 PriceLevels rows 한 줄과 같음(source 포함)
  - GET /prices/levels 는 이 작업에서 부르지 않음 (화면 작업에서 연결)
- docs/domain/travel-price.md: 용어 · 출처 · TRV-03 에 대만 예외 한 줄

## D1 양
- 월 1회 쓰기 최대 10줄(2나라 × 5년) · 읽기는 이 작업에서 없음

## 파일 계획
- builder
  - apps/api/src/db/schema.ts (보호 · 새 표만 추가)
  - apps/api/drizzle/migrations/0017_imf_price_levels.sql (새) · migrations/meta (drizzle 생성분)
  - apps/api/src/features/prices/sources/imf.ts (새)
  - apps/api/src/features/prices/collect.ts · store.ts · levels.ts
  - docs/domain/travel-price.md
- test
  - apps/api/src/features/prices/prices.test.ts (또는 imf.test.ts 새 파일)
  - IMF 고정 자료: 실제 응답에서 TWN · KOR · 다른 나라 하나만 잘라 작게
- lead
  - .agents/specs/0534-taiwan-imf-level/**

## 계획 밖 변경 이유

## 위험
- 보호 파일(schema.ts · 마이그레이션): 사용자 승인 라벨 필요
- IMF 가 머리글 · 접속처에 따라 403: Workers fetch 에서 막히면 실행 기록 "imf" 오류로만 남고 세계은행은 그대로 · 운영 첫 수집(매월 1일) 뒤 실행 기록으로 확인
  - 어드민 점검판(/status)은 환율 기록만 봐서 "imf" 오류가 화면에 안 보임 · fetch_runs 의 source "imf" 는 사용자가 확인 (팀은 운영 D1 을 조회하지 않음) · 점검판에 넣는 것은 화면 작업 때
- 마이그레이션은 운영 D1 에 적용해야 함 (배포 흐름의 마이그레이션 단계 확인 · 운영 반영은 사용자)
- 버전: @hav/api 동작 추가(수집) · 응답 변화 없음 → 등급은 머지 전 사용자 확인 (제안: minor)

## 검증 계획
- test: 단위 · typecheck · 테스트 파일 lint · Full 이라 CI build · e2e (응답 변화 없음)
- 마이그레이션은 로컬 D1 에 한 번 적용해 표가 생기는지 (test)

## 허점
