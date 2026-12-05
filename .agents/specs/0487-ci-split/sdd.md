# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- checks.sh 를 세 방식으로
  - 인자 없음: 지금과 똑같이 전부 차례로 (로컬)
  - --plan: 작업 기록 · 보호 파일 검사 + 판정 값 계산 · key=value 로 출력 (GITHUB_OUTPUT 이 있으면 거기에도)
    - 값: mode · design · long · skip_e2e · e2e_apps · layers · spec_ok · pre_ok
    - 판정 스크립트(loop-mode · design-pr · e2e-select · storybook-select)는 설치 패키지를 쓰지 않음
  - --step <이름>: typecheck · lint · test · build-e2e · storybook · harness 중 하나만
    - 판정 값은 환경 변수(PLAN_*)로 받음 · 없으면 스스로 계산 (로컬에서 단계 하나만 돌릴 때)
    - 끝에 지금과 같은 결과 줄 (작업마다 로그 확인 가능)
  - 검사 함수(run · blocking_run · nonblocking_run)와 각 단계 본문은 한 곳 · 인자 없음은 단계를 차례로 부름
- checks.yml
  - prep: checkout(fetch-depth 0) · setup-node · npm ci 없음 · main 푸시 승인 확인 · checks.sh --plan · outputs
  - typecheck · lint · harness: needs 없음 · npm ci(캐시) · --step
  - test: needs prep (design 값)
  - build-e2e: needs prep · if pre_ok && long
  - storybook: needs prep · if pre_ok && layers 있음 · storybook/ 따로 설치
  - gate: needs 전부 · if always() · needs 결과에 failure · cancelled 가 있으면 실패 · skipped 는 통과
  - 라벨 이벤트 조건(harness-approved 만)은 모든 작업에 같게 · ALLOW_PROTECTED 는 prep 에만
- 하네스 모래판 테스트(가짜 도구로 checks.sh 를 돌림)를 새 인자에 맞게 고치고 --plan · --step 경우를 더함

## 대안 · 트레이드오프
- 작업마다 검사 명령을 checks.yml 에 직접: 로컬과 CI 가 어긋남 → checks.sh 한 곳
- 작업 하나 안에서 병렬: PR 화면에 따로 보이지 않음
- 비용: 작업마다 npm ci (npm 캐시) · 필요하면 node_modules 를 lock 기준 캐시

## 파일 계획
- .agents/checks.sh (--plan · --step)
- .github/workflows/checks.yml (일곱 작업 + gate)
- .agents/scripts/harness.test.mjs (모래판 테스트)
- .agents/specs/0487-ci-split/**
- 보호 파일 셋 → harness-approved 라벨

## 계획 밖 변경 이유

## 위험
- 인자 없는 동작이 바뀜: 모래판 테스트로 지금 결과와 비교
- gate 가 건너뜀을 실패로 봄 · 실패를 통과로 봄: needs 결과 판정을 이 PR 의 CI 로 확인 (건너뛴 작업 있는 상태)
- 라벨 이벤트 때 일부 작업만 돌아 gate 판정이 어긋남: 모든 작업에 같은 조건
- 판정 스크립트가 설치 패키지를 쓰면 prep 실패: prep 에 npm ci 없이 돌려 확인
- 필수 검사 이름: gate 그대로 · 다른 작업 이름은 필수 아님
- 로컬 e2e 훅(e2e-guard)이 --step build-e2e 를 막음: 로컬은 인자 없음 그대로 · 막히면 보고

## 검증 계획
- node --test .agents/scripts/harness.test.mjs (모래판 · 새 경우)
- 로컬: bash .agents/checks.sh --plan 출력 · --step typecheck (test 판단)
- 이 PR CI: 작업이 따로 보임 · 건너뛴 작업 있는데 gate 통과 · 라벨 뒤 gate 통과
- 실패 경우: 보호 파일 라벨 전 prep 실패 → gate 실패 · build-e2e 건너뜀 확인

## 계획과 달라진 점
- 판정 값에 story(부품 검증 해당 여부 · PLAN_STORY) 추가
- typecheck · lint · harness 단계는 작업 기록 · 보호 파일을 다시 검사하지 않음 (prep 이 FAIL 을 냄)
- 단계 결과 줄은 "단계 X 만 (완료 판정은 gate)" · gate 작업 끝 줄이 "ALL PASS — 완료라고 말해도 됨"
- 디자인 PR 실패 수는 test · build-e2e 작업이 각자 냄 (합계 없음)
- permissions 는 워크플로 전체로 올림
- gate 로그 읽는 방법이 달라짐: 검사 결과는 작업별 로그 · gate 로그는 작업 결과 목록 → 규칙 문서(verdict.md · team.md)는 claude-desktop 에 알림
  - 머지 뒤 verdict.md 반영: 작업별 로그 안내 한 줄 · 부품 검증은 storybook 작업에서 · team.md 는 verdict.md 를 가리켜 그대로
