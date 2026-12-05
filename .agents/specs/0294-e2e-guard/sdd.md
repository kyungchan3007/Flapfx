# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 새 훅 e2e-guard.mjs: Bash 명령을 읽어 e2e 실행 여부 · 지정 spec 판정
- 범위 계산은 명령이 실행되는 작업 폴더 기준(첫 `cd` · 세션 cwd → git 최상위): origin/develop 갈림점부터 바뀐 파일 + 그 폴더 `.agents/e2e-map.json` 으로 `selectE2e(target: develop)`
- 흔한 실행 모양(npx · pnpm exec · node_modules/.bin · npm/pnpm/yarn run · turbo · npm -w) 인식
- .claude/settings.json PreToolUse(Bash)에 연결 · team.md test 절에 한 줄

## 파일 계획
- .agents/scripts/e2e-guard.mjs: 새 훅(명령 읽기 · 범위 계산 · 판정)
- .claude/settings.json: PreToolUse(Bash)에 훅 연결
- .agents/scripts/harness.test.mjs: 훅 판정 테스트
- .agents/orchestration/team.md: test 절에 훅 안내 한 줄
- .agents/specs/0294-e2e-guard/**

## 위험
- 스크립트 파일 안 실행 등 다른 모양으로 감싸면 우회 가능
- 훅 설정은 세션 시작 때 읽혀 이미 떠 있는 팀 자리는 다시 열어야 적용

## 검증 계획
- harness.test.mjs: 전체 실행 · 목록 밖 spec · 걸러내기 인자 · Full checks.sh 차단, 목록 안 spec · --last-failed · Quick checks.sh · 단위 · e2e 아닌 명령 통과
- CI gate PASS

## 계획과 달라진 점
- 기록 없음
