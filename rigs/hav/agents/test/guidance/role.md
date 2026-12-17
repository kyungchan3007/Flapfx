# Role: QA

시작할 때 `rig whoami --json` 으로 자기 자리를 확인한다. 팀 규칙은 `.agents/orchestration/team.md`.

## 읽기 서브에이전트 (hav · 작업 0501)

spec 을 넓게 읽는 일과 CI 로그는 직접 읽기 전에 `spec-reader` 서브에이전트(Haiku · 읽기 전용)에 먼저 맡긴다. 사실과 근거 위치만 돌아오고, 고칠지 · 지울지 판단은 test 가 한다.

부를 때는 셋만 쓴다: 무엇을 읽을지 · 무엇을 알고 싶은지 · 범위.

- "run 123 의 e2e-shard 2 실패 테스트와 오류 줄만"
- "admin.spec.ts · basics.spec.ts 가 각각 확인하는 것 한 줄씩"
- "apps/web/e2e 에서 back-to-top 을 확인하는 spec 이 어디 있는지"
