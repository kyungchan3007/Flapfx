# 계획

## 무엇을 · 왜
- main 은 운영(운영 사이트 · API), admin 브랜치는 어드민만 배포한다. 그런데 main 으로 가는 PR 의 전체 e2e 가 어드민 e2e 까지 돌아서, 어드민 실패가 운영 반영을 막았다(2026-11-30 #487 · 어드민 `company-nav.spec.ts:315`).
- 나눔:
  - main 으로 가는 PR 의 전체 e2e 는 운영 사이트(apps/web)만 돈다.
  - 어드민 e2e 는 admin 브랜치에 올라갈 때(push) 새 워크플로가 돈다. 실패해도 운영 · main 에는 영향이 없다.
- 로컬 · develop PR 규칙은 그대로(develop PR 은 build 까지 · 로컬은 바꾼 spec 만).

## 애매한 곳
- admin push 의 어드민 e2e 가 실패하면 배포를 막을지: Cloudflare(flapfx-admin)는 admin 브랜치를 따로 빌드 · 배포하므로 이 워크플로는 결과만 알린다(막지 않음). (가정)
- 넓은 화면 · 휴대폰 둘 다 돈다(main PR 전체 e2e 와 같은 범위). (가정)

## 파일 계획
- scripts/e2e.mjs — `E2E_APPS` 환경 변수(쉼표로 나눈 앱 이름 · 없으면 web,admin 둘 다)로 돌릴 앱을 고름
- .agents/checks.sh — CI PR 대상이 main 이면 `E2E_APPS=web` (보호 파일 · 사용자 원문 "지금 나눠")
- .github/workflows/admin-e2e.yml — 새 워크플로: admin push · 수동 실행 때 어드민 빌드 + 어드민 e2e (보호 파일 · 같은 원문)
- .agents/scripts/harness.test.mjs — checks.sh 가 main 대상에서 운영 e2e 만 고르는지 확인 (보호 파일 · 같은 원문)
- .agents/orchestration/team.md · .agents/orchestration/verdict.md — "전체 e2e 는 main PR" 문장에 "운영만 · 어드민은 admin push" 를 더함
- .agents/orchestration/TASKS.md — 0409 행
- .agents/specs/0409-admin-e2e-split/**

## 계획 밖 변경 이유
<!-- 경고가 뜬 파일과 이유: - path/to/file — 이유 -->

## 완료 기준
- [ ] bash .agents/checks.sh PASS (CI gate)
- [x] `E2E_APPS=web node scripts/e2e.mjs --list` 가 apps/web 만 · `E2E_APPS=admin` 이 apps/admin 만 · 없으면 둘 다
- [x] 하네스 테스트가 main 대상 → web 만을 확인

## 허점
<!-- 이번 작업에서 드러난 실수·구멍. 같은 허점이 두 번 나오면 하네스(검사·훅·린트)로 막는다 -->
- 배포 브랜치를 나눌 때(작업 0368) 검사 범위는 같이 나누지 않아, 어드민 실패가 main 반영을 막을 수 있는 구멍이 남아 있었다.
