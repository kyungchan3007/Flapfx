---
name: hav-task-loop
description: 이 저장소에서 작업 하나(기능 · 수정 · 화면 변경)를 시작부터 develop 머지까지 진행할 때 씀. 작업 번호 · 작업서(prd · sdd) · 작업 폴더 · 브랜치 · 게이트 · PR · 머지 · 미리보기 보고 순서를 지키게 함.
---

# 작업 하나 끝까지

## 1. 시작
- 다음 작업 번호: `.agents/specs/` 와 `git branch -a` 의 `task/NNNN` 중 가장 큰 번호 + 1
- 작업 폴더 · 브랜치는 origin/develop 에서 따고, 메인 폴더 브랜치는 바꾸지 않음
  ```bash
  git fetch origin develop
  git worktree add -b task/NNNN-이름 .tmp/wt-NNNN origin/develop
  cd .tmp/wt-NNNN && npm ci
  ```
  - 어드민 작업은 브랜치 이름 `admin-NNNN-이름`
- 작업서 틀: `npm run spec:new -- 이름` (경계 · 계약이 바뀌면 `--full`)

## 2. 작업서
- 고르기: 파일 10개 이하 · 계약 그대로면 Quick (prd · sdd) · 아니면 Full (+ trace)
- prd: 문제 · 목표, 애매한 곳(확인됨 / 가정), 완료 기준
- sdd: 접근, 파일 계획, 위험, 검증 계획, 허점
  - 파일 계획 밖을 바꾸면 "계획 밖 변경 이유"에 한 줄
- 화면 작업은 접근성 항목(대비 · 이름 · 키보드 · 모션 멈춤 · 대체 글)을 완료 기준에 넣음
- 사용자 말을 그대로 옮기지 않고 자기 말로 씀

## 3. 구현 · 커밋
- 한 커밋 = 한 단계 · 커밋 메시지는 `작업 NNNN: 무엇` (한국어)
- 테스트를 먼저 쓰는 경우 `작업 NNNN: 테스트 먼저: …` 커밋을 따로 둠
- 서명 줄(Co-Authored-By 등)을 넣지 않음
- `.agents/protected.txt` 의 보호 파일은 사람 승인 없이 바꾸지 않음
- 운영 화면의 기능 · 디자인이 바뀌면 `.changeset/*.md` 하나 (`"@hav/web": minor | patch` + 방문자가 읽을 한 줄)
- git 훅(typecheck · lint · 단위)을 `--no-verify` 로 건너뛰지 않음

## 4. 확인
- 로컬: 훅이 도는 것 + 이 작업에서 새로 쓰거나 고친 e2e spec 만
- 로컬 전체 e2e · 전체 게이트는 돌리지 않음 (CI 가 봄)
- 완료 = PR 최신 커밋의 CI gate 통과 (`.agents/orchestration/verdict.md`)

## 5. PR · 머지
- PR 은 base develop · 제목 · 본문 · 라벨은 [hav-issue-pr](../hav-issue-pr/SKILL.md)
- 리뷰의 "꼭 고침"은 고치거나 사용자에게 물음 · 스스로 "권함"으로 낮추지 않음
- gate 통과 + 꼭 고침 0건이면 `gh pr merge --rebase` (버전 등급 PR 은 사용자 확인 뒤)
- 머지 뒤 PR 토큰 기록: [hav-pr-tokens](../hav-pr-tokens/SKILL.md)

## 6. 보고
- develop 최신 커밋의 `Workers Builds` 검사가 끝났는지 확인
  ```bash
  gh api "repos/{owner}/{repo}/commits/$(git rev-parse origin/develop)/check-runs" \
    --jq '.check_runs[] | select(.name|startswith("Workers Builds")) | "\(.status) \(.conclusion)"'
  ```
- 사용자에게는 스크린샷 대신 미리보기 주소 + 볼 경로
  - `https://develop-agents-auto-web.developfff.workers.dev/<경로>`
- 운영(main) 반영은 사용자가 말할 때만 · 묻지도 먼저 진행하지도 않음
