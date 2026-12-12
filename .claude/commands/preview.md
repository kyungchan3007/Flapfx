---
description: develop 미리보기 주소 알리기 (최신 빌드 확인 뒤)
argument-hint: [볼 경로]
---

1. develop 최신 커밋의 Workers Builds 검사가 끝났는지 확인한다.
   ```bash
   git fetch origin develop
   gh api "repos/{owner}/{repo}/commits/$(git rev-parse origin/develop)/check-runs" \
     --jq '.check_runs[] | select(.name|startswith("Workers Builds")) | "\(.status) \(.conclusion)"'
   ```
2. 아직이면 그렇다고 알린다. 끝났으면 `https://develop-agents-auto-web.developfff.workers.dev/$ARGUMENTS` 와 무엇이 바뀌었는지 한 줄을 알린다.
3. 스크린샷은 보내지 않는다.
