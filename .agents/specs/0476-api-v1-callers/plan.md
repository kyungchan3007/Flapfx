# 계획

## 무엇을 · 왜
- 저장소 안 API 호출을 모두 /v1 로 · 0474 에서 뺀 부르는 쪽
- #609 main 반영으로 운영 API 에 /v1 이 생김 · 옛 주소는 그대로 둠

## 먼저 확인 (lead · 12-05)
- 운영 API /v1/health 200 · /v1/openapi.json 200 · 응답 머리글 x-api-version 1.0.0 · 옛 /health 200

## 애매한 곳
- 주소 붙이는 방식: TRIPFX_API_URL 은 지금처럼 호스트만 · /v1 은 공용 클라이언트 · BFF 가 경로 앞에 붙임 (가정 · 환경 변수 값 바꾸지 않아도 됨)
- e2e 고정 자료 서버(fixture-api.mjs)는 옛 경로로 맞춰 둠 → 클라이언트가 /v1 을 붙이면 고정 자료가 안 걸림 → /v1 경로도 받게 맞춤 (가정 · lead 조사)
- 버전 기록: API 안 바뀜 · 운영 화면 동작 그대로 → 변경 기록 없음 · changeset-check 경고는 무시 (확인됨: 작업서)

## 호출 위치 (lead 검색 · 12-05)
- packages/shared/src/client/api.ts — 공용 클라이언트 (운영 사이트 빌드 · 어드민)
- packages/edge/src/bff.ts — 운영 사이트 · 어드민 BFF 가 서비스 바인딩으로 넘기는 경로
- apps/web/scripts/check-build-data.mjs — 빌드 자료 점검
- apps/web/e2e/fixture-api.mjs — e2e 고정 자료 서버 (받는 쪽 · 운영 API 로 넘기는 쪽 둘 다)
- .agents/scripts/activity.mjs — 에이전트 훅 기록 (보호)
- .github/workflows/deploy-api.yml · ensure-fx.yml · sync-tasks.yml — 배포 점검 · 환율 보충 · 작업 동기화 (보호)
- 주소 문자열만 있고 호출이 아닌 곳은 그대로: HANDOFF.md · apps/api/wrangler.jsonc 주석 · old-name 검사

## 파일 계획
- packages/shared/src/client/api.ts
- packages/shared/src/client/api.test.ts
- packages/edge/src/bff.ts
- packages/edge/src/bff.test.ts
- apps/web/scripts/check-build-data.mjs
- apps/web/scripts/*.test.ts
- apps/web/e2e/fixture-api.mjs
- apps/web/worker/*.test.ts
- apps/admin/worker/*.test.ts
- .agents/scripts/activity.mjs
- .agents/scripts/*.test.mjs
- .github/workflows/deploy-api.yml
- .github/workflows/ensure-fx.yml
- .github/workflows/sync-tasks.yml
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 남은 옛 주소 검색 (끝나고 채움)
- 검색: API 호스트 뒤 경로 · BFF 가 넘기는 주소 · 빌드 점검의 API 주소 (테스트 · 문서 · .agents/specs 제외)
  - 남은 옛 주소 호출 0 (결과 6줄 모두 /v1)
- 호스트만 적은 곳은 그대로: 공용 클라이언트 DEFAULT_API · 빌드 점검 · e2e 고정 자료 서버 (경로 앞에 /v1 을 붙임)
- 브라우저 /bff/* 와 앱의 BFF 경로표는 그대로
- 함께 고친 것: 빌드 점검이 받은 기록을 찾는 경로도 /v1 (안 고치면 운영 빌드가 "환율 없음" 으로 멈춤)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · 보호 파일은 사람 라벨)
- [ ] 공용 클라이언트 · BFF 가 /v1 로 부름 (단위)
- [ ] 기존 테스트의 옛 주소 기대값을 /v1 로
- [ ] 남은 옛 주소 호출 0 (검색 결과 위 칸)
- [ ] develop 미리보기에서 홈 · 통화 · 물가 · 여행 타이밍 자료가 보임 (test · claude-desktop 에 알림)

## 허점
-
