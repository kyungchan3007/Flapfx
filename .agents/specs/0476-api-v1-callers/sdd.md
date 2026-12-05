# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 운영 /v1/health · /v1/openapi.json 응답 200 확인 뒤 시작
- 호스트 설정은 그대로 · 경로 앞에 /v1 을 붙임
- 브라우저용 /bff/* 주소와 앱의 BFF 경로표는 그대로
- 빌드 점검이 받은 기록을 찾는 경로도 /v1 로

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
- apps/web/src/checks/airfare-api.test.ts
- .agents/orchestration/TASKS.md

## 위험
- 빌드 점검 경로를 빠뜨리면 운영 빌드가 환율 없음으로 멈춤
- 보호 파일(훅 · 워크플로) 변경으로 사람 라벨 필요
- 파일 10개 초과: 호출 위치가 흩어진 것뿐이고 계약 · 화면 변경 없어 Quick 유지

## 검증 계획
- 공용 클라이언트 · BFF 단위 테스트
- 옛 주소 검색 (테스트 · 문서 · specs 제외)
- 미리보기에서 주요 화면 자료 · /bff/* 응답 확인
- 확인 안 함: 어드민 미리보기 · e2e · 훅 · 워크플로 실제 실행

## 계획과 달라진 점
- apps/admin/worker/gate/gate.test.ts: 어드민 입구 테스트의 옛 API 주소 기대값을 /v1 로
- 버전 등급: 사용자 결정으로 API patch · 운영 사이트 patch 추가 (처음 계획은 변경 기록 없음)
- 항공권 달력 주소 기대값 /v1 로
