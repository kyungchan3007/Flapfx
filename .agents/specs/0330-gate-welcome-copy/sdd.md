# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- gate-welcome.tsx 첫 줄 문구 교체
- admin-token-lib.ts 에 DEFAULT_EXP_DAYS · expFor(발급일 + 7일 · owner 제외 · --exp 우선)
- admin-token.mjs 의 add 가 expFor 사용
- 보호 파일 없음 · 운영 사이트 변화 없음(.changeset 없음) · 어드민 전용이라 머지 뒤 바로 main

## 파일 계획
- apps/admin/src/shared/gate/gate-welcome.tsx
- apps/admin/e2e/admin-gate.spec.ts
- scripts/admin-token-lib.ts
- scripts/admin-token.mjs
- apps/admin/worker/gate/admin-token-lib.test.ts
- docs/architecture.md
- .agents/orchestration/TASKS.md

## 위험
- 문구와 실제 기한이 어긋날 위험: 기본 기한을 명령에서 함께 바꿈
- 이미 발급된 링크는 예전 기한 그대로

## 검증 계획
- expFor 단위(기본 7일 · owner · --exp)
- 어드민 e2e: 새 문구 있음 · 예전 문구 없음
- CI gate

## 계획과 달라진 점
- 첫 계획은 문구만 바꾸는 범위, 사용자 추가 지시로 최종 문구 확정과 add 기본 기한 7일이 더해짐
