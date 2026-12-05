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
- 워크플로 통째 · docs 통째 · rigs · scripts · AGENTS.md · CLAUDE.md · README.md: 하네스 자체 테스트가 이 파일들의 develop 판을 검사함 (API 주소 /v1 · 중복 보고 · 변경 기록 한국어 · 팀 규칙) · admin push 로 도는 워크플로는 admin-e2e 하나뿐 (나머지는 main · develop push · 예약 · 수동)
- .claude/launch.json 삭제: develop 은 git 에서 뺀 로컬 파일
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
- 1단계 설치 때 옛 apps/web 의 @hav/ui 선언이 맞지 않아 설치 동안만 apps/web · api 를 작업 폴더에서 뺌 (커밋 순서 그대로)
- 1단계 커밋은 .husky 를 가져오기 전이라 git 훅 없이 들어감 · 수동 검사(npm ci · 타입 검사 · lint · 단위 · 빌드)가 근거
- lock: npm 이 지운 apps/web · api 를 빈 항목으로 남겨 두 항목 직접 삭제 · 763 → 622 항목 · 버전 변화 0
- 하네스 자체 테스트 7건이 apps/web 을 전제해 실패 → develop 에서 0485(PR #636)로 고친 뒤 .agents 를 다시 가져옴 · 웹 검사 5건은 건너뜀 · R1 2건은 admin · ui 로 돎
- shared 계약 테스트가 지운 API 폴더의 항공권 고정 자료를 가져와 타입 검사 · 단위 실패 → develop 에서 0486(PR #638)으로 공통 패키지에 옮긴 뒤 packages 를 다시 가져옴
- 로컬 작업 폴더가 저장소 안(.tmp)이라 지운 파일을 바깥 저장소에서 찾아 단위가 거짓으로 통과함 · CI gate 가 근거
- PR 의 Workers 빌드(agents-auto-web · 운영 사이트 워커)는 apps/web 이 없어 실패 · 필수 검사 아님
