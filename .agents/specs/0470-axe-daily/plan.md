# 0470 매일 04:00 반응형 점검에 axe 접근성 점검 (Quick · #551)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

## 고칠 것
- `@axe-core/playwright` 를 apps/web devDependencies 에 (다른 패키지 버전 올리지 않음)
- `apps/web/e2e-responsive/` axe spec: 7페이지 × 375 · 1280 · 크롬만 · WCAG 2.0 · 2.1 · 2.2 A/AA · reduced motion · 인트로 끔 · 환율 띠 `.rt-name` · `.rt-amount` 색 대비 제외(주석에 이유) · 위반이 있어도 점검 실패 아님 · 결과 JSON
- `responsive-report.mjs`: 리포트 댓글 · 텔레그램에 접근성 한 줄
- `responsive.yml` 은 되도록 그대로 (바꾸면 여기에 이유)
- #551 "막는 장치" 는 lead 가 [ ] 로 되돌림 · 첫 04:00 리포트에 접근성 줄이 찍히면 [x]

## 보호 파일 (사용자 승인 · harness-approved 는 사용자가)
- package-lock.json · .agents/scripts/responsive-report.mjs · .agents/scripts/responsive-report.test.mjs (테스트도 .agents/scripts/** 보호 경로 · test 발견) · (필요하면) .github/workflows/responsive.yml

## 구현 판단
- axe 결과는 `test-results/axe/*.json` → 리포트 스크립트가 결과 JSON 옆 폴더를 읽음 (`responsive.yml` · playwright 설정 안 바꿈)
- axe 점검 칸도 화면 크기 점검의 통과 · 실패 수에 같이 셈 (위반으로는 실패하지 않고, 페이지를 못 열면 실패 목록에 나옴)
- lockfile: `@axe-core/playwright` 추가 · 그 패키지가 요구해 `axe-core` 4.14.0 → 4.14.1

## 파일 계획
- apps/web/package.json
- package-lock.json
- apps/web/e2e-responsive/**
- apps/web/playwright*.ts
- .agents/scripts/responsive-report.mjs
- .agents/scripts/responsive-report*.test.mjs
- .github/workflows/responsive.yml
- .agents/specs/0470-axe-daily/**
- .agents/orchestration/TASKS.md

## 확인 (test · #348 ③)
- 리포트 스크립트 단위: axe 결과 있음 · 위반 0 · 위반 있음 · 결과 파일 없음 → 접근성 줄 문구
- axe spec 을 develop 미리보기(RESP_BASE)로 한 번 · 위반 수를 여기에 기록

## 확인 결과 (test · 12-04)
- develop 미리보기(`https://develop-agents-auto-web.developfff.workers.dev`) axe 점검 14칸 모두 완료 (크롬 · 375 · 1280)
- 리포트에 찍히는 줄: "접근성 위반 4 (label-content-name-mismatch 4) · 페이지 /, /currencies, /prices, /flights"
- 위반 내용: 보이는 글과 접근 이름(aria-label)이 어긋난 링크 · 버튼 (WCAG 2.5.3 · axe 의 실험 규칙) · 색 대비 등 다른 위반은 없음 · 화면 고침은 이 작업 밖
