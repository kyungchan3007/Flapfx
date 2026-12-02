# 계획

## 무엇을 · 왜
- 보안 리포트 "지금 버전" 칸이 경고 범위 밖 설치본(minimatch 3.1.5)을 보여 주고, 이미 고친 경고(minimatch 11.0.10 · cross-spawn 7.1.2)도 고칠 것처럼 표시한다(#538 첫 댓글). lockfile 에서 처음 찾은 같은 이름 버전을 쓰기 때문이다.
- 같은 이름의 모든 설치본 중 경고 범위(`vulnerable_version_range`)에 드는 것만 표시하고, 하나도 없으면 "고침 · 경고 닫힘 대기"로 따로 센다. 모두 닫힘 대기면 머리줄 ✅. 범위 해석 실패면 지금처럼 표시한다.
- 이슈 #522. 작업 종류 ③(동작이 바뀜): 단위 테스트를 새로 쓴다. e2e 없음.

## 나누기 (테스트 먼저 → 구현)
1. test: `.agents/scripts/security-report.test.mjs` 에 request.md "테스트" 네 경우 + 머리줄(닫힘 대기 n · 전부 닫힘 대기면 ✅)을 더하고 FAIL 확인 · 커밋 · 푸시. `versions` 입력 모양(같은 이름 여러 설치본 · 경로)을 정해 회신.
2. builder: `.agents/scripts/security-report.mjs` 구현(lockfile 의 모든 `node_modules/**/이름` 설치본 수집 · 범위 해석 `>= a, < b` · `<= b` 등 · 경로 짧게).
3. test: 단위 · 하네스 · typecheck · lint 로컬 확인 + main lockfile 과 오늘 경고 모양으로 한 번 돌려 minimatch · cross-spawn 이 닫힘 대기로 나오는지.

## 애매한 곳
- 머지: 작업서에는 "gate 통과 즉시 develop 머지"로 되어 있으나, 이번 세션의 사용자 지시에 따라 사람이 "머지해" 한 뒤에만 머지한다. (확인됨: 사용자 세션 지시)
- 보호 파일이라 PR 에 사용자가 `harness-approved` 라벨을 단다. lead 는 달지 않는다. (확인됨: 작업서)
- 범위 해석은 semver 라이브러리를 새로 넣지 않고 스크립트 안에서 한다(의존성 · lockfile 변경을 피함). (가정)

## 파일 계획
- .agents/scripts/security-report.mjs
- .agents/scripts/security-report.test.mjs
- .agents/specs/0426-report-version/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람이 "머지해" 한 뒤 develop 머지 · main 반영은 사용자가 말할 때

## 허점
-
