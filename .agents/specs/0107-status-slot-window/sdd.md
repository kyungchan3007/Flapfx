# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- status 판정 상수 변경 · 메우기 길 수집이 회차로 잡히지 않는 경우를 테스트로 고정

## 파일 계획
- apps/api/src/features/status/status.ts
- apps/api/src/features/status/status.test.ts
- .agents/specs/0107-status-slot-window/**

## 위험
- 예약 시작이 5분 넘게 늦으면 실행된 회차도 missed 로 보임

## 검증 계획
- status.test.ts
- 운영 /bff/status 응답 확인

## 계획과 달라진 점
- 기록 없음
