# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 바닥 띠 초점 고리: 밝은 유리 바탕 위 흰 고리라 안 보임 → 바닥 띠만 밝은 면 파랑 토큰(화면 수정)
- 일본 카드 높이 · 도착지 카드 모양: 이미 확정된 화면 기준으로 기대값 · 측정 대상 맞춤
- 반응형 겹침: 흐르는 hero 띠 항목은 겹침 검사에서 뺌
- 바닥 띠에 가려지는 버튼 · 금액 칩: 가리지 않는 위치에서 누르거나 측정
- 홈 링크 분리 오류: 원인 확인 뒤 테스트 수정
- 로컬은 고친 spec 만 · 전체는 #478 CI

## 파일 계획
- apps/web/src/shared/ticker/ticker.css · packages/ui/src/tokens.css (띠 고리 토큰 하나)
- apps/web/e2e/{focus-ring,country-summary,home-pill,home-redesign,resp-audit,resp-audit-check,tap-44,currency-sidebar,intro}.spec.ts 또는 그 도움 파일
- .agents/specs/0401-main-e2e-fix/** · .agents/orchestration/TASKS.md

## 위험
- 바꾸지 않은 spec 은 로컬 가드로 못 돌려 #478 전체 e2e 에서야 확인
- 흔들림 5개는 남음

## 검증 계획
- 고친 spec 로컬 실행 · 빌드에서 고리 색 · 칩 높이 직접 측정
- #478 전체 e2e

## 계획과 달라진 점
- apps/web/src/features/currencies/converter/converter.tsx: tap-44 실패가 화면 문제로 확인(좁은 폭 금액 칩 줄 간격 부족) · 세로 줄 간격만 넓힘 · claude-desktop 에 알림
- e2e/resp-audit-check.ts: 흐르는 띠를 겹침 · 넘침 판정에서 뺌
