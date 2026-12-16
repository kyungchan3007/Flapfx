#!/usr/bin/env bash
# 게이트 — 이게 PASS여야 "완료". 사람도 에이전트도 같은 명령을 쓴다.
#   bash .agents/checks.sh                    루프 자동 판정 (작업 폴더에 sdd·prd 있으면 Full, 없으면 Quick)
#   LOOP=full bash .agents/checks.sh          강제로 Full Loop
#   ALLOW_PROTECTED=1 bash .agents/checks.sh  사람이 보호 파일 변경을 승인할 때만
#   SCOPE_STRICT=1 bash .agents/checks.sh     계획 밖 변경을 경고 대신 실패로
#
# CI 는 같은 검사를 작업별로 나눠 부름 (작업 0487 · .github/workflows/checks.yml)
#   --plan          작업 기록 · 보호 파일 검사 + 판정 값을 key=value 로 출력 (GITHUB_OUTPUT 이 있으면 거기에도)
#   --step <이름>   typecheck · lint · test · build-e2e · storybook · harness 중 하나만
#                   판정 값은 PLAN_* 환경 변수로 받음 · PLAN_MODE 가 없으면 스스로 계산
#   --gate          작업별 결과를 모아 판정 — NEEDS 환경 변수로 워크플로의 needs JSON 을 받음
#                   (워크플로에 직접 쓰면 스크립트 원문의 통과 · 실패 표시가 로그에 찍혀 판정을 흐림)
set -u
cd "$(dirname "$0")/.."

STEPS="typecheck lint test build-e2e storybook harness"
CMD=all
STEP=""
case "${1:-}" in
  "") ;;
  --plan) CMD=plan ;;
  --gate) CMD=gate ;;
  --step)
    CMD=step; STEP="${2:-}"
    # 이름은 정확히 일치 — 부분 문자열("typecheck lint")이면 아무것도 안 돌리고 통과했음
    case "$STEP" in typecheck | lint | test | build-e2e | storybook | harness) ;; *) echo "--step 에 쓸 수 있는 이름: $STEPS" >&2; exit 2 ;; esac ;;
  *) echo "알 수 없는 인자: $1 (없음 · --plan · --step <이름> · --gate)" >&2; exit 2 ;;
esac

# 작업별 결과 모으기 — success · skipped(일부러 건너뜀)만 통과 · 결과를 읽지 못하면 실패
if [ "$CMD" = "gate" ]; then
  if node -e '
    const jobs = Object.entries(JSON.parse(process.env.NEEDS));
    if (jobs.length === 0) process.exit(1);
    let ok = true;
    for (const [name, { result }] of jobs) {
      const pass = result === "success" || result === "skipped";
      ok &&= pass;
      console.log(`  ${pass ? "✅" : "❌"} ${name}: ${result}`);
    }
    process.exit(ok ? 0 : 1);
  '; then
    echo " 결과: ✅ ALL PASS — 완료라고 말해도 됨"; exit 0
  fi
  echo " 결과: ❌ FAIL — 아직 완료 아님 (실패 · 취소된 작업이 있거나 결과를 읽지 못함)"; exit 1
fi

fail=0
run() {
  local name="$1"; shift
  echo ""; echo "▶ $name"
  if "$@"; then echo "  ✅ PASS — $name"; else echo "  ❌ FAIL — $name"; fail=1; fi
}
# 디자인 PR(작업 0246): 막지 않는 묶음 — 실패해도 결과를 FAIL 로 만들지 않고 실패 목록만 남김 (기능 테스트는 늘 막는 쪽 run 으로 따로 돎)
#   실패 줄 세기: vitest 는 "FAIL " 줄 · playwright 는 "✘" 줄 · 센 줄이 없는데 실패면 1개 · "테스트 없음"은 실패가 아님
DESIGN=0
DESIGN_FAILS=0
FAIL_PAT='^ *FAIL |✘'
nonblocking_run() {
  local name="$1"; shift
  local log; mkdir -p .tmp; log=$(mktemp .tmp/design-XXXXXX)
  echo ""; echo "▶ $name — 디자인 테스트(@design) · 막지 않음"
  "$@" 2>&1 | tee "$log"; local rc=${PIPESTATUS[0]}
  local n=0
  if [ "$rc" -ne 0 ] && ! grep -qiE "no tests? found|no test files found" "$log"; then
    n=$(grep -cE "$FAIL_PAT" "$log"); [ "$n" -eq 0 ] && n=1
    echo "  ⚠️  디자인 테스트 실패 ${n}개 (막지 않음) — 실패 목록:"
    grep -E "$FAIL_PAT" "$log" | sort -u | head -50 | sed 's/^/     /'
  else
    echo "  ✅ 디자인 테스트 실패 0개 (막지 않음)"
  fi
  DESIGN_FAILS=$((DESIGN_FAILS + n)); rm -f "$log"
}
# 막는 쪽인데 @design 을 빼고 나니 돌릴 테스트가 하나도 없으면(playwright "No tests found") 실패가 아님
blocking_run() {
  local name="$1"; shift
  local log; mkdir -p .tmp; log=$(mktemp .tmp/design-XXXXXX)
  echo ""; echo "▶ $name"
  "$@" 2>&1 | tee "$log"; local rc=${PIPESTATUS[0]}
  if [ "$rc" -eq 0 ] || grep -qiE "no tests? found" "$log"; then echo "  ✅ PASS — $name"; else echo "  ❌ FAIL — $name"; fail=1; fi
  rm -f "$log"
}
has_script() { [ -f package.json ] && node -e "process.exit(require('./package.json').scripts?.['$1']?0:1)"; }

# 1) 작업 기록 · 보호 파일 — 프로젝트 검사보다 먼저 (작업 0243)
#    작업 기록이 실패하면 긴 단계(build · test:e2e)는 돌리지 않고 바로 FAIL — 문서가 비어 18분을 버린 일(0241)을 막음
#    main 대상 PR(골라 올리기 · 작업 0425)은 develop 에만 있는 작업 기록(.agents/specs/NNNN)이 없는 반영용 브랜치라 이 검사를 건너뜀
spec_fail=0
pre_fail=0
check_pre() {
  if [ "${CI:-}" = "true" ] && [ "${GITHUB_EVENT_NAME:-}" = "pull_request" ] && [ "${GITHUB_BASE_REF:-}" = "main" ]; then
    echo ""; echo "▶ 작업 기록 — 건너뜀 (main 대상 PR 은 작업 기록이 develop 에만 있음 · 작업 0425)"
  else
    run "작업 기록 ($MODE)" env LOOP="$MODE" node .agents/scripts/spec-check.mjs
  fi
  spec_fail=$fail
  run "보호 파일" node .agents/scripts/protected-check.mjs
  # 보호 파일 실패(사람 승인 없음)도 긴 단계를 건너뜀 — 라벨 없는 Dependabot PR 이 실패가 정해진 채 전체 e2e 를 41분씩 돈 일(12-02 · 작업 0422)
  pre_fail=$fail
}

# 2) 판정 — 디자인 PR · 긴 단계를 돌릴지 · e2e 범위
#    Quick: typecheck · lint · test   /   Full: + build · test:e2e
#    CI 의 PR 실행은 e2e 를 PR 의 대상 브랜치(GITHUB_BASE_REF)에 따라 고름 (e2e-select.mjs · 작업 0244)
#      main → build + 운영 사이트 전체 e2e(넓은 화면 + 휴대폰 · E2E_APPS=web)
#      develop → build + 고른 spec 을 넓은 화면 + 휴대폰으로 · 연결표 밖 · 고르기 실패는 전체 (작업 0499 · 0295 의 "build 만" 을 되돌림)
#        어드민 e2e 는 돌리지 않음 (작업 0409 · admin-e2e.yml 은 작업 0569 에서 지움)
#        로컬은 바꾼 spec 만 · PR 은 고른 spec
#      조용한 파일뿐이면 none → 건너뜀 (Full 이어도)
#      GITHUB_BASE_REF 가 없으면 예전 규칙(0243): Full 은 늘 · Quick 은 화면에 영향 있는 변경일 때 전체
#    로컬 · push(main) 은 그대로(Quick 은 e2e 없음 · Full 은 전체). 바뀐 파일은 검사 전에 한 번만 구함 (빌드가 만드는 파일이 섞이지 않게)
WITH_LONG=0
E2E_ARGS=()   # test:e2e 에 더 줄 인자 (고른 프로젝트 · spec) — 비면 전체
SKIP_E2E=0    # 1 이면 build 만 돌리고 test:e2e 는 건너뜀 (지금 1 로 만드는 가지 없음 · plan 값 자리만 남김 · 작업 0499)
decide() {
  # main push(운영 반영 뒤) 검사도 운영 사이트 e2e 만 — 어드민은 admin 브랜치에서 (작업 0409)
  if [ "${CI:-}" = "true" ] && [ "${GITHUB_EVENT_NAME:-}" = "push" ] && [ "${GITHUB_REF:-}" = "refs/heads/main" ]; then export E2E_APPS=web; fi
  if [ "${CI:-}" = "true" ] && [ "${GITHUB_EVENT_NAME:-}" = "pull_request" ] && [ -n "${GITHUB_BASE_REF:-}" ]; then
    # 디자인 PR 판정 (작업 0246) — design 라벨 그리고 바뀐 파일이 모두 화면 쪽일 때만. 판정을 못 하면 평소 PR(막는 쪽)
    DJSON=$(node .agents/scripts/design-pr.mjs 2>/dev/null) || DJSON=""
    if [ -n "$DJSON" ] && DESIGN=$(DJSON="$DJSON" node -e 'process.stdout.write(JSON.parse(process.env.DJSON).design ? "1" : "0")' 2>/dev/null); then
      DREASON=$(DJSON="$DJSON" node -e 'process.stdout.write(JSON.parse(process.env.DJSON).reason)')
      DJSON="$DJSON" node -e 'const r = JSON.parse(process.env.DJSON); if (r.warn) console.log("⚠️  " + r.warn);'
    else
      DESIGN=0; DREASON="판정 실패"
    fi
    if [ "$DESIGN" = "1" ]; then echo "🔁 디자인 PR: 예 · $DREASON"; else echo "🔁 디자인 PR: 아니오($DREASON)"; fi
    SEL=$(node .agents/scripts/e2e-select.mjs) || SEL=""
    if [ -z "$SEL" ]; then
      # 고르기가 실패하면 안전하게 전체
      if [ "$GITHUB_BASE_REF" = "main" ]; then
        WITH_LONG=1; export E2E_APPS=web; echo "🔁 CI PR — e2e 고르기 실패, 운영 사이트 전체 e2e 로 돎 (어드민은 admin 브랜치 · 작업 0409)"
      else
        WITH_LONG=1; echo "🔁 CI PR(대상 $GITHUB_BASE_REF) — e2e 고르기 실패, 전체 e2e 로 돎 (작업 0499)"
      fi
    else
      E2E_MODE=$(SEL="$SEL" node -e 'process.stdout.write(JSON.parse(process.env.SEL).mode)')
      SEL="$SEL" node -e 'const r = JSON.parse(process.env.SEL); if (r.reason) console.log("🔎 " + r.reason); if (r.warn) console.log("⚠️  " + r.warn);'
      case "$E2E_MODE" in
        none) echo "🔁 CI PR(대상 $GITHUB_BASE_REF) — 운영 결과물에 영향 없는 변경이라 e2e 건너뜀 (판정: dep-roles.json · lockfile-impact.mjs · 작업 0425)" ;;
        full)
          WITH_LONG=1
          if [ "$GITHUB_BASE_REF" = "main" ]; then
            # main 은 운영(운영 사이트 · API)만 — 어드민 e2e 는 돌리지 않음 (작업 0409 · 0569)
            export E2E_APPS=web
            echo "🔁 CI PR(대상 main) — build + 운영 사이트 전체 e2e (넓은 화면 · 휴대폰) "
          else
            echo "🔁 CI PR(대상 $GITHUB_BASE_REF) — build + 전체 e2e (넓은 화면 · 휴대폰)"
          fi ;;
        *)
          # selected — 고른 프로젝트(넓은 화면 · 휴대폰)와 spec 을 test:e2e 인자로 (작업 0499)
          WITH_LONG=1
          E2E_ARGS=()
          while IFS= read -r a; do E2E_ARGS+=("$a"); done < <(SEL="$SEL" node -e 'const r = JSON.parse(process.env.SEL); for (const p of r.projects) console.log("--project=" + p); for (const s of r.specs) console.log(s);')
          echo "🔁 CI PR(대상 $GITHUB_BASE_REF) — build + 고른 spec (넓은 화면 + 휴대폰) · 인자 ${#E2E_ARGS[@]}개" ;;
      esac
    fi
  elif [ "$MODE" = "full" ]; then
    WITH_LONG=1
  elif [ "${CI:-}" = "true" ] && [ "${GITHUB_EVENT_NAME:-}" = "pull_request" ]; then
    if node --input-type=module -e '
      import { decideFromGit } from "./.agents/scripts/e2e-needed.mjs";
      const d = decideFromGit();
      console.log("🔎 " + d.reason);
      process.exit(d.needed ? 0 : 1);
    '; then WITH_LONG=1; echo "🔁 CI PR — 운영 결과물에 영향 있는 변경이라 build · test:e2e 도 돎"; else echo "🔁 CI PR — 운영 결과물에 영향 없는 변경이라 e2e 건너뜀"; fi
  fi
}

# 부품 검증 대상 — develop 대상 PR 에서 바뀐 층 (작업 0455 · #550) · 고르기가 실패하면 안전하게 셋 다
STORY_APPLIES=0
LAYERS=""
pick_layers() {
  if [ "${CI:-}" = "true" ] && [ "${GITHUB_EVENT_NAME:-}" = "pull_request" ] && [ -d storybook ]; then
    STORY_APPLIES=1
    LAYERS=$(node .agents/scripts/storybook-select.mjs) || LAYERS="ui web admin"
  fi
}

# 3) 프로젝트 검사 — package.json 에 있는 것만 (없으면 건너뜀). 다른 언어면 여기에 명령 추가
# 영향 패키지만 (작업 0499 4단계) — CI PR 이고 기준(origin/<대상>)이 있고 얕은 저장소가 아니고 루트 파일(의존성 · turbo · tsconfig 기준)이 안 바뀌었을 때만
#   turbo --affected (기준은 TURBO_SCM_BASE) · 그 밖(로컬 · push · 기준 없음)은 전부 · 작업 기록 · 보호 파일 · 하네스 검사는 늘 전부
AFFECTED_STATE=""   # "" = 아직 안 정함 · "1" = 영향 패키지만 · "0" = 전부
affected_on() {
  if [ -z "$AFFECTED_STATE" ]; then
    AFFECTED_STATE=0
    if [ "${CI:-}" = "true" ] && [ "${GITHUB_EVENT_NAME:-}" = "pull_request" ] && [ -n "${GITHUB_BASE_REF:-}" ] \
      && git rev-parse --verify -q "origin/$GITHUB_BASE_REF" > /dev/null 2>&1 \
      && [ "$(git rev-parse --is-shallow-repository 2>/dev/null)" = "false" ]; then
      local files
      if files=$(node --input-type=module -e 'import { changedFiles } from "./.agents/scripts/lib.mjs"; console.log(changedFiles().join("\n"));' 2>/dev/null); then
        if echo "$files" | grep -qE '^(package\.json|package-lock\.json|turbo\.json|packages/config/tsconfig/)'; then
          echo "🔁 루트 파일이 바뀌어 타입 검사 · lint · 단위는 전부 돎 (영향 패키지만 보지 않음 · 작업 0499)" >&2
        else
          AFFECTED_STATE=1
          export TURBO_SCM_BASE="origin/$GITHUB_BASE_REF"
          echo "🔁 타입 검사 · lint · 단위는 영향 패키지만 (turbo --affected · 기준 $TURBO_SCM_BASE · 작업 0499)" >&2
        fi
      fi
    fi
  fi
  [ "$AFFECTED_STATE" = "1" ]
}

step_script() {
  local s="$1"
  if has_script "$s"; then
    if [ "$s" = "test" ] && [ "$DESIGN" = "1" ]; then
      # 디자인 PR: 기능(@design 제외 · 막음) + 디자인(@design 만 · 막지 않음) 두 번 — turbo 로 vitest 에 -t 를 넘김
      run "프로젝트 test (기능)" npm run -s test -- -- -t '^(?!.*@design)'
      nonblocking_run "프로젝트 test" npm run -s test -- -- -t '@design'
    elif [ "$s" != "build" ] && affected_on; then
      run "프로젝트 $s (영향 패키지만)" npm run -s "$s" -- --affected
    else
      run "프로젝트 $s" npm run -s "$s"
    fi
  fi
}

# e2e 흔들림 판정 (작업 0499 3단계) — playwright 는 재시도로 통과한 테스트를 종료 코드 0 으로 두므로 JSON 보고서(apps/web/playwright.config.ts)를 읽어
#   격리 목록(.agents/flaky.json) 밖 flaky · 기한 지난 항목을 실패로 만듦 · e2e 를 돌렸는데 보고서가 없으면 실패(소리 없이 사라지지 않게)
E2E_REPORT=apps/web/test-results/report.json
flaky_judge() {
  if [ -f "$E2E_REPORT" ]; then
    run "e2e 흔들림 판정 (.agents/flaky.json)" node .agents/scripts/flaky.mjs "$E2E_REPORT"
  else
    # e2e 를 돌렸는데 보고서가 없으면 검사가 소리 없이 사라진 것 — 실패 (안 돌린 경우는 여기까지 오지 않음)
    echo ""; echo "▶ e2e 흔들림 판정"; echo "  ❌ FAIL — playwright JSON 보고서($E2E_REPORT)가 없음 · apps/web/playwright.config.ts 의 json reporter 를 확인"; fail=1
  fi
}

step_build_e2e() {
  [ "$WITH_LONG" = "1" ] || return 0
  if [ "$pre_fail" -ne 0 ]; then
    if [ "$spec_fail" -ne 0 ]; then why="작업 기록"; else why="보호 파일(사람 승인 없음)"; fi
    echo ""; echo "▶ build · test:e2e 건너뜀 — ${why} 검사가 실패해 긴 단계를 돌리지 않음"
    return 0
  fi
  has_script build && run "프로젝트 build" npm run -s build
  rm -f "$E2E_REPORT"
  # 루트 test:e2e 는 scripts/e2e.mjs 를 바로 부름 — 인자 앞에 -- 하나 (둘이면 e2e.mjs 가 앞의 하나를 버림 · 작업 0500)
  if [ "$SKIP_E2E" = "1" ]; then
    echo ""; echo "▶ test:e2e 건너뜀 — 판정 값(skip_e2e)이 1"
  elif has_script test:e2e; then
    if [ "$DESIGN" = "1" ]; then
      # 디자인 PR: 같은 spec 을 기능(--grep-invert · 막음) · 디자인(--grep · 막지 않음) 두 번
      blocking_run "프로젝트 test:e2e (기능)" npm run -s test:e2e -- ${E2E_ARGS[@]+"${E2E_ARGS[@]}"} --grep-invert=@design
      nonblocking_run "프로젝트 test:e2e" npm run -s test:e2e -- ${E2E_ARGS[@]+"${E2E_ARGS[@]}"} --grep=@design
    elif [ "${#E2E_ARGS[@]}" -gt 0 ]; then echo ""; echo "🔁 test:e2e — build + 고른 spec · 인자 ${#E2E_ARGS[@]}개"; run "프로젝트 test:e2e" npm run -s test:e2e -- "${E2E_ARGS[@]}"; else run "프로젝트 test:e2e" npm run -s test:e2e; fi
    flaky_judge
  fi
}

# 부품 검증 (작업 0455 · #550) — 바뀐 층의 스토리북만: 렌더 · play · 접근성 (크롬 하나)
#   CI PR 은 바뀐 파일과 이어진 스토리만(--related) · 그 밖(develop 머지 · 로컬)은 층 전체 (작업 0513)
#   storybook/ 은 따로 설치(npm ci) · 크롬이 없으면 여기서만 받음
step_storybook() {
  [ "$STORY_APPLIES" = "1" ] || return 0
  if [ -z "$LAYERS" ]; then
    echo ""; echo "▶ 부품 검증 없음 — 바뀐 층 없음 (대상 develop 만)"
  elif [ "$pre_fail" -ne 0 ]; then
    echo ""; echo "▶ 부품 검증 건너뜀 — 작업 기록 · 보호 파일 검사가 실패해 긴 단계를 돌리지 않음"
  else
    local related=""
    if [ "${CI:-}" = "true" ] && [ "${GITHUB_EVENT_NAME:-}" = "pull_request" ]; then related="--related"; fi
    run "부품 검증 ($LAYERS)" bash -c '(cd storybook && npm ci && npx playwright install --with-deps chromium) && node scripts/storybook.mjs test "$@"' _ $related $LAYERS
  fi
}

# 디자인 PR 판정 한 줄 (작업 0246)
design_line() {
  if [ "$DESIGN" = "1" ]; then echo ""; echo "디자인 PR: 예 · 디자인 테스트 실패 ${DESIGN_FAILS}개(막지 않음) — 목록은 docs/design-tests-pending.md 에 쌓기"; fi
}

# 4) 하네스
step_harness() {
  [ -f .agents/scripts/structure-rules.mjs ] && run "코드 구조 규칙 (작업 0452)" node .agents/scripts/structure-rules.mjs
  [ -d node_modules/typescript ] && run "코드 모양 규칙 (작업 0588)" node .agents/scripts/code-style-rules.mjs # 의존성 없는 모래판(하네스 테스트)은 건너뜀 · CI harness 는 npm ci 뒤
  run "하네스 자체 테스트" env -u LOOP node --test .agents/scripts/*.test.mjs
  run "작업 범위 (경고)" node .agents/scripts/scope-check.mjs
  run "변경 기록 (경고 · 작업 0313)" node .agents/scripts/changeset-check.mjs
}

# 마지막 결과 줄 — $1: 통과 때 · $2: 실패 때 덧붙이는 말
result_line() {
  echo ""; echo "════════════════════════════════════════"
  if [ "$fail" -eq 0 ]; then echo " 결과: ✅ ALL PASS ($MODE) — $1"; else echo " 결과: ❌ FAIL ($MODE) — $2"; fi
  echo "════════════════════════════════════════"
}

# --step 의 판정 값: PLAN_MODE 가 있으면 --plan 이 낸 값을 그대로 씀
load_plan() {
  DESIGN="${PLAN_DESIGN:-0}"
  WITH_LONG="${PLAN_LONG:-0}"
  SKIP_E2E="${PLAN_SKIP_E2E:-0}"
  if [ -n "${PLAN_E2E_APPS:-}" ]; then export E2E_APPS="$PLAN_E2E_APPS"; fi
  # 고른 프로젝트 · spec (--plan 의 e2e_args · 한 줄 JSON 배열) — build-e2e 는 decide() 를 안 불러 여기서 받음 (작업 0500)
  if [ -n "${PLAN_E2E_ARGS:-}" ]; then
    E2E_ARGS=()
    while IFS= read -r a; do E2E_ARGS+=("$a"); done < <(node -e 'for (const a of JSON.parse(process.env.PLAN_E2E_ARGS)) console.log(String(a))')
  fi
  LAYERS="${PLAN_LAYERS:-}"
  STORY_APPLIES="${PLAN_STORY:-0}"
  if [ "${PLAN_SPEC_OK:-0}" != "1" ]; then spec_fail=1; fi
  if [ "${PLAN_PRE_OK:-0}" != "1" ]; then pre_fail=1; fail=1; fi
}

MODE="${PLAN_MODE:-}"
[ -n "$MODE" ] || MODE=$(node .agents/scripts/loop-mode.mjs)
echo "🔁 루프: $MODE"

case "$CMD" in
  all)
    check_pre
    decide
    for s in typecheck lint test; do step_script "$s"; done
    step_build_e2e
    pick_layers
    step_storybook
    design_line
    step_harness
    result_line "완료라고 말해도 됨" "아직 완료 아님"
    ;;
  plan)
    check_pre
    decide
    pick_layers
    PLAN_OUT="mode=$MODE
design=$DESIGN
long=$WITH_LONG
skip_e2e=$SKIP_E2E
e2e_apps=${E2E_APPS:-}
e2e_args=$(node -e 'console.log(JSON.stringify(process.argv.slice(1)))' -- ${E2E_ARGS[@]+"${E2E_ARGS[@]}"})
story=$STORY_APPLIES
layers=$LAYERS
spec_ok=$((1 - spec_fail))
pre_ok=$((1 - pre_fail))"
    echo ""; echo "$PLAN_OUT"
    if [ -n "${GITHUB_OUTPUT:-}" ]; then echo "$PLAN_OUT" >> "$GITHUB_OUTPUT"; fi
    result_line "판정 단계만 (완료 판정은 gate)" "아직 완료 아님"
    ;;
  step)
    # typecheck · lint · harness 는 판정 값을 쓰지 않음 — 보호 파일 승인(ALLOW_PROTECTED)은 --plan 에만 있어 여기서 다시 검사하지 않음
    case "$STEP" in
      test | build-e2e | storybook)
        if [ -n "${PLAN_MODE:-}" ]; then
          load_plan
          # 작업 기록 · 보호 파일 실패는 --plan 작업이 이미 FAIL 로 냄 — test 결과에는 섞지 않음
          [ "$STEP" = "test" ] && fail=0
        else
          [ "$STEP" = "test" ] || check_pre
          decide
          pick_layers
        fi ;;
    esac
    case "$STEP" in
      typecheck | lint | test) step_script "$STEP" ;;
      build-e2e) step_build_e2e ;;
      storybook) step_storybook ;;
      harness) step_harness ;;
    esac
    design_line
    result_line "단계 $STEP 만 (완료 판정은 gate)" "단계 $STEP · 아직 완료 아님"
    ;;
esac
exit "$fail"
