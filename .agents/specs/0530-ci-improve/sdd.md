# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근 (단계마다 커밋 하나)
1. concurrency
   - checks.yml 최상위에 concurrency 추가 · cancel-in-progress: true
   - group: `${{ github.workflow }}-${{ (github.event_name != 'pull_request' || (contains(fromJSON('["labeled","unlabeled"]'), github.event.action) && github.event.label.name != 'harness-approved')) && github.run_id || github.event.pull_request.number }}`
     - main push 와 종류 라벨 이벤트는 실행마다 따로 그룹 → 아무것도 취소 안 함
     - PR 의 푸시 · harness-approved 라벨은 PR 번호 그룹 → 앞 실행 취소
   - e2e-merge 의 `always()` → `!cancelled()` (샤드 실패 때는 그대로 돎)
2. 리포트 · trace
   - playwright.config.ts `trace: "on-first-retry"` (CI retries 1 · 다시 돌 때만 기록)
   - checks.yml e2e-merge · develop-e2e.yml merge 단계: 합친 HTML 리포트 생성(`merge-reports --reporter=html`) · `if: failure()` 로 artifact 올림 · 보관 3일
   - develop-e2e 텔레그램 실패 알림에 리포트 artifact 주소(upload-artifact 의 `artifact-url` 출력)
3. if 정리 · 스크립트 삭제
   - 라벨 조건은 prep 에만 · 나머지 9개 job(gate 포함)은 `needs.prep.result != 'skipped'`
     - prep 이 건너뛰어지는 경우는 라벨 조건 하나뿐이라 뜻이 같음 · 새 출력값 만들지 않음
     - pre_ok 로 이미 걸러지는 job 도 같은 식으로 통일
   - .agents/scripts/stop-gate.mjs 삭제 (부르는 곳 없음 · 0419 에서 훅 등록 제거)

## 파일 계획
- .github/workflows/checks.yml
- .github/workflows/develop-e2e.yml
- apps/web/playwright.config.ts
- .agents/scripts/stop-gate.mjs (삭제)
- .agents/specs/0530-ci-improve/**

## 계획 밖 변경 이유

## 위험
- concurrency group 식이 틀리면 종류 라벨이 진행 중 검사를 취소 → 새 실행은 모두 건너뜀 → gate 없음
  - 확인: test 가 라벨 이벤트로 직접 확인
- 라벨 조건을 prep 에만 두면 always() 인 gate 가 prep skipped 에서 돌 수 있음 → `needs.prep.result != 'skipped'` 를 gate 에도
- trace 켜면 재시도 테스트만 기록 · 성공 테스트 비용 없음 · blob 크기 조금 늘어남
- 하네스 자체 테스트가 stop-gate.mjs 를 참조하면 실패 → builder 가 참조 먼저 확인

## 검증 계획
- builder: 구현 · 커밋 전 훅(바꾼 파일 lint)
- test: 완료 기준 네 경우 job 목록 비교(PR 실행 기록 · 이전 실행과 비교) · 라벨 이벤트 · 연달아 push 취소 · 일부러 실패시킨 e2e 확인용 PR(확인 뒤 닫음) · 결과를 trace 에
- CI gate (보호 파일이라 harness-approved 뒤 실행)

## 허점
-
