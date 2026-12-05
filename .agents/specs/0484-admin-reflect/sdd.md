# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- origin/admin 에서 admin-0484-admin-reflect 브랜치 · 경로 단위로 develop 판을 덮어씀 (git checkout origin/develop -- <경로> · 커밋 cherry-pick 아님)
  - 덮어쓰기 전 그 경로를 지우고 가져와 develop 에 없는 옛 파일이 남지 않게
- 순서 (한 커밋 = 한 단계)
  1. 어드민 · 범용 패키지: apps/admin · packages/{shared,ui,edge,config}
  2. 문서 · 설정: docs/marketing · .agents (specs · scripts · checks.sh · protected.txt 등 통째 · 0484 문서는 유지) · .claude/settings.json · 루트 package.json · turbo.json · .gitignore · .changeset · .husky · .lintstagedrc.mjs · .jscpd.json
  3. 워크플로: .github/workflows/checks.yml · admin-e2e.yml (develop 판 · 어드민 e2e 는 E2E_APPS=admin)
  4. 지우기: apps/web · apps/api · storybook/ · 옛 HANDOFF.md · .tmp-r2.json
  5. lock: develop lock 을 먼저 두고 npm install --package-lock-only → 어드민 + 범용 패키지 라이브러리만 · 버전 비교 목록
- 확인: npm ci · 어드민 typecheck · lint · 단위 · 빌드 · e2e(E2E_APPS=admin) · 하네스 자체 테스트

## 대안 · 트레이드오프
- develop → admin fast-forward: 웹 · API 코드가 함께 나감 · 사용자 결정으로 금지
- 커밋 골라 cherry-pick: 11-30 뒤 커밋이 많고 웹 · 어드민이 섞인 커밋이 있어 빠뜨리기 쉬움 → 경로 단위 덮어쓰기
- develop lock 그대로: apps/web · api 항목이 남아 npm ci 가 맞지 않음

## 파일 계획
- apps/admin/** · packages/shared/** · packages/ui/** · packages/edge/** · packages/config/** (develop 판)
- docs/marketing/** · .agents/** · .claude/settings.json · package.json · turbo.json · .gitignore · .changeset/** · .husky/** · .lintstagedrc.mjs · .jscpd.json (develop 판)
- .github/workflows/checks.yml · .github/workflows/admin-e2e.yml (develop 판)
- 삭제: apps/web/** · apps/api/** · storybook/** · HANDOFF.md · .tmp-r2.json
- package-lock.json (어드민 전용으로 다시 만듦)
- 보호 파일 다수(.agents/** · 워크플로 · lock · .husky · packages/config 등) → harness-approved 라벨

## 계획 밖 변경 이유
- .agents 전체 · 워크플로 · 루트 설정: 작업서는 specs · protected.txt · settings.json 만 적었으나, 옛 admin 검사가 request.md 를 요구해 새 작업 문서로는 gate 가 실패함 · 어드민 e2e 워크플로도 develop 판이어야 E2E_APPS=admin 으로 어드민만 돎

## 위험
- 하네스 자체 테스트가 apps/web 경로를 가정: 대부분 임시 폴더 픽스처일 것 · 실패하면 목록으로 보고 (보호 파일이라 고치지 않음)
- checks.sh 의 storybook 단계: storybook/ 이 없으면 건너뜀 (조건 [ -d storybook ])
- 워크플로 중 apps/web · api 를 쓰는 것(release-web · deploy-api 등)은 main · 예약에서만 돎 · admin 브랜치에서 돌지 않음 확인
- lock 다시 만들 때 버전이 바뀜: 목록 보고 · 사용자 판단
- 어드민 빌드가 웹 · API 패키지를 참조: typecheck · build 로 잡음

## 검증 계획
- git diff --stat origin/develop -- <가져온 경로> = 0 · ls apps (admin 만)
- npm ci · npx turbo run typecheck lint test build --filter=@hav/admin...
- E2E_APPS=admin npm run -s test:e2e (로컬은 test 판단 · admin push 워크플로가 최종)
- node --test .agents/scripts/*.test.mjs
- lock 버전 비교(develop lock vs 새 lock 같은 이름 패키지 버전)
- gate (admin 대상 PR)

## 계획과 달라진 점
