# SDD — 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `.husky/pre-commit`: node_modules 확인 → `npx lint-staged` → `node .agents/scripts/precommit-scan.mjs`
- lint-staged 설정(루트 package.json 또는 `.lintstagedrc.mjs`): `*.{ts,tsx}` 를 파일이 속한 워크스페이스로 묶어 그 폴더에서 `eslint` (apps/web Next 설정 · 그 밖은 각 패키지 설정)
- `precommit-scan.mjs`: `git diff --cached --name-only --diff-filter=ACMR` 의 파일 내용(스테이징된 내용 · `git show :path`)만 검사 · 순수 함수(scan(text, path) · blockedFile(path))로 나눠 단위 테스트
  - 경로: 앞이 줄 처음 · 공백 · 따옴표 · 백틱 · 괄호 · `=` 인 `/Users/<이름>/` · `/home/<이름>/` · `C:\Users\` 만 (상대 경로 `features/home/x` 는 통과)
  - 가짜 값 예외: 줄 끝 표시 주석(예: `// precommit-allow: 테스트용 가짜 값`) · 지금 activity.test.ts · ask.test.ts · packages/shared contracts/activity.ts(검출 정규식 자체)
- `.husky/commit-msg`: `node .agents/scripts/commit-msg-check.mjs "$1"` · 순수 함수 checkMessage(text) 단위 테스트
- `.husky/pre-push`: 바뀐 파일이 문서 · `.agents/specs/**` · TASKS.md 뿐이면 건너뜀 · 아니면 `turbo run typecheck test --filter=...[origin/develop]` · 걸린 시간 출력
- 우회 막기: 기존 `e2e-guard.mjs` 와 같은 PreToolUse Bash 훅에 새 검사(또는 새 스크립트 `hook-bypass-guard.mjs` 를 settings.json 에 추가)

## 대안 · 트레이드오프
- lefthook: 바이너리 의존 · 작업서가 husky 지정 → husky
- 푸시 전에 lint 전체: 커밋 전 lint-staged 로 이미 바꾼 파일을 봄 → 푸시 전은 typecheck · test 만

## 파일 계획
- package.json
- package-lock.json
- .husky/**
- .lintstagedrc.mjs
- .agents/scripts/precommit-scan.mjs
- .agents/scripts/precommit-scan.test.mjs
- .agents/scripts/commit-msg-check.mjs
- .agents/scripts/commit-msg-check.test.mjs
- .agents/scripts/hook-bypass-guard.mjs
- .agents/scripts/e2e-guard.mjs
- .agents/scripts/harness.test.mjs
- .agents/protected.txt
- .claude/settings.json
- .agents/orchestration/team.md
- rigs/hav/rig.template.yaml
- README.md
- apps/api/src/features/activity/activity.test.ts
- apps/api/src/features/geo/sync/ask.test.ts
- packages/shared/src/contracts/activity.ts
- .agents/specs/0451-husky-hooks/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 위험
- 남는 틈: `git config core.hooksPath` 를 직접 바꾸는 명령은 우회 차단에 걸리지 않음(-c 형태만 막음) · 저장소 공용 설정이라 바꾸면 모든 worktree 훅이 꺼짐 · 다음 작업 ②에서 막기 검토
- 훅이 너무 느리면 사람이 `--no-verify` 로 습관 우회 → 목표 시간 넘으면 범위 줄임
- 경로 · 비밀값 오탐으로 정상 커밋이 막힘 → 지금 저장소 전체에 scan 을 돌려 0건 확인 뒤 켬
- 기존 커밋 메시지 형식 누락 → 최근 200개 메시지로 checkMessage 를 돌려 걸리는 것 확인

## 검증 계획
- test: request.md "확인" 항목 · 단위(precommit-scan · commit-msg-check) · 저장소 전체 scan 0건 · 최근 메시지 통과 · 걸린 시간 · gate

## 계획과 달라진 점
- `prepare` 는 `husky && git config core.hooksPath .husky` · husky 기본값(`.husky/_`)은 npm install 때 만들어져, 설치하지 않은 worktree 에서는 훅이 조용히 빠짐(R1 위반) → 커밋된 `.husky/` 를 git 이 바로 실행
- lint-staged 는 16 판(17 은 Node 22.22.1 이상 · 지금 22.18)
- lint-staged 는 워크스페이스별 `npm exec -w <폴더> -- eslint`
- 커밋 전 lint-staged 는 `--no-stash --no-hide-partially-staged` (stash 는 worktree 공용이라 쓰지 않음 · --fix 없음 · 일부만 스테이징한 파일은 작업 파일 내용으로 lint)
- 내 PC 경로에서 `me`(예시 자리) · `runner`(CI 기계)는 통과
- `.lintstagedrc.mjs` 도 보호 파일에 더함 · `e2e-guard.mjs` 는 `segments` 내보내기만
- `packages/shared/src/contracts/activity.ts` · `harness.test.mjs` 는 걸리는 줄이 없어 바꾸지 않음 · README 는 개발 명령 절이 없어 바꾸지 않음
- 걸린 시간(구현 때 한 번): 커밋 전 약 2초(파일 2개) · 푸시 전 약 13초(전 패키지 · 캐시 없음)
