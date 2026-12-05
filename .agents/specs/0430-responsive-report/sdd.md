# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- responsive-report.mjs: Playwright JSON 결과 → 댓글 글 · 텔레그램 요약 한 줄을 만드는 순수 함수 + 얇은 진입점
- 시각은 실제 실행 시각(한국 시간)
- playwright.responsive.config.ts: CI 에서 JSON 리포터 결과 파일 추가 (list 유지)
- responsive.yml
  - 점검 단계에 따로 시간 제한 · 댓글 · 텔레그램 단계 여유 확보
  - 댓글 · 텔레그램 단계 `if: always()` · 텔레그램은 continue-on-error
  - security-audit.yml 의 이슈 · 텔레그램 단계를 본뜸 · 권한 issues: write
- quiet-paths.mjs: apps/<앱>/e2e-responsive/ 모양 따로 맞춤

## 파일 계획
- .agents/scripts/responsive-report.mjs · responsive-report.test.mjs
- .agents/scripts/quiet-paths.mjs · 기존 quiet-paths 판정 테스트 파일
- apps/web/playwright.responsive.config.ts
- .github/workflows/responsive.yml
- .agents/specs/0430-responsive-report/**
- .agents/orchestration/TASKS.md

## 위험
- 시간 초과 시 결과 파일이 없어 댓글 단계가 깨질 가능성 · 결과 없음 분기로 처리
- 보호 파일 변경이라 사람 승인 필요

## 검증 계획
- 단위(test 먼저 · 실패 확인): 성공 · 실패 여러 개 · 결과 파일 없음 · 판정 목록 세 경우
- PR CI gate · main 반영 뒤 손 실행 1회

## 계획과 달라진 점
- 설정 파일 playwright.responsive.config.ts 가 점검 폴더 밖이라 main PR e2e 판정이 여전히 "필요" · 작업 0431 로 이어짐
