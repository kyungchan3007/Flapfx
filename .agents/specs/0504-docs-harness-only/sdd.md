# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 판정 흐름 조사: checks.sh --plan → prep 출력 → checks.yml 작업별 if

## 접근
- quiet-paths.mjs: 루트 설정 파일 목록(정확한 이름) 추가 · isQuietPath 가 그 이름도 참
- checks.sh --plan: 새 출력 `code` (PR · develop 대상에서 바뀐 파일이 모두 조용하고 apps/api/data/ · storybook/ 가 없으면 0, 아니면 1 · 판정 못하면 1)
  - 판정은 quiet-paths.mjs 를 쓰는 작은 함수(새 파일 또는 e2e-needed.mjs 옆)로 · 셸에 경로 규칙을 다시 적지 않음
- checks.yml: prep 출력에 code · typecheck · lint · test 의 if 에 `needs.prep.outputs.code != '0'` (typecheck · lint 는 needs: prep 추가) · harness 는 그대로
- 일 나눔: test 가 하네스 테스트 먼저(구현 전 실패) · builder 가 구현 · lead 가 prd · sdd · PR · 리뷰 요청
- 작업 폴더를 자리마다 따로: test .tmp/wt-0504-test · builder .tmp/wt-0504-builder (같은 브랜치 · 푸시 전 pull --rebase)

## 파일 계획
- .agents/scripts/quiet-paths.mjs
- .agents/scripts/e2e-needed.mjs 또는 새 판정 파일 .agents/scripts/code-needed.mjs
- .agents/checks.sh
- .github/workflows/checks.yml
- .agents/scripts/harness.test.mjs (또는 새 *.test.mjs · package.json test:harness 목록)
- package.json (새 테스트 파일을 test:harness 에 넣을 때만)
- .agents/specs/0504-docs-harness-only/**

## 계획 밖 변경 이유

## 위험
- 보호 파일(.agents/scripts · checks.sh · .github/workflows) 변경 → PR 에 사람 승인 라벨 필요 · 팀은 달지 않음
- typecheck · lint 에 needs: prep 를 더하면 시작이 prep 만큼 늦음 (수 초) → 받아들임
- 잘못 판정해 코드 PR 이 검사를 건너뜀 → 조용한 경로는 기존 목록 + 정확한 세 이름만 · 판정 못하면 1(돌림)
- quiet-paths 는 e2e 판정에도 쓰여 .gitignore 만 바뀐 PR 의 e2e 가 none 이 됨 → 의도한 동작

## 검증 계획
- 하네스 테스트(test 로컬 · 바꾼 테스트 파일만)
- PR 검사: 이 PR 은 code=1 (워크플로 변경) · 다음 문서 PR 에서 typecheck · lint · test 가 skipped 인지 확인
- rev-review 리뷰 꼭 고침 0건

## 허점
-
