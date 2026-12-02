# 요청 원문

출처: claude-desktop 작업서(qitem-20261202072938-26b8ebafab6e1744 · .tmp/gate-impact/task.md)

# 게이트: 바뀐 것이 운영 결과물에 영향을 주는지로 e2e 여부 정하기

## 요청 원문
"최대한 불필요한 CI 과정은 뺴고 싶거든"
"지금 메인에 반영하는게 우리가 기능을 건드린건 아니잖아 지금 우리가 직접적으로 연관되어 있는게 하나도 없지 않아?"
"그러면 게이트 규칙부터 고치자 지금 일단 분류를 나눠보자 개발도구가 수정되면 코드에 문제가 가고 그게 운영에 반영된다면 안되잖아 이게 라이브러리 버전이 바뀌면 코드가 변경될수도 있는거 아냐?"
"응 그 기준으로 정리해봐"

## 지금 규칙 (`.agents/scripts/e2e-needed.mjs` · `e2e-select.mjs`)
- 조용한 파일(`.agents/` · `docs/` · `*.md` · `apps/api/data/` · `rigs/`)만 바뀌면 e2e 없음.
- 그 밖이 하나라도 있으면 e2e 대상. `package-lock.json` · `package.json` · `.github/` 도 대상.
- main 대상 PR 은 대상이면 고르지 않고 무조건 전체 e2e(넓은 화면 + 휴대폰 · 약 40분).
- 문제: 내용을 보지 않고 파일 종류로만 판단 → 워크플로 · 스크립트 줄 · 검사 도구 버전만 바뀐 main 반영도 전체 e2e.

## 기준 (사용자 확인 12-02)
운영에 나가는 결과물(사이트 빌드 결과 · API Worker 묶음)을 바꿀 수 있는가로 나눈다. **애매하면 e2e 를 돌린다.**

| 분류 | 무엇 | 예 | e2e |
| --- | --- | --- | --- |
| 1. 운영 라이브러리 | 결과물 안에 들어가 방문자가 쓸 때 실행 | react · hono · zod · drizzle-orm · three · motion · @base-ui/react | 필요 |
| 2. 빌드 도구 | 소스를 운영용 파일로 바꿈 | next · wrangler · esbuild · tailwindcss · @tailwindcss/postcss · postcss · turbo · drizzle-kit | 필요 |
| 3. 검사 도구 | 읽고 검사 · 테스트 · 명령 실행만, 결과물에 손대지 않음 | eslint(+플러그인 · eslint-config-next) · typescript-eslint · typescript · vitest · @playwright/test · @types/* · @cloudflare/workers-types · @changesets/cli | 불필요 (typecheck · lint · test 는 그대로 돎) |

그 밖의 파일:
- `.github/**`(워크플로) · `.agents/**` · 문서: 결과물과 무관 → e2e 불필요.
- `package.json`: `scripts` 만 바뀌면 불필요. 의존성 줄이 바뀌면 그 패키지를 위 1 ~ 3 으로.
- 앱 · 패키지 소스(`apps/**` · `packages/**` 의 코드): 지금처럼 필요.

## 판정 방법 (lockfile)
lockfile 은 하나를 올려도 그 아래 부품이 함께 바뀌므로, **버전이 바뀐 패키지마다 "누가 끌어왔는지"를 위로 따라가** 판정한다.
1. 기준점(PR 대상 브랜치와의 갈림점)과 PR 의 `package-lock.json` 을 비교해 버전이 바뀐 · 생긴 · 없어진 패키지 목록을 만든다.
2. 각 패키지에서 lockfile 의존 관계를 거슬러 올라가, 그 패키지를 끌어온 **워크스페이스의 직접 의존성**을 찾는다.
3. 그 직접 의존성 중 하나라도 아래면 → e2e 필요:
   - 운영 워크스페이스(`apps/web` · `apps/api` · `apps/admin` · `packages/ui` · `packages/shared` · `packages/edge`)의 `dependencies`
   - 빌드 도구 목록(분류 2) — 어느 워크스페이스의 `devDependencies` 든
4. 전부 검사 도구(분류 3)나 `packages/config` 를 통해서만 들어온 경우에만 → e2e 불필요.
5. 거슬러 오르다 실패하거나 목록에 없는 경우 → e2e 필요(애매하면 돌림).
- 빌드 도구 목록 · 검사 도구 목록은 한 파일(예: `.agents/dep-roles.json`)에 두고, 새 개발 도구를 넣을 때 함께 고친다.

## 오늘 예시로 본 판정 (claude-desktop 이 lockfile 로 따라가 봄)
- **#532 (07:00 보안 리포트):** `.github/workflows/security-audit.yml` · `.agents/scripts/*` · `package.json`(scripts 줄) → **e2e 불필요**.
- **#528 (cross-spawn · minimatch):**
  - minimatch 11 ← `typescript-eslint` ← `packages/config` → 검사 도구 쪽.
  - cross-spawn ← `eslint`(검사 도구) **그리고** ← `cross-env` ← `@react-three/drei` ← `packages/ui` 의 `dependencies`(운영 라이브러리).
  - drei 가 `cross-env` 를 일반 의존성으로 적어 두어서, 실제로 결과물에 들어가지 않더라도 이 기준에서는 운영 라이브러리 아래로 잡힌다 → **e2e 필요**(애매하면 돌림).
  - 그래서 새 규칙에서도 #528 을 main 에 올리면 전체 e2e 가 돈다. #532 만 올리면 e2e 없음.

## 적용 범위
- develop 대상 PR: 지금도 e2e 없음 → build 단계만 같은 판정으로 건너뛸지(선택).
- main 대상 PR: 판정이 "불필요"면 e2e 를 건너뛴다(전체 e2e 를 고르지 않음). "필요"면 지금처럼 전체.
- 게이트 로그와 PR 에 판정 이유를 한 줄로: 예 "e2e 건너뜀 — 바뀐 것: 워크플로 · scripts 줄 · cross-spawn(검사 도구만)" / "e2e 전체 — cross-spawn 이 @react-three/drei(운영 라이브러리) 아래".
- 사람이 원하면 전체 e2e 를 돌릴 수 있게: PR 라벨 `full-e2e`.

## main 에 올리는 것 · 올리지 않는 것 (사용자 확인 12-02)
"하네스 관련해서 문서나 이런건 이제 운영에는 필요없으니까 안올라긴까 에이전트 관련해서도 main으로 안올려도 되지 않나? 우리가 작업하는 팀 에이전트 이거도 클라우드에 안올라 가도 되잖아" → "작업서에 넣어"
- 기준: **운영 코드 · 게이트 · 예약 워크플로만 main 으로.**
- main 에 올리지 않음(develop 에만): 팀 에이전트 설정(`rigs/`) · 훅(`.claude/`) · `HANDOFF.md` · `AGENTS.md` · `CLAUDE.md` 안내 문서 · 작업 기록(`.agents/specs/`) · 팀 지침(`.agents/orchestration/`) · `docs/` · 작업표 · 알리기 · 측정 자료 문서.
- main 에 올림:
  1. **게이트**: `.agents/checks.sh` · `.agents/scripts/`(게이트가 부르는 것) · `.agents/e2e-map.json` · `.agents/protected.txt` · 이번 `.agents/dep-roles.json` · `.github/workflows/checks.yml`. main 반영 PR 은 origin/main 에서 딴 브랜치라 **main 에 있는 게이트로 돈다** — 이번 게이트 수정도 main 에 한 번 올려야 main PR 에서 효과가 난다.
  2. **예약 워크플로와 그것이 부르는 스크립트**: 예약 · 손 실행은 main 의 파일로만 돈다(예: `security-audit.yml` + `.agents/scripts/security-report.mjs`, 환율 확인 · GA4 · GSC 수집).
- Cloudflare 에는 빌드 결과물(사이트 · API Worker)만 올라가므로 위 에이전트 파일은 원래 운영 서버에 들어가지 않는다. 이미 main 에 있는 `rigs/` 등은 지우지 않고, 앞으로 바뀌는 것만 올리지 않는다.
- 팀 지침 고침: `.agents/orchestration/team.md` 의 main 반영 "1. 고른다" 줄(지금 "게이트 · 하네스(`.agents/`)는 develop 에만"으로 적혀 있음)을 위 기준으로 바꾼다 — 게이트 파일 · 예약 워크플로가 부르는 스크립트는 main 으로.
- 게이트 쪽 맞춤: main 대상 PR 에서 spec-check 등이 develop 에만 있는 작업 기록(`.agents/specs/NNNN`)을 요구해 막히지 않는지 확인하고, 막히면 main 대상은 그 검사를 건너뛰게 한다.

## 파일 계획 (예상)
- 보호 파일(사용자 `harness-approved` 필요): `.agents/scripts/e2e-needed.mjs` · `.agents/scripts/e2e-select.mjs` · 새 `.agents/scripts/lockfile-impact.mjs`(+ 테스트) · `.agents/checks.sh`(라벨 · 로그 줄)
- 새 목록: `.agents/dep-roles.json`(보호 대상 여부 확인)
- 문서: `.agents/orchestration/verdict.md` e2e 판정 줄 · `.agents/orchestration/team.md` main 반영 고르기 기준

## 반영
- 작업 번호 0425 · 브랜치 `task/0425-gate-impact` · Quick Loop.
- develop PR → 사용자 `harness-approved` 라벨 → gate 통과 즉시 develop 머지. main 반영은 사용자가 말할 때(그때 게이트 수정도 함께 고름).
- 커밋 · PR 에 서명 줄 금지 · PR 본문에 내부 절차 문장 금지 · 한 커밋 = 한 단계.

## 테스트 (단위)
- 워크플로 · .agents · scripts 줄만 → 불필요
- 검사 도구 아래 패키지만 바뀐 lockfile → 불필요
- 운영 라이브러리 아래 패키지(react 등) → 필요
- 빌드 도구(next · wrangler) 또는 그 아래 → 필요
- 두 갈래(검사 도구 + 운영 라이브러리 아래 · #528 의 cross-spawn) → 필요
- 거슬러 오르기 실패 · 목록 밖 → 필요
- `full-e2e` 라벨 → 전체


---

## 고친 작업서 (12-02 07:37 · 결과물 비교 추가 · qitem-20261202073740-2ebaf30d8865a46e)

# 게이트: 바뀐 것이 운영 결과물에 영향을 주는지로 e2e 여부 정하기

## 요청 원문
"최대한 불필요한 CI 과정은 뺴고 싶거든"
"지금 메인에 반영하는게 우리가 기능을 건드린건 아니잖아 지금 우리가 직접적으로 연관되어 있는게 하나도 없지 않아?"
"그러면 게이트 규칙부터 고치자 지금 일단 분류를 나눠보자 개발도구가 수정되면 코드에 문제가 가고 그게 운영에 반영된다면 안되잖아 이게 라이브러리 버전이 바뀌면 코드가 변경될수도 있는거 아냐?"
"응 그 기준으로 정리해봐"

## 지금 규칙 (`.agents/scripts/e2e-needed.mjs` · `e2e-select.mjs`)
- 조용한 파일(`.agents/` · `docs/` · `*.md` · `apps/api/data/` · `rigs/`)만 바뀌면 e2e 없음.
- 그 밖이 하나라도 있으면 e2e 대상. `package-lock.json` · `package.json` · `.github/` 도 대상.
- main 대상 PR 은 대상이면 고르지 않고 무조건 전체 e2e(넓은 화면 + 휴대폰 · 약 40분).
- 문제: 내용을 보지 않고 파일 종류로만 판단 → 워크플로 · 스크립트 줄 · 검사 도구 버전만 바뀐 main 반영도 전체 e2e.

## 기준 (사용자 확인 12-02)
운영에 나가는 결과물(사이트 빌드 결과 · API Worker 묶음)을 바꿀 수 있는가로 나눈다. **애매하면 e2e 를 돌린다.**

| 분류 | 무엇 | 예 | e2e |
| --- | --- | --- | --- |
| 1. 운영 라이브러리 | 결과물 안에 들어가 방문자가 쓸 때 실행 | react · hono · zod · drizzle-orm · three · motion · @base-ui/react | 필요 |
| 2. 빌드 도구 | 소스를 운영용 파일로 바꿈 | next · wrangler · esbuild · tailwindcss · @tailwindcss/postcss · postcss · turbo · drizzle-kit | 필요 |
| 3. 검사 도구 | 읽고 검사 · 테스트 · 명령 실행만, 결과물에 손대지 않음 | eslint(+플러그인 · eslint-config-next) · typescript-eslint · typescript · vitest · @playwright/test · @types/* · @cloudflare/workers-types · @changesets/cli | 불필요 (typecheck · lint · test 는 그대로 돎) |

그 밖의 파일:
- `.github/**`(워크플로) · `.agents/**` · 문서: 결과물과 무관 → e2e 불필요.
- `package.json`: `scripts` 만 바뀌면 불필요. 의존성 줄이 바뀌면 그 패키지를 위 1 ~ 3 으로.
- 앱 · 패키지 소스(`apps/**` · `packages/**` 의 코드): 지금처럼 필요.

## 판정 방법 (lockfile)
lockfile 은 하나를 올려도 그 아래 부품이 함께 바뀌므로, **버전이 바뀐 패키지마다 "누가 끌어왔는지"를 위로 따라가** 판정한다.
1. 기준점(PR 대상 브랜치와의 갈림점)과 PR 의 `package-lock.json` 을 비교해 버전이 바뀐 · 생긴 · 없어진 패키지 목록을 만든다.
2. 각 패키지에서 lockfile 의존 관계를 거슬러 올라가, 그 패키지를 끌어온 **워크스페이스의 직접 의존성**을 찾는다.
3. 그 직접 의존성 중 하나라도 아래면 → e2e 필요:
   - 운영 워크스페이스(`apps/web` · `apps/api` · `apps/admin` · `packages/ui` · `packages/shared` · `packages/edge`)의 `dependencies`
   - 빌드 도구 목록(분류 2) — 어느 워크스페이스의 `devDependencies` 든
4. 전부 검사 도구(분류 3)나 `packages/config` 를 통해서만 들어온 경우에만 → e2e 불필요.
5. 거슬러 오르다 실패하거나 목록에 없는 경우 → e2e 필요(애매하면 돌림).
- 빌드 도구 목록 · 검사 도구 목록은 한 파일(예: `.agents/dep-roles.json`)에 두고, 새 개발 도구를 넣을 때 함께 고친다.

## 결과물 비교 (사용자 확인 12-02 · 추가)
"라이브러리가 업데이트 되면 운영결과랑 연관이 있으면 돌아야 한다" → "결과물 비교 작업서에 넣고 넘겨"
lockfile 따라가기는 추측이라 #528 처럼 실제로 무관해도 걸린다. 그래서 위 판정에서 **"필요"(또는 애매함)가 나온 의존성 변경은 실제 결과물을 대 보고 최종 결정**한다.
1. 대상: 바뀐 것이 의존성(`package-lock.json` · `package.json` 의존성 줄)과 e2e 불필요 파일뿐인 PR. 앱 · 패키지 소스가 바뀌었으면 비교 없이 지금처럼 e2e.
2. 기준 빌드: PR 대상 브랜치와의 갈림점 상태로 빌드 → 사이트 결과(`apps/web` 정적 파일) · API Worker 묶음(`apps/api`, 예: `wrangler deploy --dry-run --outdir`).
3. PR 빌드: PR 상태로 같은 빌드.
4. 비교: 두 결과의 파일 목록 + 파일마다 해시.
   - 하나도 다르지 않으면 → e2e 건너뜀 (로그: "e2e 건너뜀 — 의존성 변경, 사이트 · API 결과물 같음").
   - 하나라도 다르면 → 전체 e2e (로그에 달라진 파일 몇 개 · 예시 경로).
5. 빌드할 때마다 바뀌는 값(빌드 시각 · 빌드 번호 · 무작위 이름 등)이 있으면 비교에서 빼거나 고정한다. 맞출 수 없거나 빌드 · 비교가 실패하면 → e2e 를 돌린다(애매하면 돌림).
- 순서: lockfile 따라가기에서 "불필요"면 빌드 없이 바로 건너뜀 → "필요"면 결과물 비교로 최종 판정.
- `full-e2e` 라벨이 있으면 비교 없이 전체.
- 이 비교는 main 대상 PR 에서만 돌린다(develop 대상은 원래 e2e 없음).

## 오늘 예시로 본 판정 (claude-desktop 이 lockfile 로 따라가 봄)
- **#532 (07:00 보안 리포트):** `.github/workflows/security-audit.yml` · `.agents/scripts/*` · `package.json`(scripts 줄) → **e2e 불필요**.
- **#528 (cross-spawn · minimatch):**
  - minimatch 11 ← `typescript-eslint` ← `packages/config` → 검사 도구 쪽.
  - cross-spawn ← `eslint`(검사 도구) **그리고** ← `cross-env` ← `@react-three/drei` ← `packages/ui` 의 `dependencies`(운영 라이브러리).
  - drei 가 `cross-env` 를 일반 의존성으로 적어 두어서, 실제로 결과물에 들어가지 않더라도 이 기준에서는 운영 라이브러리 아래로 잡힌다 → **e2e 필요**(애매하면 돌림).
  - lockfile 따라가기만으로는 e2e 필요. 결과물 비교를 더하면 cross-spawn 은 빌드 결과에 들어가지 않으므로 사이트 · API 결과가 같게 나와 **e2e 없이 통과**할 것으로 예상(실제 비교로 확인).
  - 이번 main 반영 PR(#528 · #529 · #532 · 0425 함께)은 이 게이트 수정이 PR 안에 들어가 그 PR 에서 바로 새 판정이 적용된다.

## 적용 범위
- develop 대상 PR: 지금도 e2e 없음 → build 단계만 같은 판정으로 건너뛸지(선택).
- main 대상 PR: 판정이 "불필요"면 e2e 를 건너뛴다(전체 e2e 를 고르지 않음). "필요"면 지금처럼 전체.
- 게이트 로그와 PR 에 판정 이유를 한 줄로: 예 "e2e 건너뜀 — 바뀐 것: 워크플로 · scripts 줄 · cross-spawn(검사 도구만)" / "e2e 전체 — cross-spawn 이 @react-three/drei(운영 라이브러리) 아래".
- 사람이 원하면 전체 e2e 를 돌릴 수 있게: PR 라벨 `full-e2e`.

## main 에 올리는 것 · 올리지 않는 것 (사용자 확인 12-02)
"하네스 관련해서 문서나 이런건 이제 운영에는 필요없으니까 안올라긴까 에이전트 관련해서도 main으로 안올려도 되지 않나? 우리가 작업하는 팀 에이전트 이거도 클라우드에 안올라 가도 되잖아" → "작업서에 넣어"
- 기준: **운영 코드 · 게이트 · 예약 워크플로만 main 으로.**
- main 에 올리지 않음(develop 에만): 팀 에이전트 설정(`rigs/`) · 훅(`.claude/`) · `HANDOFF.md` · `AGENTS.md` · `CLAUDE.md` 안내 문서 · 작업 기록(`.agents/specs/`) · 팀 지침(`.agents/orchestration/`) · `docs/` · 작업표 · 알리기 · 측정 자료 문서.
- main 에 올림:
  1. **게이트**: `.agents/checks.sh` · `.agents/scripts/`(게이트가 부르는 것) · `.agents/e2e-map.json` · `.agents/protected.txt` · 이번 `.agents/dep-roles.json` · `.github/workflows/checks.yml`. main 반영 PR 은 origin/main 에서 딴 브랜치라 **main 에 있는 게이트로 돈다** — 이번 게이트 수정도 main 에 한 번 올려야 main PR 에서 효과가 난다.
  2. **예약 워크플로와 그것이 부르는 스크립트**: 예약 · 손 실행은 main 의 파일로만 돈다(예: `security-audit.yml` + `.agents/scripts/security-report.mjs`, 환율 확인 · GA4 · GSC 수집).
- Cloudflare 에는 빌드 결과물(사이트 · API Worker)만 올라가므로 위 에이전트 파일은 원래 운영 서버에 들어가지 않는다. 이미 main 에 있는 `rigs/` 등은 지우지 않고, 앞으로 바뀌는 것만 올리지 않는다.
- 팀 지침 고침: `.agents/orchestration/team.md` 의 main 반영 "1. 고른다" 줄(지금 "게이트 · 하네스(`.agents/`)는 develop 에만"으로 적혀 있음)을 위 기준으로 바꾼다 — 게이트 파일 · 예약 워크플로가 부르는 스크립트는 main 으로.
- 게이트 쪽 맞춤: main 대상 PR 에서 spec-check 등이 develop 에만 있는 작업 기록(`.agents/specs/NNNN`)을 요구해 막히지 않는지 확인하고, 막히면 main 대상은 그 검사를 건너뛰게 한다.

## 파일 계획 (예상)
- 보호 파일(사용자 `harness-approved` 필요): `.agents/scripts/e2e-needed.mjs` · `.agents/scripts/e2e-select.mjs` · 새 `.agents/scripts/lockfile-impact.mjs`(+ 테스트) · 새 `.agents/scripts/build-compare.mjs`(+ 테스트) · `.agents/checks.sh`(라벨 · 로그 줄)
- 새 목록: `.agents/dep-roles.json`(보호 대상 여부 확인)
- 문서: `.agents/orchestration/verdict.md` e2e 판정 줄 · `.agents/orchestration/team.md` main 반영 고르기 기준

## 반영
- 작업 번호 0425 · 브랜치 `task/0425-gate-impact` · Quick Loop.
- develop PR → 사용자 `harness-approved` 라벨 → gate 통과 즉시 develop 머지. main 반영은 사용자가 말할 때(그때 게이트 수정도 함께 고름).
- 커밋 · PR 에 서명 줄 금지 · PR 본문에 내부 절차 문장 금지 · 한 커밋 = 한 단계.

## 테스트 (단위)
- 워크플로 · .agents · scripts 줄만 → 불필요
- 검사 도구 아래 패키지만 바뀐 lockfile → 불필요
- 운영 라이브러리 아래 패키지(react 등) → 필요
- 빌드 도구(next · wrangler) 또는 그 아래 → 필요
- 두 갈래(검사 도구 + 운영 라이브러리 아래 · #528 의 cross-spawn) → 필요
- 거슬러 오르기 실패 · 목록 밖 → 필요
- `full-e2e` 라벨 → 전체
- 결과물 비교: 두 결과 같음 → 건너뜀 · 파일 하나 다름 → 전체 · 파일 하나 더 생김/없어짐 → 전체 · 빌드 실패 → 전체 · 빌드마다 바뀌는 값만 다름 → 건너뜀
- 앱 소스와 의존성이 함께 바뀜 → 비교 없이 전체

