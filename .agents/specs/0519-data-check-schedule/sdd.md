# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `on:` 에 `schedule: - cron: "30 9 * * 1-5"` 한 줄 묶음 추가 (평일 18:30 KST)
- `workflow_dispatch:` 는 그대로
- 머리 주석: "손으로만 실행(workflow_dispatch) · 예약 없음" → "평일 18:30 KST 예약 + 손 실행 (작업 0519)"
- 리포트 댓글 (보탬 · 같은 PR)
  - 검사 단계의 `tee` 가 리포트(마크다운 · 스크립트 표준 출력)를 `$RUNNER_TEMP/out/report.md` 에도 쓰게 함 (스크립트는 안 바꿈)
  - 새 단계 "이슈 #704 댓글": 첫 줄 `## $(TZ=Asia/Seoul date +%F) 데이터 검증` + 빈 줄 + report.md → `gh issue comment 704 --body-file` · `GH_TOKEN: ${{ github.token }}` · `continue-on-error: true`
  - permissions 에 `issues: write` 추가 (contents: read 그대로)
- 검사 단계에 `shell: bash` (pipefail): 지금은 `| tee` 때문에 data-check.ts 가 죽어도 단계가 성공으로 보임 → 덜 된 리포트가 #704 에 올라가지 않게 (원래부터 있던 문제 · 같은 파일 한 줄)
- D1 사용량 (보탬 2)
  - 읽기 단계 끝에 두 줄 (실패해도 계속 · `|| true`): `npx wrangler d1 info hav-db --json > $d/d1-info.json` · `npx wrangler d1 insights hav-db --sort-by reads --limit 5 --json > $d/d1-top.json` (lead 가 쓰던 확인 방식 그대로)
  - data-check-rules.ts: 순수 함수 `checkD1Usage(info, top)` → 리포트 줄(rows_read_24h · rows_written_24h · 한도 대비 % · 위 5개 쿼리 앞 80자와 읽은 행 수) + 70% 넘으면 warn 이슈(`d1-reads-high` · `d1-writes-high`) · 받지 못한 값은 info 이슈(`d1-usage-missing`) 한 줄
  - data-check.ts: 두 파일을 읽어(없거나 깨져도 계속) 리포트에 "D1 사용량" 절 · LLM 에는 넘기지 않음(쿼리 글에 값이 섞일 수 있음)
  - 한도 상수: 읽기 5,000,000 · 쓰기 100,000 (무료 요금제 · 작업 0499 다음 D1 쓰기 줄이기 작업서 기준)
- 나머지(동시 실행 · 텔레그램)는 바꾸지 않음

## 파일 계획
- builder
  - .github/workflows/data-check.yml (보호 · 사용자 승인)
  - apps/api/scripts/data-check-rules.ts · apps/api/scripts/data-check.ts (보탬 2)
- test
  - apps/api/scripts/data-check-rules.test.ts (보탬 2: checkD1Usage)
- lead
  - .agents/specs/0519-data-check-schedule/**

## 계획 밖 변경 이유

## 위험
- 예약 실행에는 workflow_dispatch 입력이 없음 → 입력을 쓰는 단계가 있으면 기본값으로 도는지 확인
- 예약은 기본 브랜치(main)의 워크플로 파일로 돎 → develop 머지만으로는 예약이 켜지지 않음 · main 반영 뒤부터 돎 (첫 실행 보고 시점)
- wrangler d1 insights 가 CI 토큰 권한(Analytics 읽기)이 없으면 실패할 수 있음 → `|| true` 로 계속 · 리포트에 "받지 못함" · 머지 뒤 첫 실행에서 확인
- D1 읽기: 하루 한 번 읽기만 · 쓰기 없음 (0497 측정 범위 그대로)
- 리포트에 비밀값이 섞이지 않음: 리포트는 D1 값 · 검사 결과 · LLM 의견뿐 (0497 과 같음) · 이슈는 공개 저장소면 누구나 봄
- 비용: LLM 한 번 1원 안팎 · 평일만

## 검증 계획
- builder: actionlint(있으면) · YAML 문법 · 바꾼 파일 lint · 푸시
- test: 보탬 2 의 checkD1Usage 단위 (한도 % · 70% 경계 · 값 없음 · 위 5개 줄) · 워크플로 예약 · 댓글은 새 테스트 없음
- lead: PR 최신 커밋 gate · harness-approved 는 사용자 · 머지 뒤 첫 예약 실행 확인

## 허점
-
