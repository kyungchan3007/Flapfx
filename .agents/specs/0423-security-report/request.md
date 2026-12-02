# 요청 원문

출처: claude-desktop 작업서(qitem-20261202064028-793912feff54c478 · .tmp/security-patch/task.md) · 사용자 승인 "넘겨"

# 매일 07:00 보안 리포트 (이슈 #522)

## 요청 원문 (요약하지 말고 request.md 에 그대로)
"지금 이슈중에 보안패치 자동화 라는게 있을거야 이거 확인만 좀 해볼래 https://github.com/kyungchan3007/agents-auto-web/issues/522"
"디펜다봇 설정은 내가 켤게, 작업서 준비해줘"
"main만 받을거고 게이트 이거 정해야해 어떻게 할건지 아마 이슈에 있을건데 / 그리고 새벽에 하는거 지우고 아침 7시로 해줘 그리고 매일이야 / 락파일 승인은 지금 그대로 / ㅏ직 팀에 넘기지말고 메인 게이트부터 정리하고 넘겨"
"최대한 불필요한 CI 과정은 뺴고 싶거든 지금 기능 버그는 메인 까지 갈필요없어 보고만 해 … 아직 작업하지마 하나하나 다시 정할거야"
"놉놉 디펜드봇도 develop으로다 하는거야 main 기준으로 검사를 하겠지만 develop으로 브렌치 만들고 main으로 머지하지마 그리고 검사가 일어날때 마다 이슈 항상 리포트 형태로 있어야해"
"1번으로 하고 리포트는 이슈 하나에 댓글로 그리고 디펜드봇이 경고하는게 우리 이슈에 자동으로 열수 있게 못하나"
"Actions 로 하는 방법: 매일 07:00 보안 점검 워크플로가 GitHub API 로 열린 Dependabot 경고 목록을 읽습니다. 그리고 같은 회차의 npm audit 결과와 함께 리포트 이슈에 댓글로 올립니다. 새 경고가 생기면 그 회차 댓글에 패키지, 심각도, 고쳐지는 버전이 그대로 찍힙니다. 이게 좋겠다"
"그치그치 그이후에 내가 확인하고 에이전트팀이 일하면 되는거 아니야?"
"그치그치 이거도 텔레그램으로 주면 될거 같아" / "매회차"
"그 이슈를 만들고 댓글을 계속 단다는거지?" → 네
"넘겨"

## 루프
Quick (워크플로 하나 바꾸기 · 계약 변화 없음). 보호 파일(`.github/workflows/**`)이라 PR 에 사용자 `harness-approved` 라벨 필요.

## 이미 끝난 것 (claude-desktop · 12-02)
- Dependabot: 경고(alerts) 켬 · 자동 보안 PR(security updates) 끔 (사용자 설정 · `automated-security-fixes` enabled=false 확인).
- 열린 경고 수정: #523 · #524 닫고 develop PR #528 로 옮겨 머지(cross-spawn 7.1.2 · minimatch 11.0.10).
- 보호 파일 실패 때 긴 단계 건너뛰기: #529 머지.
- 경고 읽기 권한 시험: 워크플로 기본 토큰(GITHUB_TOKEN)은 `GET /repos/{owner}/{repo}/dependabot/alerts` 가 HTTP 403(`security-events: read` 를 줘도 같음 · PR #530). 사용자가 Secret `DEPENDABOT_ALERTS_TOKEN`(fine-grained · Dependabot alerts 읽기 전용)을 넣었고 Actions 에서 HTTP 200 · 열린 경고 4개 읽힘 확인(PR #531). 두 PR 모두 닫음.
- 이슈 #522 에 결정 내용 댓글.

## 할 일
1. **`.github/workflows/security-audit.yml` 을 07:00 보안 리포트로 바꿈** (새 파일로 만들면 옛 파일은 지움)
   - 예약: 매일 한국 07:00 = `cron: "0 22 * * *"` (UTC) + `workflow_dispatch`(손으로). 05:30 예약은 지움.
   - main 기준: `actions/checkout` 에 `ref: main`.
   - 읽기 1 — Dependabot 경고: `GH_TOKEN: ${{ secrets.DEPENDABOT_ALERTS_TOKEN }}` 로 `GET /repos/{owner}/{repo}/dependabot/alerts?state=open&per_page=100`. 패키지 · 심각도 · 범위(runtime/development) · 지금 영향 범위 · 고쳐지는 버전(first_patched_version) · 경고 번호.
   - 읽기 2 — `npm audit --package-lock-only --json` (설치 없이 lockfile 만 · prod/all).
   - 토큰이 없거나 API 가 실패하면 그 사실을 리포트에 "경고 읽기 실패(HTTP 코드)" 로 적고 계속(숫자를 지어내지 않음). 토큰 값은 로그에 찍지 않음.
2. **리포트 이슈 하나에 회차마다 댓글**
   - 이슈: 라벨 `security-report` 이 붙은 열린 이슈를 찾고 없으면 만듦(제목 예: "보안 점검 리포트"). 고정(pin) · 닫지 않음 · 담당자 kyungchan3007.
   - 댓글 형식 (이상 없음): `✅ 2026-12-03 07:00 · 이상 없음 (Dependabot 경고 0 · npm audit 0)`
   - 댓글 형식 (고칠 것 있음): `⚠️ 2026-12-03 07:00 · 심각 1 · 높음 1 · 보통 2` → 심각도별 표(패키지 · 지금 버전 → 고쳐지는 버전 · 범위 · 새 경고 여부 · 경고 링크) → `@kyungchan3007` 로 알림.
   - "새 경고" 판정: 직전 회차 댓글에 없던 경고 번호.
   - 날짜 · 시각은 실제 실행 시각(한국 시간). GitHub 예약 지연은 그대로 둠.
   - 옛 점검 이슈(라벨 `security-audit` · #143 ~ #515)는 그대로 둠 · 더 만들지 않음.
3. **텔레그램 매 회차** — Secret `TELEGRAM_BOT_TOKEN` · `TELEGRAM_CHAT_ID`(사이트 감시와 같은 값) · 댓글 요약 + 리포트 댓글 링크 · 실패해도 리포트 댓글은 남김.
4. 문서: `docs/architecture.md` 자동 배포 · 검사 표의 보안 점검 줄, `.agents/orchestration/verdict.md` 에 해당 내용이 있으면 맞춤.

## 하지 않는 것
- PR 게이트 · main 게이트에 보안 검사 추가 없음.
- Dependabot PR · `dependabot.yml` 없음(자동 PR 은 껐음).
- 기능 버그는 이번 범위 밖(사이트 감시 · CI 가 알리면 사람이 확인 뒤 별도 작업).
- 고칠 것이 나와도 자동으로 고치지 않음 — 사용자 확인 → claude-desktop 이 작업서로 lead → 팀이 develop 으로.

## 테스트
- 리포트 글 만드는 부분을 순수 함수 · 스크립트로 떼면 그 단위 테스트(이상 없음 · 고칠 것 있음 · 새 경고 판정 · 경고 읽기 실패)만. e2e 없음.
- 머지 뒤 claude-desktop 이 `workflow_dispatch` 로 한 번 돌려 리포트 댓글 · 텔레그램 도착 확인.

## 반영
- develop PR → 사용자 `harness-approved` → gate 통과 즉시 develop 머지. 예약 · 손 실행은 기본 브랜치(main)에 있어야 돌므로 main 반영 때부터 동작(사용자가 반영을 말할 때).
- 커밋 · PR 에 서명 줄 금지 · PR 본문에 내부 절차 문장 금지.

