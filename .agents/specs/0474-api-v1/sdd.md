# SDD — 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 주소 묶기 (apps/api/src/index.ts)
  - 지금 슬라이스 라우트를 담은 앱 하나(v1)를 만들고 `/v1` 과 `/`(옛 주소) 두 곳에 같은 앱을 붙임 · 처리 코드는 하나
  - /health 도 v1 안에 둠 → /v1/health · /health 둘 다
- 어드민 열쇠 (apps/api/src/shared/http/auth.ts) · 보안
  - adminOnlyGuard 의 경로 검사가 `/v1` 접두를 떼고 비교 · /v1/geo 등도 열쇠 없으면 401
  - 접두 처리는 한 함수에서만 (예: `/v1/` 제거 뒤 기존 정규식)
- OpenAPI 자동 생성
  - @hono/zod-openapi 의 OpenAPIHono · createRoute 로 슬라이스 라우트를 정의 · 요청 검사(validate)와 문서가 같은 zod 스키마에서 나옴
  - 응답 스키마는 packages/shared/src/contracts 를 그대로 가져다 씀 · 복사 금지
  - 검사 실패 응답 모양(ApiError 400)은 지금과 같게 (defaultHook)
  - `/v1/openapi.json` 으로 내보냄 · info.title "Flapfx API" · info.version = apps/api/package.json version
  - zod v4 와 @hono/zod-openapi 버전 맞는지 먼저 확인 · 안 맞으면 lead 에 알림(다른 방법 고르기 전에)
- 버전 번호
  - apps/api/package.json version 1.0.0 · .changeset/config.json ignore 에서 @hav/api 뺌
  - 모든 응답에 `x-api-version` 헤더 (미들웨어 한 곳)
  - .agents/scripts/changeset-check.mjs: @hav/api 허용 · apps/api/src(테스트 제외)가 바뀌었는데 @hav/api 줄이 없으면 경고 · 막지 않음
  - 버전 기준표(원문 표 그대로 + patch · major → /v2)를 .changeset/README.md · docs/architecture.md 에
- 부르는 쪽을 /v1 로
  - packages/edge/src/bff.ts: API 로 넘길 때 `/v1` 붙임 (브라우저 /bff/* 주소는 그대로)
  - packages/shared/src/client/api.ts: 기본 주소 뒤 `/v1`
  - apps/web/scripts/check-build-data.mjs: `/v1/fx/latest`
  - .agents/scripts/activity.mjs (에이전트 훅 기록) · .github/workflows ensure-fx · sync-tasks · deploy-api 점검 주소 → /v1 (보호 파일 · 사람 라벨 필요)

## 대안 · 트레이드오프
- 옛 주소를 301 로 넘기기: POST 가 깨지고 서비스 바인딩이 한 번 더 돎 → 같은 앱을 두 곳에 붙이는 쪽
- 문서를 손으로(yaml) 쓰기: 검사와 문서가 따로 놂 → 원문이 자동 생성
- 버전을 주소에만(/v1) 두고 번호 없이: 원문이 0.0.0 번호를 요구

## 파일 계획
- apps/api/src/index.ts
- apps/api/src/index.test.ts
- apps/api/src/shared/http/**
- apps/api/src/features/*/routes.ts
- apps/api/src/features/*/routes.test.ts
- apps/api/src/openapi*.ts
- apps/api/src/openapi*.test.ts
- apps/api/package.json
- apps/api/CHANGELOG.md
- packages/edge/src/bff.ts
- packages/edge/src/bff.test.ts
- packages/shared/src/client/api.ts
- packages/shared/src/client/api.test.ts
- packages/shared/src/contracts/** (openapi 메타가 꼭 필요할 때만 · 모양 변경 금지)
- apps/web/scripts/check-build-data.mjs
- apps/web/worker/*.test.ts · apps/admin/worker/*.test.ts (BFF 가 /v1 로 부르는지)
- .changeset/config.json
- .changeset/README.md
- .changeset/*.md
- docs/architecture.md
- package-lock.json (보호 · 새 의존성 · 사용자 승인 필요)
- .agents/dep-roles.json (보호 · 새 의존성 역할이 필요할 때)
- .agents/scripts/changeset-check.mjs · .agents/scripts/changeset-check.test.mjs · .agents/scripts/activity.mjs (보호)
- .github/workflows/ensure-fx.yml · sync-tasks.yml · deploy-api.yml (보호 · 주소만)
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 위험
- 보안: /v1 접두 때문에 어드민 전용 경로 검사가 빠지면 열쇠 없이 열림 → 접두 처리 한 곳 · 주소마다 401 단위 테스트
- 배포 순서: API · 운영 · 어드민은 따로 배포됨 → API 를 먼저(옛 주소 · /v1 둘 다 답함) · 그 뒤 운영 · 어드민. 옛 주소를 남겨 순서가 바뀌어도 깨지지 않음
- 옛 주소 끄기: 저장소 안 호출이 모두 /v1 · 운영 · 어드민 · API 배포 끝 · 따로 작업으로 사용자 결정 뒤. 그 전엔 끄지 않음
- 응답 모양: OpenAPIHono 로 옮기며 상태 코드 · 오류 모양이 바뀌면 깨짐 → 주소마다 옛 주소 · /v1 같은 응답 테스트 + 기존 routes.test 통과
- 새 의존성: package-lock 보호 · 사람 라벨 필요

## 검증 계획
- 단위 (test · #348 ③)
  - 주소마다 /v1/* 와 옛 주소가 같은 상태 · 본문
  - 어드민 전용 경로: /v1 · 옛 주소 모두 열쇠 없으면 401 · 있으면 200
  - /v1/openapi.json: 모든 주소 포함 · 응답 스키마가 계약 스키마에서 만든 JSON 스키마와 같음 · info.version = package.json
  - x-api-version 헤더
  - BFF 가 API 로 /v1 경로를 넘김 · 공용 클라이언트 주소에 /v1
  - changeset-check: @hav/api 허용 · apps/api/src 바뀜 + @hav/api 줄 없음 → 경고 · 있으면 조용
- 로컬은 새로 쓰거나 고친 테스트 파일만 · CI gate

## 계획과 달라진 점
