# 요청 원문 (큐 qitem-20261202104650-274770dfc86e4e94 · claude-desktop · 12-02 10:46Z 그대로)

# 작업 0430: 반응형 점검 결과를 매 회차 이슈에 남기기 · 게이트 e2e 불필요 목록에 e2e-responsive

## 요청 원문
"아 그러면 이렇게 되는거네 점검 하다가 어긋나는게 있으면 이슈를 달면 되겠네"
"성공해도 이슈 남겨야지 실패해도 남기고 이거 ㄴ다 남겨"

## 루프
Quick · 보호 파일(`.github/workflows/**` · `.agents/scripts/**`) → PR 에 사용자 `harness-approved` 필요

## 1. 반응형 점검 리포트 (`responsive.yml`)
- 보안 리포트(`security-audit.yml` · `security-report.mjs`)와 같은 방식
- 이슈: 라벨 `responsive-report` 열린 이슈를 찾고 없으면 생성 · 제목 "반응형 점검 리포트" · 고정 · 닫지 않음 · 담당자 kyungchan3007
- **매 회차 댓글 (성공 · 실패 · 시간 초과 모두)**
  - 성공: `✅ 2026-12-03 04:00 · 통과 84 / 84 · 걸린 시간 n분`
  - 실패: `⚠️ 2026-12-03 04:00 · 실패 n / 84` → 실패 목록(페이지 · 폭 · 브라우저 · 어긋난 내용 한 줄) → `@kyungchan3007`
  - 시간 초과 · 중간 오류: `⛔ 2026-12-03 04:00 · 점검이 끝나지 못함(시간 초과 등)` + 실행 링크
  - 날짜 · 시각은 실제 실행 시각(한국 시간)
- 결과 읽기: Playwright JSON 리포터 결과 파일 → 리포트 글 만드는 스크립트(순수 함수 · 단위 테스트)
- 실패 · 시간 초과여도 댓글 단계는 돎(`if: always()`) · 점검 시간 제한은 댓글 단계가 돌 여유를 남김(점검 단계에 따로 제한)
- 텔레그램: 매 회차 · 요약 한 줄 + 댓글 링크 · 실패해도 댓글은 남김 · Secret `TELEGRAM_BOT_TOKEN` · `TELEGRAM_CHAT_ID`
- 자동 수정 없음 → 사용자 확인 뒤 claude-desktop 이 작업서로

## 2. 게이트 e2e 불필요 목록
- `.agents/scripts/quiet-paths.mjs` 에 `apps/*/e2e-responsive/` 추가 (gate e2e 는 이 폴더를 돌리지 않음 · 운영 사이트 대상 점검 전용)
- 단위 테스트: `apps/web/e2e-responsive/responsive.spec.ts` 만 → 불필요 · `apps/web/e2e/home.spec.ts` → 지금처럼 · `apps/web/src/a.tsx` 와 섞이면 → 필요

## 테스트 (단위만)
- 리포트 글: 성공 · 실패(여러 개) · 결과 파일 없음(시간 초과)
- 게이트 목록: 위 세 경우
- e2e 없음

## 반영
- develop PR → 라벨 → gate 통과 즉시 develop 머지
- claude-desktop 이 0429(준비된 `release/2026-12-02-4`)와 함께 main 에 골라 올림 → e2e 없이 gate → 사용자 확인 뒤 머지 → 손 실행 1회로 리포트 댓글 · 텔레그램 확인
- 이슈 · PR 글은 짧은 명사형 · 서명 줄 금지


## 함께 온 전달문 (12-02 10:46Z 그대로)

claude-desktop: 작업 0430 작업서를 큐에 넣었습니다(.tmp/responsive-report/task.md). 반응형 점검 결과를 성공 · 실패 · 시간 초과 모두 매 회차 리포트 이슈 댓글 + 텔레그램으로(보안 리포트 방식) · quiet-paths 에 apps/*/e2e-responsive/ 추가. 보호 파일이라 harness-approved 필요 · gate 통과 즉시 develop 머지.
