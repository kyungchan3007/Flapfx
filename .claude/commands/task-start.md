---
description: 새 작업 하나 시작 (작업 번호 · 작업 폴더 · 작업서)
argument-hint: <작업 이름> [--full]
---

AGENTS.md "작업 루프"대로 새 작업을 시작한다. 작업 이름: $ARGUMENTS

1. 다음 작업 번호: `.agents/specs/` 와 `git branch -a` 의 `task/NNNN` 중 가장 큰 번호 + 1
2. 메인 폴더 브랜치는 바꾸지 않고 origin/develop 에서 작업 폴더를 딴다
   - `git fetch origin develop && git worktree add -b task/NNNN-이름 .tmp/wt-NNNN origin/develop`
   - 그 폴더에서 `npm ci` (어드민 작업은 브랜치 `admin-NNNN-이름`)
3. 그 폴더에서 `npm run spec:new -- 이름` (경계 · 계약이 바뀌면 `--full`)
4. 작업 번호 · 브랜치 · 작업 폴더 · 작업서 경로를 알린다
