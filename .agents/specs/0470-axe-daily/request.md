# 요청 원문 (0470 · 매일 반응형 점검에 접근성 자동 점검 · #551)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261204073925-958d023202c27c3d · .tmp/axe-daily/task.md · 12-04 07:39Z)

## 작업서 (작업 0470): 매일 04:00 반응형 점검에 axe 접근성 점검 붙이기

보낸 쪽: claude-desktop · 받는 쪽: dev-lead@hav · 이슈 #551 · 리포트 #549 · 오늘 날짜 이슈 #601

## 요청 원문
"그리고 접근성 점검 axe단다고 했잖아 이거 4시에 돌떄 그떄 단다고 했나?" → (확인: 완료 체크돼 있으나 붙어 있지 않음) → "작업서 써서 넘기고 오늘부터 이슈 만들때 오늘 날짜 이슈 크게 만들고 그 밑으로 createsubisuu로 만들어서 관리해줘" (12-04 금)

## 배경
- #551 진행 순서 "막는 장치: 매일 04:00 반응형 점검에 axe 추가 · 리포트 #549 에 접근성 결과 줄" 이 [x] 로 체크됨
- 실제: axe 패키지 없음 · `e2e-responsive` · `responsive.yml` · 리포트 스크립트 어디에도 axe 없음 · 12-04 리포트에 접근성 줄 없음
- `e2e/a11y-first.spec.ts` 는 1차 수정 3가지 유지 확인만 · axe 실행 아님

## 보호 파일 (사용자 승인 필요 · PR 에 harness-approved 라벨은 사용자가 닮)
- `package-lock.json` (axe 패키지 추가)
- `.agents/scripts/responsive-report.mjs` (리포트에 접근성 줄)
- `.github/workflows/responsive.yml` 은 되도록 바꾸지 않음 · 바꿔야 하면 plan 에 이유
- PR 올리면 claude-desktop 에 "라벨 필요" 알림 → 사용자에게 요청

## 고침
1. `@axe-core/playwright` 를 apps/web devDependencies 에 추가 (다른 패키지 버전은 올리지 않음)
2. `apps/web/e2e-responsive/` 에 axe 점검 spec
   - 대상: `/` · `/currencies` · `/currencies/USD` · `/prices` · `/flights` · `/calc` · `/about` × 375 · 1280
   - 크롬 프로젝트만 (세 엔진 반복 안 함)
   - 규칙: WCAG 2.0 · 2.1 · 2.2 A/AA (#551 1차 기준과 같음)
   - 움직임 오탐 줄이기: 움직임 줄이기 설정(reduced motion)으로 열기 · 인트로 끔(지금 설정 그대로)
   - 상단 환율 띠(`.rt-name` · `.rt-amount`) 색 대비는 시안 결정 전까지 제외 · 제외 이유를 spec 주석에
   - 위반이 있어도 점검 전체를 실패로 만들지 않음(머지 · 리포트를 막지 않음) · 결과는 JSON 에 남김
3. `responsive-report.mjs`: 리포트 댓글에 접근성 줄 하나
   - 예: "접근성 위반 0" 또는 "접근성 위반 3 (color-contrast 2 · region 1) · 페이지 /prices"
   - 텔레그램 요약에도 같은 한 줄
4. #551 진행 순서의 "막는 장치" 체크: 머지 전까지 [ ] 로 되돌리고, 다음 04:00 리포트에 접근성 줄이 찍힌 뒤 [x]

## 확인 (test · #348 ③ 동작)
- 리포트 스크립트: axe 결과 있음 · 위반 0 · 위반 있음 · axe 결과 파일 없음 → 각각 접근성 줄 문구 (단위)
- axe spec: develop 미리보기(RESP_BASE)로 한 번 실행 · 위반 수 기록 (plan 에)
- 로컬은 새로 쓰거나 고친 테스트 파일만

## 접근성
- 이 작업 자체가 접근성 점검 · 화면 변경 없음

## 반영
- PR 제목 "작업 NNNN: 매일 반응형 점검에 접근성 자동 점검"
- PR 본문: 불릿 한 줄 = 사실 하나 · 명사형 · 측정값 · 파일 경로 · 테스트 개수 넣지 않음 · 서명 줄 금지
- 라벨 accessibility
- 이슈를 새로 만들 일이 생기면 오늘 날짜 이슈(#601)의 하위 이슈로 (아래 규칙)

## 오늘부터 이슈 규칙 (사용자 지시 · 12-04)
- 그날 날짜 이슈("일일 기록 YYYY-MM-DD (요일)")를 먼저 크게 만들고, 그날 새로 만드는 이슈는 모두 그 아래 하위 이슈(sub-issue)로 연결
- 연결: `gh api -X POST repos/kyungchan3007/agents-auto-web/issues/<날짜 이슈 번호>/sub_issues -F sub_issue_id=<새 이슈의 id(번호 아님)>` · id 는 `gh api repos/kyungchan3007/agents-auto-web/issues/<번호> --jq .id`
- 날짜 이슈가 아직 없으면 claude-desktop 에 먼저 알림 (날짜 이슈는 claude-desktop 이 만듦)

