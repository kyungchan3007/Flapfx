# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 값 의존 테스트의 건너뜀 조건을 "달력 자료 없음"에서 "`AIRFARE_FIXTURE=1` 아님"으로 변경
- 값에 기대지 않는 검사(R1 · R2 · R10)는 조건 없이 그대로 실행
- 구현 코드 변경 없음 · 테스트 파일 한 곳만 수정

## 파일 계획
- apps/web/e2e/airfare-calendar.spec.ts
- .agents/specs/0241-airfare-e2e-fixture-only/**

## 위험
- CI 는 운영 API 로 빌드하므로 R3 ~ R8 이 CI 에서 돌지 않음: 고정 자료 빌드로 CI 를 돌리는 일은 보호 파일이라 다음 작업 후보로 남김

## 검증 계획
- 로컬: airfare-calendar.spec.ts 만 실행 · 운영 API 빌드에서 값 의존 테스트 건너뜀 · 고정 자료 빌드에서 통과
- 판정: PR 최신 커밋 CI gate SUCCESS (Full 로 열어 CI 가 e2e 를 돌게 함)

## 계획과 달라진 점
- CI 1차 실패: e2e 는 통과했으나 Full 작업 문서(prd · trace)가 비어 있어 "작업 기록" 검사 실패 · 문서를 채워 다시 실행
