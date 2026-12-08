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

## 파일 계획
- .github/workflows/develop-e2e.yml
- .agents/specs/0513-develop-full-checks/**

## 계획 밖 변경 이유

## 위험
- 보호 파일(.github/workflows/**) → PR 에 사람 승인(harness-approved) 필요
- 하네스 테스트가 워크플로 줄을 읽음(e2e-args.test.mjs 의 test:e2e · --shard 줄) → e2e 잡 줄은 건드리지 않음
- 스토리북 전체가 PR 고른 범위보다 오래 걸림 → 병렬이라 전체 시간은 가장 긴 잡 · 머지 뒤 실제 시간을 재서 보고
- 이름이 바뀌면 이 워크플로 이름을 찾는 곳(어드민 작업실 · 동기화)이 있을 수 있음 → builder 가 저장소에서 "develop 전체 e2e" 쓰는 곳 확인 · 있으면 이름 유지

## 검증 계획
- builder: 워크플로 고침 · actionlint 가 있으면 돌림 · 푸시
- test: 워크플로 줄을 읽는 하네스 테스트(e2e-args.test.mjs)가 그대로 통과하는지만 로컬 확인 (새 테스트 없음 · 설정 파일)
- CI: PR gate · 머지 뒤 develop push 실행 한 번 성공 · 잡별 시간 기록

## 허점
-
