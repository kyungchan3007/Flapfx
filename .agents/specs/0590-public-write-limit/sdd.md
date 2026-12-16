# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 공통 미들웨어 `apps/api/src/shared/http/write-limit.ts` (인증 `auth.ts` 옆 · 경로 공통 장치 자리)
  - `writeLimit({ gapMs, lastRunAt: (env) => Promise<string | null>, limited?: (c) => Response })`
  - 마지막 실행 시각이 `gapMs` 안이면 `limited(c)` 를 돌려주고 `next()` 를 부르지 않음
  - `limited` 가 없으면 429 + `retry-after`(남은 초 · 올림) + `cache-control: no-store` + `{ error: "잠시 뒤 다시" }` (ApiError 모양)
  - 시각 기준은 미들웨어 안 `Date.now()` · 테스트는 가짜 타이머
  - 마지막 실행 시각이 없거나 읽을 수 없는 값(Date.parse NaN)이면 통과 (지금 `ensureToday` 와 같음)
- `ensure-today` 순서 지키기
  - `features/fx/collect/ensure.ts`
    - `ensureWindow(now)` 를 뽑아 냄: 주말 → `weekend` · 한국 11:30 전 → `too-early` · 아니면 null
    - `ensureToday` 는 `ensureWindow` 를 부르고(이중 방어 · 순수 시각 계산이라 비용 없음) 20분 확인은 뺌
    - `ENSURE_GAP_MS` 는 그대로 두고 경로가 미들웨어에 넘김
  - `features/fx/routes.ts`: `.post("/ensure-today", fxWindow, writeLimit({ gapMs: ENSURE_GAP_MS, lastRunAt: (env) => lastFxRunAt(env.DB), limited: recent-run 응답 }), handler)`
    - `fxWindow`: `ensureWindow(new Date())` 가 값이 있으면 200 + no-store 로 그 값을 돌려줌 → 주말 · 이른 시각이 20분 확인보다 먼저 (지금 순서)
    - recent-run 응답도 200 + no-store (지금과 같음)
  - `EnsureDeps.lastRunAt` 은 빼고 `features/fx/deps.ts` 의 `ensureDeps` 에서도 뺌 (미들웨어가 가짐)
- 문서
  - docs/architecture.md: 공개 쓰기 경로는 `writeLimit` 을 거친다 · 관리 경로는 토큰
  - docs/domain/fx.md FX-10 근거 칸: 테스트 경로를 실제 위치로 (`collect/ensure.test.ts` · `shared/http/write-limit.test.ts`)

## 대안 · 트레이드오프
- Cloudflare 무료 Rate Limiting 규칙: 규칙 1개 · 10초 단위 · IP 별 세기라 "전체 20분에 한 번" 을 못 나타냄 · 유료 불가 → 미들웨어
- 미들웨어 안에 새 D1 표(경로별 마지막 호출 시각): 마이그레이션 · 보호 파일(schema.ts) · 쓰기 증가 → 경로가 이미 가진 실행 기록을 넘기는 쪽
- 20분 확인을 `ensureToday` 안에 두고 미들웨어는 새 경로만: 규칙이 두 곳으로 갈라져 공통화 목적과 어긋남
- 미들웨어를 맨 앞에 두고 주말 확인을 뒤로: 20분 안 주말 호출이 `weekend` 대신 `recent-run` 으로 바뀜 → `fxWindow` 를 앞에

## 파일 계획
- builder
  - apps/api/src/shared/http/write-limit.ts (새)
  - apps/api/src/features/fx/collect/ensure.ts
  - apps/api/src/features/fx/routes.ts
  - apps/api/src/features/fx/deps.ts
  - docs/architecture.md
  - docs/domain/fx.md
- test
  - apps/api/src/shared/http/write-limit.test.ts (새 · 두 번 → 처리 한 번 · 두 번째 제한 응답 · 간격 뒤 다시 · 기본 429 · retry-after · 시각 없음 통과)
  - apps/api/src/features/fx/collect/ensure.test.ts (recent-run 사례를 `ensureWindow` · 경로 쪽으로 옮김)
  - apps/api/src/features/fx/routes 경로 단위(기존 경로 테스트 파일이 있으면 거기 · 없으면 `features/fx/ensure-route.test.ts` 새): 네 경우 응답 · 주말이면서 20분 안이면 `weekend` · 외부 호출 한 번
  - apps/api/src/openapi.test.ts (응답 모양이 바뀌지 않으면 손대지 않음)

## 계획 밖 변경 이유

## 위험
- 동시에 들어온 두 요청이 수집 기록이 남기 전에 둘 다 통과 (지금도 같음 · 호출자는 30분 예약 하나)
- `ensureDeps` 에서 `lastRunAt` 을 빼면 다른 곳이 쓰는지 → builder 가 grep 으로 확인 (지금은 ensure 만)
- 경로 체인 타입: `documented()` 와 미들웨어 여러 개 · openapi 문서가 바뀌지 않는지 openapi.test 로 확인
- 되돌리기 쉬움 (D1 · 계약 변경 없음)

## 검증 계획
- 작업 종류: 숫자 · 동작 (③) · 요구마다 단위
- 테스트 위치: 단위만 (API · 화면 없음) · 스토리북 · e2e 없음
- 로컬: 새로 쓰거나 고친 테스트 · typecheck · lint · 전체는 CI gate
- 변경 기록: 없음 (운영 화면 · 응답 그대로)

## 계획과 달라진 점
