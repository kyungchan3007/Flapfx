# 계획

## 무엇을 · 왜
- 매일 05:30 보안 점검(npm audit → 이슈 열고 닫기)을 매일 한국 07:00 보안 리포트로 바꾼다. 이슈 #522.
- 한 회차에서 하는 일: main 기준으로 Dependabot 열린 경고(Secret DEPENDABOT_ALERTS_TOKEN)와 `npm audit --package-lock-only` 결과를 읽는다 → 라벨 `security-report` 리포트 이슈 하나(없으면 만들고 고정)에 회차 댓글을 단다 → 텔레그램으로 요약과 댓글 링크를 보낸다.
- 고칠 것이 나와도 자동으로 고치지 않는다. 사람이 확인한 뒤 별도 작업으로 한다.
- 작업 종류 ③(동작이 바뀜): 리포트 글 만드는 순수 함수의 단위 테스트를 새로 쓴다. e2e 없음.

## 나누기 (테스트 먼저 → 구현)
1. test: `.agents/scripts/security-report.test.mjs` 를 먼저 쓴다(FAIL 확인 · 커밋). 경우 네 가지:
   - 이상 없음: `✅ YYYY-MM-DD 07:00 · 이상 없음 (Dependabot 경고 0 · npm audit 0)` 형식
   - 고칠 것 있음: `⚠️ … · 심각 n · 높음 n · 보통 n` 머리 + 심각도별 표(패키지 · 지금 버전 → 고쳐지는 버전 · 범위 · 새 경고 여부 · 경고 링크) + `@kyungchan3007`
   - 새 경고 판정: 직전 회차 댓글에 없던 경고 번호만 "새 경고"
   - 경고 읽기 실패: "경고 읽기 실패(HTTP 코드)" 를 적고 npm audit 결과는 그대로 · 숫자를 지어내지 않음
   - 날짜 · 시각은 넘겨받은 실행 시각을 한국 시간으로 표시
   - `package.json` 의 `test:harness` 처럼 `node --test` 로 돌게 한다(CI 에서 돌게 하는 연결이 필요하면 test 가 lead 에게 알림).
2. builder: 테스트를 통과시키는 구현
   - `.agents/scripts/security-report.mjs`: 순수 함수(경고 목록 · audit json · 직전 댓글 · 실행 시각 → 댓글 본문 · 텔레그램 요약) + CLI 입구
   - `.github/workflows/security-audit.yml` 을 07:00 리포트로 바꿈: `cron: "0 22 * * *"` + `workflow_dispatch` · 05:30 예약 지움 · `actions/checkout` 에 `ref: main` · 경고 API 는 `GH_TOKEN: ${{ secrets.DEPENDABOT_ALERTS_TOKEN }}` · 이슈 · 댓글은 기본 토큰 · 토큰 값은 로그에 찍지 않음 · 텔레그램(`TELEGRAM_BOT_TOKEN` · `TELEGRAM_CHAT_ID`) 실패해도 댓글은 남김
   - 리포트 이슈: 라벨 `security-report` 열린 이슈를 찾고 없으면 만듦(제목 "보안 점검 리포트" · 담당자 kyungchan3007 · 고정) · 닫지 않음
   - 옛 `.agents/scripts/audit-report.mjs` 는 지우지 않는다(`.agents/scripts/harness.test.mjs` 가 가져다 씀). npm audit 숫자 세기는 새 스크립트에서 다시 써도 된다.
   - 문서: 지금 `docs/architecture.md` · `.agents/orchestration/verdict.md` 에는 보안 점검 줄이 없다(lead 확인 · 12-02). `docs/architecture.md` 에 자동 실행 표가 있으면 07:00 보안 리포트 한 줄을 더하고, 없으면 문서는 바꾸지 않는다.
3. test: 단위 테스트 · 하네스 테스트 · typecheck · lint 를 로컬에서 돌리고 lead 에게 보고 · 워크플로 문법은 actionlint 가 있으면 돌림

## 애매한 곳
- 머지: 작업서에는 "gate 통과 즉시 develop 머지"로 되어 있으나, 이번 세션의 사용자 지시에 따라 사람이 "머지해" 한 뒤에만 머지한다. (확인됨: 사용자 세션 지시)
- 보호 파일(`.github/workflows/**` · `.agents/scripts/**`)을 바꾸므로 PR 에 사용자가 `harness-approved` 라벨을 달아야 gate 가 통과한다. lead 는 라벨을 달지 않는다. (확인됨: 작업서 · team.md)
- 예약 · 손 실행은 기본 브랜치(main)에 있어야 돈다. develop 머지만으로는 동작하지 않고, main 반영은 사용자가 말할 때 한다. (확인됨: 작업서)
- 옛 점검 이슈(라벨 `security-audit` · #143 ~ #515)는 그대로 둔다. (확인됨: 작업서)

## 파일 계획
- .github/workflows/security-audit.yml
- .agents/scripts/security-report.mjs
- .agents/scripts/security-report.test.mjs
- package.json (단위 테스트 실행 연결이 필요할 때만 · scripts 한 줄)
- docs/architecture.md (자동 실행 표가 있을 때만 한 줄)
- .agents/specs/0423-security-report/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람이 "머지해" 한 뒤 develop 머지
- [ ] main 반영 뒤 claude-desktop 이 workflow_dispatch 로 한 번 돌려 댓글 · 텔레그램 도착 확인 (이 PR 범위 밖)

## 허점
-
