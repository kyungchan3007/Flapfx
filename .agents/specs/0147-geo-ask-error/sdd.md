# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- HTTP 오류를 담는 오류 클래스 · 메시지 자르기 순수 함수 추가
- 연속 요청 오류 횟수로 조기 중단 판단

## 파일 계획
- apps/api/scripts/geo-ask.ts
- apps/api/src/features/geo/ask.ts
- apps/api/src/features/geo/ask.test.ts
- .agents/specs/0147-geo-ask-error/**

## 위험
- spec:new 는 머지 전 다른 브랜치 번호를 모름 · 같은 날 PR 두 개면 번호 겹침
- 스크립트를 실제로 실행하지 않고 순수 함수 테스트만 함 (작업 0148 에서 드러남)

## 검증 계획
- ask.test.ts · 머지 뒤 수동 실행

## 계획과 달라진 점
- 작업 번호 0146 → 0147
