# PRD: husky git 훅 (작업 0451 · Full)

> 순서 ① (② 코딩 규칙 · ③ 중복 경고 · ④ 스토리북은 다음 작업)

## 문제
- git 훅 도구 없음(husky · lint-staged · lefthook 없음 · .git/hooks 비어 있음)
- 검사는 CI gate 와 Claude Code 훅뿐 · 푸시 전 확인은 에이전트 기억에 기댐

## 목표
- 에이전트가 기억으로 지키던 검사를 git 훅이 기계적으로 대신 · 사람 커밋에도 같이 돎
- 최종 판정은 그대로 CI gate (AGENTS.md 규칙 1)

## 요구사항
- R1 설치: 루트 devDependencies `husky` · `lint-staged` · `"prepare": "husky"` · `.husky/` · worktree 에 node_modules 없으면 "npm install 하세요" 한 줄 내고 실패(조용히 넘어가지 않음)
- R2 커밋 전(목표 10초 안)
  - R2a 스테이징한 `*.{ts,tsx}` 만 ESLint · 파일 위치에 맞는 패키지 설정
  - R2b 비밀값 모양 막음: `ghp_` · `github_pat_` · `sk-ant-` · 긴 `sk-` · `AKIA` · `AIza` · 텔레그램 봇 토큰 · `BEGIN … PRIVATE KEY` · JWT · 테스트용 가짜 값은 표시 주석 또는 목록으로 예외
  - R2c 내 PC 경로 막음: `/Users/이름/` · `/home/이름/` · `C:\Users\` (사이트 경로 `features/home/` 같은 상대 경로는 걸리지 않음)
  - R2d `.env` · `.env.*`(`.env.example` 제외) · `.dev.vars` · `*.pem` 스테이징 막음
- R3 커밋 메시지: 첫 줄 허용 형식만(`작업 NNNN: …` · `운영 반영 YYYY-MM-DD (n): …` · `운영 v<버전>` · `Merge …` · `Revert "…"` · `되돌림: …` · `Bump …`) · 그 밖은 막고 허용 형식 안내 · `Co-Authored-By:` · `Generated with` 줄 막음
- R4 푸시 전(목표 2분 안): origin/develop 대비 바뀐 패키지만 typecheck · 단위 test · e2e · 빌드 없음 · 문서 · 작업 기록만 바뀐 푸시는 건너뜀 · 걸린 시간 기록
- R5 우회 막기: Claude Code PreToolUse Bash 훅에서 `git commit --no-verify` · `-n` · `git push --no-verify` · `HUSKY=0` 막음 · `.agents/protected.txt` 에 `.husky/**`
- R6 팀 규칙: team.md · rigs/hav/rig.template.yaml 의 builder · test 푸시 전 확인 줄을 "pre-commit · pre-push 훅이 함 · 실패하면 고치고 다시"로 · README 개발 명령에 한 줄

## 비목표
- ESLint 코딩 규칙 추가 · 중복 코드 경고 · 스토리북 · main 반영

## 애매한 곳
- 루프 Full 은 lead 판단
- 보호 파일(`package-lock.json` · `.agents/protected.txt` · `.agents/scripts/**` · `.claude/settings.json`) 변경이라 사람 harness-approved 필요
- 사용자 결정: main 반영 없음 · develop 머지까지

## 완료 기준
- 가짜 비밀값 · 내 PC 경로 · `.env` 스테이징 시 커밋 막힘
- 틀린 형식 · 서명 줄 있는 메시지 막힘 · 허용 형식 통과
- 정상 커밋 · 푸시 통과 · 커밋 전 · 푸시 전 걸린 시간 기록
- Claude Code 훅에서 `--no-verify` 막힘
- gate 통과(harness-approved 는 사용자)
