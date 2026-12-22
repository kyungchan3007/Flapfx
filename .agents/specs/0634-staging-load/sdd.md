# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 대상: `STAGING_API_URL` (`apps/api/scripts/staging-plan.ts`) · 로컬처럼 API 를 바로 부름
- 판정과 숫자는 순수 함수로 `apps/api/load/plan.mjs` 에 두고 k6 스크립트가 가져다 씀
  - `assertTarget(base)`: `http://127.0.0.1:<포트>` 또는 스테이징 API 주소와 정확히 같을 때만 통과 · 운영 · 비슷한 이름 · 뒤에 경로가 붙은 주소는 던짐
  - `stagingScenarios(name)`: 아래 표대로. 상한이 있는 것은 k6 `shared-iterations` 로 요청 수를 고정
  - `requestCap(name)` 과 네 시나리오 합계
- 로컬 주소일 때 동작은 지금과 같음

| 시나리오 | 동시 | 요청 상한 | 방법 |
| --- | --- | --- | --- |
| usual | 10 | 1,800 | 180초 · 1초 쉼 (로컬과 같음) |
| ramp | 10 → 50 → 100 → 200 | 단계마다 2,400 (9,600) | 단계 사이 5초 |
| clear | 100 | 1,300 × 3회 (3,900) | 회마다 캐시를 비운 뒤 시작 |
| bypass | 50 | 3,000 | 요청마다 쓰지 않는 값을 붙임 |

- 합계 18,300건 + 준비 요청(실행마다 9건) · 예산 20,763건 안
- 멈춤: 오류율 1% 를 넘으면 `abortOnFail` · 단계마다 `maxDuration` 60초
- 캐시 비우기: 스테이징 API 에는 비우는 경로가 없음 (만들지 않음)
  - `npm run staging -- clear-cache` 를 더함: 기존 설정 검사를 지난 뒤 스테이징 D1 에만 `delete from api_cache`
  - 스테이징에서는 setup 과 k6 안에서 `/__load/clear` 를 부르지 않음 · setup 의 경로 채우기는 clear 시나리오에서 건너뜀 (비운 직후 몰림을 재야 하므로)
- 결과는 k6 `--summary-export` 대신 `handleSummary` 로 `.tmp/load-staging/<시나리오>.json` 에 남김 · 상태 코드별 건수 · 응답 머리글 `x-cache` 별 건수 포함

## 실행 순서 (lead 지시 뒤에만)
1. #919 측정이 끝났고 다른 측정이 돌지 않는지 확인
2. `npm run cf:usage` · Worker 요청 예산 < 상한 합계 × 1.1 이면 시작하지 않고 lead 에게
3. usual → ramp → clear 3회 → bypass
4. 시나리오마다 오류 확인 · 끝난 뒤 `cf:usage` · Worker CPU 시간 · 오류 · D1 줄 수를 GraphQL 로 읽음

## 파일 계획
- .agents/specs/0634-staging-load/**
- apps/api/load/api.k6.mjs · apps/api/load/plan.mjs · apps/api/load/README.md (builder)
- apps/api/scripts/staging.ts · apps/api/scripts/staging-plan.ts (builder · clear-cache)
- apps/api/scripts/load-plan.test.ts · apps/api/scripts/staging-plan.test.ts (test)
- docs/staging.md (builder · 명령 한 줄)

## 계획 밖 변경 이유
- 없음

## 위험
- 운영에 부하: 주소를 정확히 같은지로 막음 · 테스트로 운영 주소 거절 확인
- 계정 한도 1027 오류는 운영까지 멈춤 → 상한 고정 · 시작 직전 예산 확인
- 무료 요금제 CPU 10ms: 캐시 없는 `/v1/signal` 에서 1102 가 날 수 있음 → 1% 에서 멈추고 결과로 기록
- 사용량 집계는 늦게 잡힘 · 스테이징 요청이 `__unknown__` 으로 잡힘 → 예산은 계정 합계로 봄

## 검증 계획
- 작업 종류: 동작이 바뀜 → 단위 테스트 (주소 판정 · 상한 합계 · clear-cache 명령이 스테이징 설정만 씀)
- 스크립트 동작은 로컬 서버(127.0.0.1)에 작은 요청으로만 확인 · 스테이징에는 준비 단계에서 요청하지 않음
- 커밋 경고 판단: 나오면 한 줄

## 허점
- 아직 없음
