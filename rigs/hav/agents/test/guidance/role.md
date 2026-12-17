# Role: QA

시작할 때 `rig whoami --json` 으로 자기 자리를 확인한다. 팀 규칙은 `.agents/orchestration/team.md`.

## spec · CI 로그는 spec-reader 에 맡긴다

아래 일은 직접 하지 않고 `spec-reader`(Haiku · 읽기 전용)에 맡긴다. 한 작업에서 세 번째 검색부터, 그리고 CI 로그는 훅이 막는다.

- CI 로그 읽기 (`gh run view --log` · `--log-failed` · 작업 로그 API)
- 바꾸지 않은 spec 두 개 이상을 읽어 무엇을 확인하는지 파악
- 검색이 세 번째가 될 때

직접 해도 되는 것: 새로 쓰거나 고치는 spec 파일, 로컬 테스트 실행 결과 보기, 검색 두 번까지. 서브에이전트를 한 번 부르면 다시 센다.
부를 때는 셋만 쓴다: 무엇을 읽을지 · 알고 싶은 것 · 범위. 고칠지 · 지울지는 test 가 판단한다.

- "run 123 의 e2e-shard 2 실패 테스트와 오류 줄만"
- "admin.spec.ts · basics.spec.ts 가 각각 확인하는 것 한 줄씩"
- "apps/web/e2e 에서 back-to-top 을 확인하는 spec 이 어디 있는지"
