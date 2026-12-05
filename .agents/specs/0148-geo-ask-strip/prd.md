# PRD: 무엇을 · 왜

## 문제
- 작업 0147 머지 뒤 geo-ask 수동 실행이 시작 직후 실패
- node 타입 지우기 실행이 생성자 매개변수 속성(`readonly status`)을 지원하지 않음
- apps/api/scripts 가 타입 검사 대상이 아니어서 게이트가 못 잡음

## 목표
- 사용자 결정: 수정 뒤 머지
- `HttpError` 매개변수 속성을 필드로 변경
- apps/api 타입 검사에 scripts 포함 · `erasableSyntaxOnly` 켬
- 같은 문법인 `SourceError`(rate.ts)도 필드로 변경해 규칙 통일

## 비목표
- geo-ask 400 원인 수정

## 애매한 곳
- 없음

## 완료 기준
- bash .agents/checks.sh PASS
- 키 없이 geo-ask 실행 시 정상 종료 ("키가 없어 측정하지 않음" · exit 0)
- 머지 뒤 손으로 실행해 400 실제 원인 확인
