# 요청 원문 (0451 · husky git 훅)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261203112532-1ee2149e4a06df66 · .tmp/husky/task.md · 12-03 11:25)

## 작업서 (작업 0451): husky git 훅 · 커밋 전 · 커밋 메시지 · 푸시 전 자동 검사

## 요청 원문
- "그리고 CI과정에서 우리 혹시 허스키 쓰고 있나"
- "깃 훅을 써서 굳이 에이전트가 관여 안해도 되는거면 난 그렇게 하고 싶거든? 어떄 전략을 좀 봐봐"
- "허스키에 그거도 넣을수 있나" · "코딩 규칙"
- "좋아 그리고 이제 적용하게 되면 이게 경고를 준다고 햇잖아 공통으로 뺼지 안뺼지는 그거 다 이슈에 남겨줘야 하거든 … 그래서 작업은 하지말고 순서를 좀 정해서 지금 하나 하고 메인으로 머지할거거든"
- "해 · 넘기고 메인으로는 넘기지마"

## 순서 (이 작업은 ①)
- ① husky 기본 훅 ← 이 작업
- ② 코딩 규칙 검사(ESLint · 경로) · ③ 중복 코드 경고 → 이슈 댓글 · ④ 스토리북(#550) 은 다음 작업 (이번 범위 아님)
- main 반영 하지 않음 (사용자 지시) · develop 머지까지

## 루프
- Full 권장(하네스 · 의존성 · 보호 파일 · 팀 규칙 바뀜) · 최종은 lead 판단
- 보호 파일 바뀜: `package-lock.json` · `.agents/protected.txt` · `.agents/scripts/**` · `.claude/settings.json` → PR 올리면 claude-desktop 에 알림(사용자 harness-approved)
- PR 라벨: `enhancement`

## 배경
- 지금 git 훅 도구 없음(husky · lint-staged · lefthook 없음 · .git/hooks 비어 있음) · 검사는 CI gate 와 Claude Code 훅뿐
- 에이전트가 기억으로 지키던 것(푸시 전 타입 검사 · lint · 커밋 형식 · 서명 줄 금지 · 비밀값 · 내 PC 경로)을 git 훅이 기계적으로 대신 · 사람 커밋에도 같이 돎
- 최종 판정은 그대로 CI gate (AGENTS.md 규칙 1)

## 할 일
### 1. 설치
- `husky` · `lint-staged` devDependencies (루트) · `"prepare": "husky"` · `.husky/` 폴더
- worktree 마다 같은 훅이 돎(core.hooksPath) · 그 worktree 에 node_modules 가 없으면 "npm install 하세요" 한 줄 내고 멈춤(조용히 넘어가지 않음)

### 2. 커밋 전 `.husky/pre-commit` (목표 10초 안)
- lint-staged: 스테이징한 `*.{ts,tsx}` 만 ESLint (패키지마다 설정이 다름: apps/web Next 설정 · 나머지 packages/config · 파일 위치 기준으로 맞는 설정이 걸리게)
- 커밋 전 검사 스크립트(예: `.agents/scripts/precommit-scan.mjs` · 스테이징한 파일만):
  - 비밀값 모양: `ghp_` · `github_pat_` · `sk-ant-` · `sk-` 긴 값 · `AKIA` · `AIza` · 텔레그램 봇 토큰(`숫자:AA…`) · `BEGIN … PRIVATE KEY` · JWT(`eyJ…\.…\.`) → 막음 (테스트 파일의 가짜 값 예외는 표시 주석 또는 목록으로 · 지금 journal.test.ts · activity.test.ts)
  - 내 PC 경로 `/Users/` · `/home/` · `C:\Users` → 막음 (12-03 공개 저장소 정리 재발 방지)
  - `.env` · `.env.*`(`.env.example` 제외) · `.dev.vars` · `*.pem` 스테이징 → 막음
- 단위 테스트 추가(`.agents/scripts/*.test.mjs`)

### 3. 커밋 메시지 `.husky/commit-msg`
- 첫 줄 허용 형식(최근 기록 기준):
  - `작업 NNNN: …` (`작업 NNNN: 패치(버그|보안): …` 포함)
  - `운영 반영 YYYY-MM-DD (n): …` · `운영 v<버전>`
  - `Merge …` · `Revert "…"` · `되돌림: …` · dependabot `Bump …`
  - 그 밖은 막고 허용 형식을 안내
- `Co-Authored-By:` · `Generated with` 줄 → 막음 (서명 줄 금지 규칙)

### 4. 푸시 전 `.husky/pre-push` (목표 2분 안 · 넘으면 범위 줄이고 기록)
- origin/develop 대비 바뀐 패키지만 `typecheck` · 단위 `test` (turbo `--filter=...[origin/develop]` 등 · 캐시)
- e2e · 빌드는 넣지 않음(CI)
- 문서 · 작업 기록만 바뀐 푸시는 건너뜀
- 실제 걸린 시간 기록(plan.md)

### 5. 우회 막기 · 훅 보호
- Claude Code 훅(`.agents/scripts/e2e-guard.mjs` 처럼 PreToolUse Bash)에 `git commit … --no-verify` · `-n` · `git push --no-verify` · `HUSKY=0` 막기 (사람은 터미널에서 그대로 가능)
- `.agents/protected.txt` 에 `.husky/**` 추가

### 6. 팀 규칙 · 문서
- `.agents/orchestration/team.md`: builder "푸시 전 타입 검사 · 바꾼 파일 lint" · test "푸시 전 단위 · typecheck · lint" 줄을 "pre-push · pre-commit 훅이 함 · 실패하면 고치고 다시"로 · 바꾼 spec 로컬 e2e 는 그대로 test
- `rigs/hav/rig.template.yaml` 에 같은 내용이 있으면 맞춤
- README 개발 명령 쪽에 훅 한 줄(있으면)

## 확인 (test)
- 가짜 비밀값 · `/Users/x` 경로 · `.env` 를 스테이징하면 커밋이 막힘
- 형식이 틀린 메시지 · 서명 줄 있는 메시지가 막힘 · 허용 형식은 통과
- 정상 커밋 · 푸시는 통과 · 걸린 시간(커밋 전 · 푸시 전) 기록
- `--no-verify` 가 Claude Code 훅에서 막힘
- gate 통과

## 반영
- develop PR "작업 NNNN: husky git 훅" · 라벨 enhancement · 본문 짧은 명사형 불릿 · 서명 줄 금지
- 보호 파일이라 PR 올리면 claude-desktop 에 알림 → 사용자 harness-approved → gate 통과 → claude-desktop 이 develop 머지
- main 반영 없음

