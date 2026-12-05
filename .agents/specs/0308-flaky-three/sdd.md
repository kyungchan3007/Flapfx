# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- CI 로그(run 45032152627 · 45028362375)로 원인 확인
- admin.spec: 화면 이동 직후 스타일 전 두 메뉴가 함께 보여 링크 2개로 잡힘 → 화면 폭에 맞는 메뉴(aside · header) 하나에서 찾음
- currency-chart:163: 하이드레이션 전 눌러 무시됨 → hydrated 뒤에 누름
- currency-chips:248: 실패 메시지에 준비 표시 · html 표시 · 칩 줄 수 · 저장값을 남겨 다음 실패에서 원인 확인(조건 그대로)

## 파일 계획
- apps/web/e2e/admin.spec.ts · currency-chart.spec.ts · currency-chips.spec.ts · .agents/specs/0308-flaky-three/**

## 위험
- currency-chips 는 원인 미확인이라 다시 흔들릴 수 있음

## 검증 계획
- 로컬: 세 spec 을 `--repeat-each 3` 로 실행 · 270 통과
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
