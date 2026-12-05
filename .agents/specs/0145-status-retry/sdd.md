# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- status store 의 오늘 첫 저장 조회(firstRateAt)를 공식 출처 기준으로 변경
- 화면 문구 함수에 예비 출처 경고 분기 추가

## 파일 계획
- apps/api/src/features/status/store.ts
- apps/api/src/features/status/status.ts
- apps/api/src/features/status/status.test.ts
- apps/web/src/features/log/lib/status-text.ts
- apps/web/src/features/log/lib/status-text.test.ts
- .agents/specs/0145-status-retry/**

## 위험
- 같은 조건을 흉내 내는 코드가 여러 곳이라 한쪽만 바뀔 위험 (작업 0121 에서 실제 발생)

## 검증 계획
- status.test.ts · status-text.test.ts
- bash .agents/checks.sh

## 계획과 달라진 점
- 기록 없음
