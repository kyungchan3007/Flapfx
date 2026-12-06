# SDD — 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 워크플로 `.github/workflows/data-check.yml` (workflow_dispatch 만 · permissions contents: read)
  1. checkout · node 22 · npm ci
  2. D1 읽기: `wrangler d1 execute hav-db --remote --json --command` 로 최근 기간 · 필요한 열만 (기존 gsc-sync.yml 방식 · CLOUDFLARE_API_TOKEN · CLOUDFLARE_ACCOUNT_ID)
  3. 스크립트 실행 → 리포트를 GITHUB_STEP_SUMMARY 에 · 문제 있음 표시를 출력
  4. 텔레그램은 실행마다 (문제 없으면 '이상 없음' · 있으면 항목 요약 · responsive.yml 방식 · 설정 없으면 건너뜀)
- 스크립트 `apps/api/scripts/data-check.ts` (기존 수집 스크립트 자리): 읽은 JSON → 코드 검사 → (키 있으면) LLM → 마크다운 리포트
- 코드 검사 규칙은 순수 함수 `apps/api/scripts/data-check-rules.ts` (입력: 행 배열 · 오늘 · 기준값 → 결과 목록) · 단위 테스트는 이 규칙만
- LLM: Anthropic Messages API 를 fetch 로 한 번 · 작은 모델(claude-haiku-5-5) · 결과 + 최근 값 요약만 · 응답은 리포트에 글로만 붙임(지시로 쓰지 않음) · 실패 · 키 없음이면 건너뜀

## 대안 · 트레이드오프
- 공개 API(/v1/...)로 읽기: 토큰은 없어도 되지만 수집 출처(예비 출처 표시 등) 열이 없을 수 있음 → D1 직접 읽기
- 이슈 댓글로 남기기: 사용자 요청으로 지금은 하지 않음

## 파일 계획
- lead: `.agents/specs/0497-data-check/**`
- test (테스트 먼저): `apps/api/scripts/data-check-rules.test.ts` (새로)
- builder (구현)
  - `.github/workflows/data-check.yml` (새로 · 보호 파일 · 사용자가 만들라고 함)
  - `apps/api/scripts/data-check.ts` (새로)
  - `apps/api/scripts/data-check-rules.ts` (새로)
  - `apps/api/vitest.config.ts` (include 에 `scripts/**/*.test.ts` · 지금은 src 만 돌아 규칙 테스트가 빠짐 · test 지적)
  - 변경 기록: 스크립트만이라 운영 동작 변화 없음 → 필요 없으면 두지 않음 · 게이트가 요구하면 `@hav/api` patch 이고 PR "## 버전 등급" 칸 · 사용자 확인

## 계획 밖 변경 이유

## 위험
- D1 읽기 한도: 최근 기간(환율 10일 · 항공권 7일 · 월 자료 최근 달)만 · 필요한 열만
- 비밀값 노출: 명령 줄 · 요약에 키를 쓰지 않음 · env 로만
- LLM 응답이 지시처럼 보이는 글: 리포트에 인용으로만 · 실행 흐름에 쓰지 않음
- 테이블 · 열 이름: apps/api/drizzle 스키마 기준 · 지어내지 않음
- 보호 파일: harness-approved 는 사용자만 · lead 가 붙이지 않음

## 검증 계획
- 작업 종류: ③ 새 동작 → 규칙마다 단위 테스트
- 워크플로는 이 PR 에서 돌리지 않음(손으로 실행 · 비용) · yaml 문법 · schedule 없음만 확인
- 스크립트는 저장된 예시 JSON 으로 로컬 실행해 리포트 모양 확인(키 없이)

## 계획과 달라진 점
- 입력 파일이 없으면 스크립트가 오류로 끝남(test 참고): 앞 단계 wrangler 가 먼저 실패해 실제 영향이 적어 그대로 둠
- `apps/api/vitest.config.ts` 를 파일 계획에 더함: scripts 아래 테스트가 단위 테스트에 들어가지 않았음
