# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test 먼저: lockfile-impact.test.mjs 에 경우 추가
  - responsive 설정 파일만 → 불필요
  - playwright.config.ts → 필요
  - 다른 깊이 · 비슷한 이름 → 필요
- builder: quiet-paths.mjs 의 RESPONSIVE_DIR 옆에 apps/<앱>/playwright.responsive.config.ts 패턴 추가

## 파일 계획
- .agents/scripts/quiet-paths.mjs
- .agents/scripts/lockfile-impact.test.mjs
- .agents/specs/0431-responsive-config-quiet/**
- .agents/orchestration/TASKS.md

## 위험
- 패턴이 넓으면 실제 e2e 가 필요한 설정 변경까지 건너뜀 · 경계 테스트로 막음
- 보호 파일 변경이라 사람 승인 필요

## 검증 계획
- 단위 테스트 (e2e 없음)
- PR CI gate · 이후 main PR 판정 확인

## 계획과 달라진 점
- 기록 없음
