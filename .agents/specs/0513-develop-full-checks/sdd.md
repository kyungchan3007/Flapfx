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

## 파일 계획
- .github/workflows/develop-e2e.yml
- scripts/storybook.mjs
- .agents/scripts/storybook-select.mjs (보호)
- storybook/*/.storybook/preview.tsx
- storybook/*/stories/** (여러 폭이 필요한 스토리 나누기)
- docs/architecture.md (폭 표 · '폭마다 한 번' 규칙 갱신)
- .agents/specs/0513-develop-full-checks/**

## 계획 밖 변경 이유

## 위험
- 보호 파일(.github/workflows/**) → PR 에 사람 승인(harness-approved) 필요
- 하네스 테스트가 워크플로 줄을 읽음(e2e-args.test.mjs 의 test:e2e · --shard 줄) → e2e 잡 줄은 건드리지 않음
- 스토리북 전체가 PR 고른 범위보다 오래 걸림 → 병렬이라 전체 시간은 가장 긴 잡 · 머지 뒤 실제 시간을 재서 보고
- 이름이 바뀌면 이 워크플로 이름을 찾는 곳(어드민 작업실 · 동기화)이 있을 수 있음 → builder 가 저장소에서 "develop 전체 e2e" 쓰는 곳 확인 · 있으면 이름 유지

- 폭 루프를 없애면 폭에 따라 결과가 달라지던 확인이 조용히 사라질 수 있음 → 대조표로 막음 · 애매하면 남기는 쪽
- .husky/pre-push 가 storybook/ 만 바뀐 푸시를 건너뜀 → 이번 PR 은 CI 로만 확인

## 검증 계획
- builder: 워크플로 고침 · actionlint 가 있으면 돌림 · 푸시
- builder: 실행기 · preview 바꿈 · test: 스토리 나누기 · 대조표 · 전 · 뒤 실행 수와 시간
- test: 워크플로 줄을 읽는 하네스 테스트(e2e-args.test.mjs)가 그대로 통과하는지만 로컬 확인 (새 테스트 없음 · 설정 파일)
- CI: PR gate · 머지 뒤 develop push 실행 한 번 성공 · 잡별 시간 기록

## 허점
-
