# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- admin.spec:140 은 0352 의 가짜 /bff/geo 응답이 적용되는지 확인 · traffic.spec:42 는 테스트 원인이면 /bff/ga4 가짜 응답, 코드 원인이면 builder.
- 판정: 둘 다 테스트 원인(경쟁 상태). 자료는 브라우저가 /bff 를 받은 뒤 그려지는데 테스트가 goto 직후 셈 · 0349 와 무관 → 자료가 그려진 뒤 세게 고침.

## 파일 계획
- apps/admin/e2e/**
- apps/admin/src/features/traffic/** (코드 원인일 때만 · builder)
- .agents/specs/0353-admin-e2e-fixture-2/** · .agents/orchestration/TASKS.md

## 위험
- 기다리는 조건이 너무 느슨하면 실제 빈 화면도 통과.

## 검증 계획
- 두 spec 로컬 실행 · #409 전체 e2e.

## 계획과 달라진 점
- 같은 경쟁 상태로 조용히 건너뛰던 두 테스트도 기다리게 바꿔 실제로 돌게 함.
- 0352 에서 고친 줄 알았던 admin.spec:140 이 CI 에서 그대로 실패 · 로컬 확인 범위가 고친 테스트를 다 덮지 못한 허점.
