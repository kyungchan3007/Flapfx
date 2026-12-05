# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- team.md 의 builder 절에 푸시 전 타입 검사 · 바꾼 파일 lint 추가 · test 절에 나머지 확인 명시 · lead 절에 지시 규칙 추가
- verdict.md 등에 어긋나는 문장이 있으면 함께 수정

## 파일 계획
- .agents/orchestration/team.md
- .agents/orchestration/verdict.md (어긋나는 문장이 있으면)
- .agents/specs/0284-builder-checks/** · .agents/orchestration/TASKS.md

## 위험
- 0268 ~ 0282 이중 확인 재발: lead 지시 규칙을 문서에 적어 막음

## 검증 계획
- CI 에서 `bash .agents/checks.sh` PASS 확인(하네스 테스트가 team.md 를 읽으면 함께)

## 계획과 달라진 점
- 기록 없음
