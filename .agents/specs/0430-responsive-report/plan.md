# 계획

## 무엇을 · 왜
- 운영 화면 크기별 확인(responsive.yml) 결과가 GitHub 실행 기록에만 남아 사용자가 보지 못함. 성공 · 실패 · 시간 초과 모두 매 회차 리포트 이슈 댓글 + 텔레그램으로 남김(보안 리포트 0423 방식).
- gate 의 e2e 판정이 운영 사이트 대상 점검 폴더(apps/*/e2e-responsive/) 변경만으로 e2e 를 돌리지 않게 불필요 목록에 더함.
- 작업 종류: 워크플로 · 스크립트 추가 + 판정 목록 한 줄. 새 단위 테스트(리포트 글 · 판정 목록). e2e 없음.

## 나누기 (test 먼저 → builder → test 확인)
- test (먼저 · 실패 확인):
  - `.agents/scripts/responsive-report.test.mjs`: 리포트 글 만드는 순수 함수
    - 성공: `✅ YYYY-MM-DD HH:MM · 통과 n / n · 걸린 시간 n분` (한국 시간 · 실제 실행 시각)
    - 실패(여러 개): `⚠️ … · 실패 n / 전체` → 실패 목록(페이지 · 폭 · 브라우저 · 어긋난 내용 한 줄) → `@kyungchan3007`
    - 결과 파일 없음(시간 초과 · 중간 오류): `⛔ … · 점검이 끝나지 못함(시간 초과 등)` + 실행 링크
    - 텔레그램 요약 한 줄도 함께 돌려줌
    - 입력은 Playwright JSON 리포터 결과(실제 모양 그대로의 작은 표본)
  - 판정 목록 테스트(기존 quiet-paths · lockfile-impact · e2e-needed 테스트 쪽): `apps/web/e2e-responsive/responsive.spec.ts` 만 → 불필요 · `apps/web/e2e/home.spec.ts` → 지금처럼 · `apps/web/src/a.tsx` 와 섞이면 → 필요
- builder:
  - `.agents/scripts/responsive-report.mjs` (순수 함수 + 결과 파일 읽어 출력하는 얇은 진입점)
  - `.agents/scripts/quiet-paths.mjs`: `apps/*/e2e-responsive/` (지금은 앞부분 일치 목록이라 `apps/<아무 이름>/e2e-responsive/` 모양을 따로 맞춤)
  - `apps/web/playwright.responsive.config.ts`: CI 에서 JSON 리포터 결과 파일도 씀(list 유지)
  - `.github/workflows/responsive.yml`:
    - 점검 단계에 따로 시간 제한(job 25분 안에 댓글 · 텔레그램 단계 여유)
    - 댓글 단계 `if: always()`: 라벨 `responsive-report` 열린 이슈 찾기 · 없으면 만들기(제목 "반응형 점검 리포트" · 고정 · 담당자 kyungchan3007) · 닫지 않음
    - 텔레그램 `if: always()` · continue-on-error · 요약 한 줄 + 댓글 링크 · Secret `TELEGRAM_BOT_TOKEN` · `TELEGRAM_CHAT_ID`
    - `security-audit.yml` 의 이슈 · 텔레그램 단계를 본뜸 · 권한 `issues: write`
  - 자동 수정 없음

## 애매한 곳
- 머지: 작업서 · 전달문은 "gate 통과 즉시 develop 머지"이나, 이번 세션 사용자 지시에 따라 사람이 "머지해" 한 뒤에만 머지. (확인됨: 사용자 세션 지시)
- 보호 파일이라 PR 에 사용자가 `harness-approved` 라벨을 담. (확인됨: 작업서)
- "84" 는 지금 테스트 수 예시로 봄. 숫자는 결과 파일에서 셈(고정하지 않음). (추정)
- 재시도(retries 1)로 통과한 테스트는 통과로 셈. 실패 목록은 마지막 시도 기준. (추정)

## 파일 계획
- .agents/scripts/responsive-report.mjs · responsive-report.test.mjs
- .agents/scripts/quiet-paths.mjs · 판정 테스트 파일(lockfile-impact.test.mjs 또는 harness.test.mjs 중 기존 quiet-paths 테스트가 있는 곳)
- apps/web/playwright.responsive.config.ts
- .github/workflows/responsive.yml
- .agents/specs/0430-responsive-report/**
- .agents/orchestration/TASKS.md

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람이 "머지해" 한 뒤 develop 머지 · main 반영은 claude-desktop(0429 와 함께) · 첫 손 실행으로 댓글 · 텔레그램 확인

## 허점
-
