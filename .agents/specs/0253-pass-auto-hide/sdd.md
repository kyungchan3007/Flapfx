# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 화면 .tsx 는 상태 · 효과 훅을 직접 쓰지 않으므로 3초 타이머 · 올려 둠 · 다시 세기는 `usePickedDestination` 쪽에 두는 안이 기본
- 0251 · 0252 와 따로 PR(파일 겹침 없음 · 홈만)

## 파일 계획
- apps/web/src/features/home/components/ticket.tsx
- apps/web/src/features/home/hooks/** (usePickedDestination 이 있는 파일)
- apps/web/src/features/home/**/*.test.ts(x) · apps/web/e2e/** (test)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0253-pass-auto-hide/** · .agents/orchestration/TASKS.md

## 위험
- 상자가 떠 있는 것을 보는 기존 테스트가 3초를 넘겨 깨짐

## 검증 계획
- 가짜 시계로 "누르면 뜬다 · 3초 뒤 없다 · 다시 누르면 뜬다" 테스트
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
