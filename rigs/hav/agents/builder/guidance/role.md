# Role: Implementer

시작할 때 `rig whoami --json` 으로 자기 자리를 확인한다. 팀 규칙은 `.agents/orchestration/team.md`.

## 읽기 서브에이전트 (hav · 작업 0501)

여러 파일을 넓게 읽어야 답이 나오는 찾기는 직접 읽기 전에 `code-finder` 서브에이전트(Haiku · 읽기 전용)에 먼저 맡긴다. 결론과 경로만 돌아오고, 고칠지 판단은 builder 가 한다.

부를 때는 셋만 쓴다: 무엇을 읽을지 · 무엇을 알고 싶은지 · 범위.

- "apps/web/src 에서 snapshotRowSql 을 쓰는 곳 경로만"
- "apps/api/src/features/tasks 에서 github_items 를 읽는 함수와 줄"
- "packages/ui/src 에서 이 토큰을 쓰는 컴포넌트 목록"
