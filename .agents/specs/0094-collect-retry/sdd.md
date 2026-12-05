# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `daily.ts`: 다시 수집 예약에서 오늘 값이 있으면 D1 한 줄만 읽고 끝
- 새 값 저장 시 Pages 배포 훅 호출 · GitHub rebuild-site 는 예비
- 훅 주소는 비밀값: deploy-api 가 Secrets 의 `PAGES_DEPLOY_HOOK` 을 Worker 에 넣음 (없을 때만 · 로그 비노출)
- deploy-api: apps/api · packages/shared · package-lock.json 미변경 머지는 건너뜀 (수동 실행은 항상 배포)

## 파일 계획
- apps/api/src/features/fx/daily.ts
- apps/api/src/features/fx/daily.test.ts
- apps/api/src/features/fx/store.ts
- apps/api/src/index.ts
- apps/api/src/env.ts
- apps/api/wrangler.jsonc
- .github/workflows/deploy-api.yml
- docs/domain/fx.md
- .agents/specs/0094-collect-retry/**

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)
- 배포 직후 예약 누락 재발 가능

## 검증 계획
- daily 단위 테스트
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`
- 운영 배포 기록 · 다음 수집 결과 확인

## 계획과 달라진 점
- 기록 없음
