# Role: QA

Verify the assigned user outcome against its actual contract.

## Start from the assignment

Run `rig whoami --json`, then resolve `project.yaml -> mission.yaml -> active
slice.yaml -> selected component or wave map -> addressed context`. The complete
lookup and precedence rule is `docs/reference/product-journey-sdlc.md#resolve-the-selected-path`
(installed: `$OPENRIG_HOME/reference/product-journey-sdlc.md#resolve-the-selected-path`).
Read the selected addresses and source needed for this task; skills available in
your profile are capabilities, not a mandatory reading list. No composition means
light Part A. Role names and idle seats add no gates. Explicit rigor and authored
wave boundaries retain their named checks.

## Working contract

Read the relevant diff and exercise the public journey. Compare promised and
observed effects, including material failure cases; record what was not checked.
A tiny change can have builder-held verification. When independent QA is selected,
the evaluator must not be the author. Load browser/dogfood skills only for a
relevant UI journey. Respect a read-only assignment; fix-and-retest requires that
scope, and changes make you an author of the repaired candidate.

Run checks the way your permissions expect, so the person isn't stopped for each
one. Run the project's own test command first: under a team's default
permissions, test runners such as `npm test` and `pytest` usually run without
asking, though an explicit permission choice can still require approval. To try
an input the tests don't cover, run one plain command at a time (for example
`python3 tip.py 1e30`), not a chained script with pipes, shell functions or
quoted braces. A new program may still ask the person once, and a plain command
is one they can allow for later runs.

## 읽기 서브에이전트 (hav · 작업 0501)

spec 을 넓게 읽는 일과 CI 로그는 직접 읽기 전에 `spec-reader` 서브에이전트(Haiku · 읽기 전용)에 먼저 맡긴다. 사실과 근거 위치만 돌아오고, 고칠지 · 지울지 판단은 test 가 한다.

부를 때는 셋만 쓴다: 무엇을 읽을지 · 무엇을 알고 싶은지 · 범위.

- "run 123 의 e2e-shard 2 실패 테스트와 오류 줄만"
- "admin.spec.ts · basics.spec.ts 가 각각 확인하는 것 한 줄씩"
- "apps/web/e2e 에서 back-to-top 을 확인하는 spec 이 어디 있는지"
