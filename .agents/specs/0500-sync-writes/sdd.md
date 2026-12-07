# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 작업서: request.md (로컬)

## 접근
- 커밋은 단계마다 · PR 은 끝에 한 번 · 중간 확인은 브랜치 푸시
- 0. 연결표 먼저 (첫 커밋)
  - .agents/e2e-map.json 에 `apps/api/src/features/tasks/` · `.github/workflows/sync-tasks.yml` → admin.spec.ts · basics.spec.ts · log-today-gate.spec.ts
  - 사이트와 무관한 수집 워크플로도 같은 원칙: ga4-sync · gsc-sync · ig-insights · geo-ask · data-check → 그 자료를 보는 어드민 spec
  - 가장 긴 접두어가 이김 (e2e-select) · 파일 경로도 접두어로 맞음
- 1. 실행 계기 줄이기 (sync-tasks.yml · 보호)
  - 뺌: issues · checks.yml 끝날 때 workflow_run
  - 남김: main PR 머지 · API 배포(deploy-api) 끝난 뒤 · workflow_dispatch
  - 더함: schedule 한 시간에 한 번
- 2. 바뀐 것만 쓰기 (items.ts · team-snapshot.ts)
  - DELETE 통째 대신 `INSERT ... ON CONFLICT(number) DO UPDATE SET ... WHERE` 값이 다를 때만 (synced_at 은 비교에서 뺌)
  - 목록에서 사라진 number 만 DELETE
  - 마지막 동기화 시각은 따로 한 줄 · 읽는 곳(작업실 API)이 같은 값을 보게 고침
  - team_snapshots: 값이 같으면 REPLACE 하지 않음 (WHERE 로 비교)
- 3. 쓰기량 점검
  - team.md 데이터 지킴이 점검 항목에 D1 하루 rows_written · 7만 행 넘으면 lead 보고
  - team.md 공통 줄: 실행 횟수에 비례해 D1 을 읽거나 쓰는 구조는 하루 양을 계산해 sdd 에 적음
- 하루 양 계산 (이번 작업부터 적는 규칙)
  - 지금: 실행 75 ~ 117회 × 약 1,300행 ≈ 10 ~ 15만 행
  - 바뀐 뒤: 예약 24회 + 머지 · 배포 몇 회 · 바뀐 행만(대개 0 ~ 수 행) + 마지막 시각 1행 → 하루 수백 행 이하
- 일 나눔
  - builder: e2e-map.json · sync-tasks.yml · items.ts · team-snapshot.ts · 읽는 곳 · team.md
  - test: items · team-snapshot 단위 테스트 (같은 목록 두 번 · 한 행 바뀜 · 사라진 행) · 작업실 spec 기대 확인
  - lead: prd · sdd · PR · 머지 뒤 rows_written 측정 기록

## 파일 계획
- .agents/e2e-map.json
- .github/workflows/sync-tasks.yml (보호)
- apps/api/src/features/tasks/** (sync/items.ts · sync/team-snapshot.ts · 테스트 · 읽는 곳)
- apps/api/scripts/tasks-sql.ts (부르는 쪽이 바뀌면) · apps/api/migrations/** (마지막 시각 자리가 표를 요구하면)
- .agents/orchestration/team.md
- .agents/specs/0500-sync-writes/**

## 계획 밖 변경 이유
- .agents/checks.sh · .github/workflows/checks.yml (사용자 결정 12-07 · 0499 버그 합침): develop PR build-e2e 가 --step 으로 돌아 고른 spec(E2E_ARGS)을 받지 못해 늘 전체 · --plan 출력에 e2e_args · PLAN_E2E_ARGS · load_plan 이 풂 · checks.sh 의 '-- --' 도 하나로
- .github/workflows/develop-e2e.yml · checks.yml · scripts/e2e.mjs (사용자 결정 12-07 · 따로 하던 패치를 합침): 조각 옵션 앞 `--` 가 두 번이라 4조각이 조각마다 전체 2,452건을 돌던 버그 · `--` 하나로 · e2e.mjs 가 맨 앞 `--` 를 버림
- apps/api/src/shared/plain/sql.ts: team_snapshots 쓰기 SQL 이 여기 있음 · 값이 다를 때만 쓰는 CHANGED 를 더함
- apps/api/src/db/snapshot-keys.ts: 마지막 동기화 시각 한 줄의 키(tasks-last-sync)를 키 목록 한 곳에 둠
- 위 두 파일은 어드민 자료 동기화(tasks · ga4 · ig · geo)만 씀 → 연결표에 파일 경로로 어드민 spec 연결 (schema.ts 주석 변경은 되돌림 · 스키마는 웹 API 와도 이어짐)

## 위험
- synced_at 을 행마다 안 바꾸면 그 값을 "마지막 동기화"로 읽는 화면이 옛 시각을 보임 → 읽는 곳을 따로 한 줄로 · /log spec 으로 확인
- ON CONFLICT 는 number 에 유일 제약이 있어야 함 → 스키마 확인 · 없으면 마이그레이션
- 예약 실행은 GitHub 에서 늦게 돎(5 ~ 10시간 지연 알려짐) → 머지 · 배포 계기는 남겨 둠 · 지연은 그대로 둠 (사용자 결정)
- 연결표에서 워크플로를 어드민 spec 으로만 이으면 웹에 닿는 변경을 놓칠 수 있음 → 사이트 빌드 · 배포에 쓰는 워크플로(checks · develop-e2e · release-web · rebuild-site · ensure-fx · indexnow)는 건드리지 않음
- sync-tasks.yml 보호 파일 → harness-approved 필요 (사용자)

## 검증 계획
- 단위 테스트: SQL 생성(같은 목록 두 번 · 한 행 바뀜 · 사라진 행 · team_snapshots 같은 값)
- PR 검사 로그 🔎 줄: 고른 spec 이 어드민 작업실 spec 뿐
- 머지 뒤 손 실행 한 번 · wrangler meta rows_written 0 (바뀐 것 없을 때)
- 다음 날 D1 하루 rows_written 확인 · #665 기록

## 허점
-
