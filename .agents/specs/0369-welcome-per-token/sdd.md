# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- localStorage 키를 토큰 이름마다 따로: `adm-gate-welcome-seen:<이름>`.
- 닫기 함수가 이름을 쓰므로 useCallback 의존 값에 이름 추가.
- 테스트 먼저(다른 회사 링크면 다시 뜸) → 구현.

## 파일 계획
- apps/admin/src/shared/gate/use-gate-welcome.ts
- apps/admin/e2e/admin-gate.spec.ts
- .agents/specs/0369-welcome-per-token/**

## 위험
- 이미 옛 키로 봤음 표시가 있는 브라우저는 안내 창이 한 번 더 뜸.

## 검증 계획
- 로컬 admin-gate.spec.ts(넓은 화면 · 휴대폰) · bash .agents/checks.sh PASS.

## 계획과 달라진 점
- 기록 없음
