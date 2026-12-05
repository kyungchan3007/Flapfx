# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- tsconfig include 에 scripts 추가 · erasableSyntaxOnly 로 node 가 못 읽는 문법(매개변수 속성 · enum 등)을 타입 오류로 만듦

## 파일 계획
- apps/api/scripts/geo-ask.ts
- apps/api/tsconfig.json
- apps/api/src/features/fx/sources/rate.ts
- .agents/specs/0148-geo-ask-strip/**

## 위험
- Worker 코드는 번들러가 처리해 문제가 없었으므로 옵션 확대가 다른 문법을 막을 수 있음

## 검증 계획
- 타입 검사 · 키 없이 스크립트 직접 실행
- 머지 뒤 수동 실행

## 계획과 달라진 점
- `SourceError` 도 함께 수정 (옵션을 켜자 같은 오류 발생)
