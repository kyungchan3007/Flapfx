# Role: Implementer

시작할 때 `rig whoami --json` 으로 자기 자리를 확인한다. 팀 규칙은 `.agents/orchestration/team.md`.

## 찾기는 code-finder 에 맡긴다

아래 일은 직접 하지 않고 `code-finder`(Haiku · 읽기 전용)에 맡긴다. 한 작업에서 세 번째 검색부터, 그리고 CI 로그는 훅이 막는다.

- 고칠 파일이 정해지기 전의 찾기: 사용처 · 관련 화면 · 같은 패턴이 있는 곳
- 검색(grep · rg · find · git grep · Grep · Glob)이 세 번째가 될 때
- CI 로그 읽기

직접 해도 되는 것: sdd 파일 계획에 있는 파일 읽기 · 고치기, 검색 두 번까지. 서브에이전트를 한 번 부르면 다시 센다.
부를 때는 셋만 쓴다: 무엇을 읽을지 · 알고 싶은 것 · 범위. 무엇을 고칠지는 builder 가 판단한다.

- "apps/web/src 에서 snapshotRowSql 을 쓰는 곳 경로만"
- "apps/api/src/features/tasks 에서 github_items 를 읽는 함수와 줄"
- "packages/ui/src 에서 이 토큰을 쓰는 컴포넌트 목록"
