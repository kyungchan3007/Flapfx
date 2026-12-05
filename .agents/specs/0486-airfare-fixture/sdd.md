# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- git mv apps/api/src/features/airfare/fixtures/calendar.json → packages/shared/src/contracts/fixtures/airfare-calendar.json
- shared 계약 테스트: 같은 패키지 안 상대 경로
- 웹 airfare 테스트 · API wiring 테스트(고정 자료 있는지 확인): 새 자리로
- 다른 패키지 → 앱 참조가 남았는지 grep

## 파일 계획
- apps/api/src/features/airfare/fixtures/calendar.json → packages/shared/src/contracts/fixtures/airfare-calendar.json
- packages/shared/src/contracts/airfare.test.ts
- apps/web/src/shared/airfare/airfare.test.ts
- apps/api/src/features/airfare/wiring.test.ts
- .agents/specs/0486-airfare-fixture/**

## 계획 밖 변경 이유

## 위험
- 고정 자료가 패키지 내보내기에 섞임: 테스트 전용 파일 · exports 에 넣지 않음
- tsconfig 가 json import 를 패키지 밖에서 막음: 타입 검사로 확인

## 검증 계획
- git grep 으로 packages 의 apps 참조 0
- API · 웹 · shared 타입 검사 · 단위
- admin-0484 브랜치 위에 얹어 shared 타입 검사 · 단위 (작업 폴더는 저장소 밖 경로 문제를 피해 확인 방법을 test 가 정함)
- gate

## 계획과 달라진 점
