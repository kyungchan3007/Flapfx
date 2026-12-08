# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `.github/workflows/develop-e2e.yml` 에 잡 셋을 더함 (e2e 조각 · merge 와 needs 없이 나란히)
  - `storybook-full`: ui · web 층 전체 · checks.yml 의 스토리북 잡과 같은 준비(storybook/package-lock 캐시 · 브라우저 설치) · 층 고르기 대신 `PLAN_LAYERS="ui web"` 처럼 전체를 넘김 (checks.sh --step storybook 재사용)
  - `unit-full`: `npx turbo run test` (--affected · --filter 없이)
  - `static-full`: `npx turbo run typecheck lint` (전체)
- 알림: 지금 merge 잡 끝의 텔레그램 단계를 별도 `notify` 잡으로 옮기지 않고, 새 잡마다 실패 시 짧은 알림(잡 이름 + 실행 주소) · 비밀값은 env 로만
  - e2e 실패 문구(e2e-failures.mjs)는 그대로
- 워크플로 이름은 "develop 전체 검사"로 바꿈 · 맨 위 주석에 작업 0513
- concurrency 그룹은 그대로 (새 push 가 오면 이전 실행 취소)

### 스토리북 폭 반복 줄이기 (12-08 보탬)
- 지금: `scripts/storybook.mjs` 가 층 × 폭(`.agents/scripts/storybook-select.mjs` WIDTHS)마다 vitest 를 새로 띄움 · 폭은 `VITE_STORY_WIDTH` → 각 층 preview 의 initialGlobals
- 바꿈: 폭 루프를 없애고 층마다 한 번만 띄움 · 스토리가 폭을 스스로 정함
  - 폭을 정한 스토리(`globals: at(…)` · `custom(…)`): 그대로 그 폭 한 번
  - 폭과 상관없는 스토리: preview 기본 폭 하나(층별 대표 폭 · 휴대폰 390 또는 ui 375)
  - 여러 폭이 필요한 스토리: 경계 폭마다 스토리를 나눠 `at()` 으로 고정 (e2e 기준과 같게 경계 폭만)
- 대조표: 바꾸기 전 실행 목록(층 × 폭 × 스토리 · vitest json 보고서)과 뒤 목록을 스크립트로 비교 · "폭에 따라 결과가 달라지는 확인"이 빠지지 않았는지 test 가 판정 · 표는 .tmp 에 두고 요약만 PR 본문
- WIDTHS 는 storybook-select.mjs 에서 층 고르기에만 남기거나 정리 (보호 파일 · 사람 승인)

### 반복으로 돌지 않게 (12-08 보탬 2)
- PR 스토리북 고르기: 층 대신 스토리 단위 · vitest 의 바뀐 파일 연결 고르기(`vitest related <바뀐 파일>` 또는 `--changed <기준>`)를 스토리북 project 에 씀
  - 층 전체로 넓히는 파일 목록(preview · .storybook/** · 전역 css · 토큰 · 글꼴 · _play 공용 · mocks)은 storybook-select.mjs 에 한곳으로
- 라벨 이벤트: checks.yml 의 pull_request types 에서 labeled · unlabeled 일 때는 prep(보호 파일 승인 확인)만 돌고, 같은 head 커밋의 앞선 실행 결과(잡별 성공)를 gh api 로 읽어 gate 가 재사용 · 앞선 실행이 없거나 실패면 그때만 전체
- 같은 커밋 재사용: 잡마다 시작 전에 같은 head sha · 같은 잡 이름의 성공 기록이 있으면 건너뜀 표시(성공으로 판정) · 재실행은 GitHub 의 "실패한 잡만 다시"를 씀
- 판정 규칙이 바뀌므로 verdict.md 의 gate 설명 한 줄 갱신

## 파일 계획
- .github/workflows/develop-e2e.yml
- .github/workflows/checks.yml (보호 · 라벨 이벤트 · 같은 커밋 재사용)
- .agents/checks.sh (보호 · 스토리북 고르기 인자)
- .agents/orchestration/verdict.md
- scripts/storybook.mjs
- .agents/scripts/storybook-select.mjs (보호)
- .agents/scripts/reuse-jobs.mjs (보호 · 새 파일 · 같은 커밋 재사용 판정)
- storybook/*/.storybook/preview.tsx
- storybook/*/stories/** (여러 폭이 필요한 스토리 나누기)
- docs/architecture.md (폭 표 · '폭마다 한 번' 규칙 갱신)
- storybook/vitest.config.ts · storybook/web/stories/calc/** · shell/scroll-stable · prices/route (0514 에서 옮겨 옴)
- .agents/specs/0514-storybook-ci-fix/** (0514 문서 · 커밋 그대로 옮김)
- .agents/specs/0513-develop-full-checks/**

## 계획 밖 변경 이유
- .agents/scripts/reuse-jobs.test.mjs · storybook-select.test.mjs (보호): 재사용 · 연결 고르기가 틀리면 실패한 커밋이 통과로 보이거나 회귀가 지나가 검사를 더함
- storybook/web/stories 의 scroll-stable · flights · chips-motion · calc-total: 층 전체를 한 번에 돌 때 실패하던 확인의 준비 · 기다림 보정 (확인하는 조건은 그대로)

### 진행 방식 (12-08 보탬 3)
- 0514(PR #693 닫음)의 커밋을 이 브랜치로 옮김 · 깨진 스토리 고침은 이 PR 의 CI 로 판정
- 중간 푸시는 PR 없이 브랜치에만 (checks.yml 은 pull_request 계기라 CI 안 돎) · PR 은 마무리 때 한 번 열어 CI 한 번
- side-fly 2건은 0511 이 메뉴 목록에 data-scroll-ok 를 붙여 생긴 것 · 0511 브랜치에서 이미 고침(8d271a9f) · 이 PR 에서는 develop 기준 통과만 확인

## 위험
- 보호 파일(.github/workflows/**) → PR 에 사람 승인(harness-approved) 필요
- 하네스 테스트가 워크플로 줄을 읽음(e2e-args.test.mjs 의 test:e2e · --shard 줄) → e2e 잡 줄은 건드리지 않음
- 스토리북 전체가 PR 고른 범위보다 오래 걸림 → 병렬이라 전체 시간은 가장 긴 잡 · 머지 뒤 실제 시간을 재서 보고
- 이름이 바뀌면 이 워크플로 이름을 찾는 곳(어드민 작업실 · 동기화)이 있을 수 있음 → builder 가 저장소에서 "develop 전체 e2e" 쓰는 곳 확인 · 있으면 이름 유지

- 폭 루프를 없애면 폭에 따라 결과가 달라지던 확인이 조용히 사라질 수 있음 → 대조표로 막음 · 애매하면 남기는 쪽
- .husky/pre-push 가 storybook/ 만 바뀐 푸시를 건너뜀 → 이번 PR 은 CI 로만 확인

- 결과 재사용이 잘못되면 실패한 커밋이 통과로 보일 수 있음 → 재사용은 같은 head sha · 같은 잡 이름 · conclusion=success 만 · 보호 파일 승인(prep)은 늘 새로 확인
- 연결 고르기가 빠뜨리면 스토리 회귀가 PR 을 지나감 → develop 머지 때 전체 한 번이 안전망
- 이 작업이 바꾸는 파일 대부분이 보호 파일 → PR 에 바꾼 보호 파일 목록과 이유

## 검증 계획
- builder: 워크플로 고침 · actionlint 가 있으면 돌림 · 푸시
- builder: 실행기 · preview 바꿈 · test: 스토리 나누기 · 대조표 · 전 · 뒤 실행 수와 시간
- test: 워크플로 줄을 읽는 하네스 테스트(e2e-args.test.mjs)가 그대로 통과하는지만 로컬 확인 (새 테스트 없음 · 설정 파일)
- CI: PR gate · 머지 뒤 develop push 실행 한 번 성공 · 잡별 시간 기록

## 허점
- 같은 커밋 재사용은 develop 대상 PR 만 · main 대상 PR 과 main 푸시는 늘 전부
- (막음) design 상태로 통과한 test · build-e2e 가 라벨을 뗀 뒤 재사용되던 틈 → 작업의 '디자인 판정값' 단계 이름이 지금 값과 같을 때만 재사용 · 확인 못 하면 다시 돎
- 같은 커밋이면 develop 이 앞서 나가도 앞선 결과를 씀 → develop 머지 때 전체 검사가 안전망
