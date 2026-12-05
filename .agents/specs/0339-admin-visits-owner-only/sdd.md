# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- Worker: /bff/admin-visits 는 세션 이름이 owner 일 때만 API 로 전달, 그 밖은 404
- 화면: /session 으로 owner 여부 확인 뒤에만 표를 그리고 자료 요청 (커스텀 훅 use-is-owner)
- 확인 전 · 실패 · 리뷰어: 표 없음

## 파일 계획
- apps/admin/worker/index.ts · apps/admin/worker/index.test.ts
- apps/admin/src/shared/gate/use-is-owner.ts (새로) · apps/admin/src/shared/gate/session-view.ts
- apps/admin/src/features/how/visits/how-visits.tsx
- apps/admin/e2e/admin-gate.spec.ts
- .agents/specs/0339-admin-visits-owner-only/**

## 위험
- 화면만 막고 Worker 를 열어 두면 자료가 그대로 노출: 막는 기준은 Worker 의 세션 이름
- 0326 에서 접속 기록을 어드민 전체에 공개한 누락의 재발

## 검증 계획
- Worker 단위: owner 세션 전달 · 리뷰어 세션 404
- 어드민 e2e: 리뷰어 표 없음 · owner 표 있음
- CI gate

## 계획과 달라진 점
- 기록 없음
